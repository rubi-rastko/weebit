import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { DASignal, getSampleWindow } from './lib/dsignal.js';
import { ARCFour } from './lib/arkived/ciphersaber20.js';
import { Test_MLSModel, MLSModel } from './lib/mls.js';

const hostname = '127.0.0.1'
const port = 8100;
const contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css'
}


var runMLSSim = new Test_MLSModel( MLSModel );
runMLSSim.simulateNxNAccesses( 8 );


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
            
            // Server -> HTML -> UA -> Fetch(POST) -.
            //   `----------------------------------'

            // get absolute path to public resources, 
            // relative to debug context (this file's run dir)
            const wwwroot = path.resolve( "weebit-serve/public" ); // relative to debug context FIXME should not depend on debug context

            // get the request resource extension, retreive the MIME type from our table
            // NOTE "at()" not supported here; relative indexing unavailable; resorting to pop
            const mimeTypeKey = reqmsg.url.split("/").pop().split(".").pop();
            
            
            console.debug( 
                mimeTypeKey, "->", contentTypes[ mimeTypeKey ],
                reqmsg.method, reqmsg.url,
                // request.METHODS // supported METHODS
            );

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

// NOTE check your Fetch URLs before
// debugging the server!



// instantiate a Node HTTP server
const server = http.createServer();

// set a request handler (listener)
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

// start listening
server.listen( port, hostname, () => {
    console.log( `Server running at http://${hostname}:${port}/` );
});
