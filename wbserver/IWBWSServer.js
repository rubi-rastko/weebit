const net = await import( 'node:net');
const { createHash } = await import('node:crypto');
const { StringDecoder } = await import('node:string_decoder');

// Make sure you know the difference between
// an Object object, Object literal notation, JSON and Maps

class IWBWSServer {
    constructor( config ) {
        this.state = {}
        this.state.config = { ...config };
        this.server = null;
        this.client = {};
    }

    parseRawHeaders( hb ) {
        const headers = new Map();
        const harray = hb.split('\r\n').slice(1);

        harray.forEach( ( kv ) => {
            var kvarray = kv !== '' ? kv.split( ":", 2 ) : null;

            if ( kvarray ) {
                headers.set( kvarray[0], kvarray[1].toString().trim() );
            }
        });

        return headers;
    }

    headersRaw( hm ) {
        var headers = '';

        for ( const [ k, v ] of hm ) {
            headers += `${ k }: ${ v.toString().trim() }\r\n`
        }

        return headers + '\r\n';
    }

    onHandshake ( reqHeaders, writeCallback ) {
        const resHeaders = new Map();
        
        resHeaders.set( "Upgrade", "websocket");
        resHeaders.set("Connection", "Upgrade");
        resHeaders.set(
            "Sec-WebSocket-Accept", 
            this.parseWSClientKey( reqHeaders.get("Sec-WebSocket-Key") )
        );
        resHeaders.set("Sec-WebSocket-Version", reqHeaders.get("Sec-WebSocket-Version") || "13" );
        resHeaders.set("Sec-WebSocket-Protocol", reqHeaders.get("Sec-WebSocket-Protocol") );

        this.client.socket.write( 
            Buffer.from(
                "HTTP/1.1 101 Switching Protocols\r\n" + 
                this.headersRaw( resHeaders )
            ), writeCallback
        );
    }

    handleData(data) {
        // One-time HTTP handshake, then raw WebSocket TCP        
        const decoder = new StringDecoder('utf8');
        const hs = decoder.end( Buffer.from( data ) );

        if ( this.client.handshake == false ) {
            // TODO parse GET message
            const reqHeaders = this.parseRawHeaders( 
                hs // TODO error handling
            );

            console.log("START CLIENT HaNDSHAKE ======");
            
            this.onHandshake( reqHeaders, () => {
                this.client.handshake = true;
                
                console.log("END CLIENT HaNDSHAKE ======");
            });
        } else {
            console.log("START CLIENT DATA ======");
            try {
                // receive
                this.client.message = JSON.parse( 
                    decoder.end( 
                        Buffer.from( 
                            this.decodeWSMessage( data ) 
                        ) 
                    ) 
                );

                console.log("END CLIENT DATA =======");    
                
                // transmit
                this.client.socket.write( 
                    Buffer.from ( 
                        this.encodeWSMessage({
                            data: this.client.message.text
                        })
                    )
                );
            } catch ( ero ) {
                console.warn( ero );
            }

            
        }

    }

    encodeWSMessage( o ) {
        const payload = JSON.stringify( o );
        const messageLength = payload.length;
        const messageType = 0x80 + 1; // FIN(al) + Text (10000001)

        const payloadArray = Array.from( payload );
        const payloadBytes = payloadArray.map( sb => sb.charCodeAt() );
        const message = [ messageType, messageLength, ...payloadBytes ];

        return message;

    }

    decodeWSMessage( m ) {
        var messageLength = 0;
        var messageLengthBytes = 0;
        var messageLengthSegment = [];
        var messageKey = 0;
        const messageType = m[ 0 ];
        var message = [];

        switch ( messageType ) {
            // message type ::  0x80 + 1 = text
            //                  0x80 + 2 = blob
            //                  0x80 + 0 = CONTINUATION
            case 0x81: 
                // get message length bytes :: F(m[1] - 0x80) => 0-125->1, 126->2, 127->8
                messageLengthBytes = m[ 1 ] - 0x80 < 126 ? 1 : m[ 1 ] - 0x80 == 126 ? 3 : 9;
                // get message length byte(s)
                messageLengthSegment = m.slice( 1, messageLengthBytes + 1 );
                // bit-shift sum message length byte(s) to get message length
                messageLengthSegment.forEach( (v, i) => {
                    messageLength = v * ( 1 << ( i * 4 ) );
                });
                console.log( messageLengthSegment, messageLength);
                // get message key (4 bytes)
                messageKey = m.slice(messageLengthBytes + 1, messageLengthBytes + 5);
                // decode (XOR) message with 4 byte key
                m.slice(messageLengthBytes + 5).forEach( (v, i)  => {
                    message.push(v ^ messageKey[i & 0x3]);
                });
                break;
        }

        return message;
    }

    parseWSClientKey( k ) {
        const magicString = this.state.config.wsMagicString;
        const hash = createHash('sha1');
        var resKey = k;

        resKey += magicString;
        hash.update( resKey );
        
        return hash.digest("base64");
    }

    createClient( IClient ) {
        this.client = new IClient();
    }

    createServer() {
        this.server = new net.Server(( csocket ) => {
            this.client.socket = csocket;
            
            console.log( "Client connected", csocket.address() );

            this.client.socket.on('data', (data) => {
                // console.log( this.client.socket.readyState );
                this.handleData( data );
            });

            this.client.socket.on('close', () => {
                console.info( "Client left.", csocket.address() );
                this.client.handshake = false;
            })

            this.server.on('error', ( err ) => {
                console.warn("\t\t==== ERROR on WS =====\n", err);
            });
        });        
    }

    start () {        
        this.server.listen(
            this.state.config.port, 
            this.state.config.host,
            undefined,
            () => {
                console.log( "WebSocket on ", this.state.config.port );
            }
        );
    }
}

export {IWBWSServer};
