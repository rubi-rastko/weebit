const http = require('http');
const fs = require('fs');
const path = require('path');

const hostname = '127.0.0.1'
const port = 8100;
const contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css'
}



//              ==== Non server stuff ===
//
//

class DASignal {
    // periodic signal object

    TWOPI = 2.0 * 3.14159; // 2 Pi
    
    constructor( amplitude, wfrequency, phase ) {
        this.a = amplitude; // single sample factor
        this.f = wfrequency; // Hertz (angular)
        this.phi = phase; // angular (period) offset in ms
    }

    // NOTE T = F(sample_number, sample_rate)

    x( n, sample_rate ) { // TODO abstract // FIXME phase (phi)
        // retrieve sample at n
        return this.a * Math.cos( this.rt_freq( this.f, sample_rate ) * n + this.phi );

        // FIXME logically, not working as it should; check the math
        // (oversampling, aliasing, quantization error, etc.)
    }
    
    rt_freq( f, sample_rate ) {
        // calculate realtime frequency given sample rate and angular frequency
        return ( this.TWOPI * f * sample_rate ) / this.TWOPI;
    }
    
    phase( om, n, o ) {
        // calculate phase in ms (absolute time)
        return om * n + o;
    }    
}

function getSampleWindow( n, plotdata, plotDim, signalObject ) {
    // render signal and plot visually
    for ( var x = 0; x < n; x++) {
        plotdata.push({
            x: x, // we keep the "x", bc TODO should be able to "compress" the plot data in X
            y: ( ( signalObject.x( x, 44100 ) / 1.00 ) * ( plotDim.y / 2 ) + ( plotDim.y / 2 ) )
        })
    }

    // TODO ability to compress plot on X, parametrically
    // TODO ability to scroll on X
}




var reqHandler = function ( reqmsg, res ) {
    var body = ''; // request body (buffered)
    
    switch ( reqmsg.url ) { // request URL switcher
        case "/test_post/": // example POST handler
            
            // when data received
            reqmsg.on('data', ( chunk ) => { // chunk is bytes/binary
                // buffer-read POST data
                body += chunk;                
            });

            // NO CODE WHATSOEVER BEFORE REQUEST FINISHED!!!
            // |
            // when REQUEST done
            reqmsg.on('end', () => {                
                const data = JSON.parse( body ); // REQUEST body
                
                var plotData = [];
                var timeWindow = data.winx; // in samples
                var graphWindow = { x: data.winx, y: data.winy }; // FIXME window_size_x === time_size_x (always 1-1)
    
                getSampleWindow( 
                    timeWindow, 
                    plotData, 
                    graphWindow, 
                    new DASignal( data.a, data.f, data.o ) 
                );

                res.statusCode = 200;
                res.setHeader( 'Content-Type', 'application/json' );
                res.write( JSON.stringify({
                    plot_data: plotData
                }) );
                res.end(); // also, res.end( body ); SHORTFOR response.on("end", ...)
            });

            break;
        default: // root
            // serve file-based request by default
            // (filtered by "allowed" mime types TODO)
            
            // Server -> HTML -> UA -> Fetch(POST) -.
            //   `----------------------------------'

            // get absolute path to public resources, 
            // relative to debug context (this file's run dir)
            const wwwroot = path.resolve( "weebit-serve/public" ); // relative to debug context FIXME should not depend on debug context

            // get the request resource extension, retreive the MIME type from our table
            // NOTE "at()" not supported here; relative indexing unavailable; resorting to pop
            const mimeTypeKey = reqmsg.url.split("/").pop().split(".").pop();
            
            console.debug( reqmsg.method, reqmsg.url );
            // console.debug( http.METHODS );
            console.debug( mimeTypeKey, "->", contentTypes[ mimeTypeKey ] );

            // if no url in request
            if ( !reqmsg.url ) break; // FIXME more handling needed for http
            
            // if mimeType not handled
            if ( !( mimeTypeKey in contentTypes )) {
                res.statusCode = 400;
                res.end();
                break;
            }
           
            // simply read all of the file to serve
            fs.readFile(`${ wwwroot }${ reqmsg.url }`, { encoding: 'utf8' } , ( err, data ) => {
                // if cannot find requested file
                if ( err ) {                     
                    res.statusCode = 404;
                    // return empty response
                    res.end();
                    // actually stop further processing
                    return; 
                }                

                // assume 200 if still in function
                res.statusCode = 200;
                
                // set content-type header according to mimeType table
                res.setHeader( 'Content-Type', contentTypes[ mimeTypeKey ] );                
                
                // signal finished, optionally respond with "data" ( SHORTFOR res.write + res.end )
                res.end( data ); // SHORTFOR res.addEventListener("end"), or res.on("end")
            });

            break;
    }
}

const tryCatch = function( subproc ) {
    // catchall trycatch (dont work with no anon funks)
    try {
        subproc();
    } catch ( e ) {
        switch ( typeof e ) {
            case 'Error':
                fs.write(fs)
        }
    }
}

// NOTE check your Fetch URLs before
// debugging the server!

const server = http.createServer();

server.on('request', ( req, res ) => {
    try {
        reqHandler( req, res );
    } catch ( e ) {
        if ( typeof e === 'Error') {
            res.statusCode = 400;
            res.setHeader( 'Content-Type', 'text/html' );
            res.write( `Error 400<br>${ e }` );
            res.end();
        } else {
            throw( e );
        }
    } 
});


server.listen( port, hostname, () => {
    console.log( `Server running at http://${hostname}:${port}/` );
});
