// WebSocket handler

class WBWSRequester { 
    constructor( url, customProtocol ) {
        this.state = {};
        this.state.url = url;
        this.state.protocol = customProtocol;
    }

    wsconnect() {
        // connect on cue
        this.wsocket = new WebSocket( this.state.url, this.state.protocol );

        // bind default handlers
        this.wsocket.onerror = ( e ) => {
            console.warn( e );
        }

        this.wsocket.onclose = ( e ) => {
            console.log (e );
        }
        
        this.wsocket.onopen = ( event ) => {
            console.log( "WebSocket open." );            
        }
        
        this.wsocket.onmessage = ( event ) => {
            console.log( event.data );
        }
    }

    // expose handler override
    ovrdOn( estr, ehandler ) {
        switch( estr ) {
            case 'error':
                this.wsocket.onerror = ehandler;
                break;
            case 'close':
                this.wsocket.onclose = ehandler;
                break;
            case 'open':
                this.wsocket.onopen = ehandler;
                break;
            case 'message':
                this.wsocket.onmessage = ehandler;
                break;
            default:
                break;
        }
    }

    jsonMessage( data ) {
        try {
            this.wsocket.send( JSON.stringify( data ) );
        } catch ( ero ) {
            console.warn( ero );
        }
    }

    textMessage( data ) {

    }

    blobMessage( data ) {

    }

    contMessage( data ) {

    }
    
    
}

export { WBWSRequester };
