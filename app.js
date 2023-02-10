// global libs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
// project libs (TODO git submodule modules.d/*) 
// NOTE 'file' protocol not allowed for submodules
// import { IRestDASignal } from './modules.d/cygnal/dsignal.js';
import { IRestDASignal } from '../Sites/weebit-modules/dsignal.js';
// import { ARCFour } from './modules.d/arkived/ciphersaber20.js';
import { ARCFour } from '../Sites/weebit-modules/ciphersaber20.js';
// import { Test_MLSModel, MLSModel } from './modules.d/emcs/mls.js';
import { Test_MLSModel, MLSModel } from '../Sites/weebit-modules/mls.js';

const hostname = '127.0.0.1';
const port = 8100;
const contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css'
}


function simulateMCS( ) {
    var runMLSSim = new Test_MLSModel( MLSModel );
    runMLSSim.simulateNxNAccesses( 8 );
}

function reqPostHandler( reqmsg, res, IRestProcessorClass ) {
    // generic HTTP POST handler
    var body = '';
    
    // when data received - listener binding
    reqmsg.on('data', ( chunk ) => { // chunk is bytes/binary
        // buffer-read POST data
        body += chunk;                
    });

    // NO CODE WHATSOEVER BEFORE REQUEST FINISHED!!!
    // |
    // when REQUEST done
    reqmsg.on('end', () => {
        // 1. allocate processing buffer
        var jsonResponse = {};
        // 2. create new REST interface processor object
        var jsonProcessor = new IRestProcessorClass( body );
        // 3. do processing
        jsonProcessor.doProcessing( jsonResponse ); 
        // 4. return JSON response
        res.statusCode = 200;
        res.setHeader( 'Content-Type', 'application/json' );
        res.write( JSON.stringify( jsonResponse ) );
        res.end(); // also, res.end( body ); SHORTFOR response.on("end", ...)
    });
}

function reqGetFileHandler ( reqmsg, res, publicRootPath ) {
    // generic HTTP file resource GET handler
            
    // Server -> HTML -> UA -> Fetch(POST) -.
    //   `----------------------------------'

    // get absolute path to public resources, 
    // relative to debug context (this file's run dir)
    const wwwroot = path.resolve( publicRootPath ); 
    // FIXME should not depend on debug context

    // get the request resource extension, retreive the MIME type from our table
    const mimeTypeKey = reqmsg.url.split("/").pop().split(".").pop();
    // NOTE "at()" not supported here; relative indexing unavailable; resorting to pop
                
    
    // if no url in request
    if ( !reqmsg.url ) return; // FIXME more handling needed for http
    // TODO this is where to hook "default" index HTML
    
    // if mimeType not handled
    if ( !( mimeTypeKey in contentTypes )) {
        res.statusCode = 400;
        res.end();
        return;
    }
    
    // simply read all of the file to serve
    fs.readFile( 
        `${ wwwroot }${ reqmsg.url }`, 
        { encoding: 'utf8' }, 
        ( err, data ) => {
        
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
            res.setHeader( 'Content-Type', contentTypes[ mimeTypeKey ] );
            res.end( data ); // SHORTFOR res.addEventListener("end"), or res.on("end")
            
        }
        
    );
    
    console.debug( 
        mimeTypeKey, "->", contentTypes[ mimeTypeKey ],
        reqmsg.method, reqmsg.url, res.statusCode
    );
}


function urlHandler( reqmsg, res, publicRootPath ) {
    // generic HTTP request handler (URL mapper)

    switch ( reqmsg.url ) { // request URL switcher
        case "/dasignal/": // example POST handler            
            reqPostHandler( reqmsg, res, IRestDASignal );
            break;
        default: // basic file serve on any other URL path
            reqGetFileHandler( reqmsg, res, publicRootPath );
            break;
    }
}

// ______________________
//      NodeJS Execution \

// NOTE check your Fetch URLs before
// debugging the server!

// instantiate a Node HTTP server
const server = http.createServer();
const publicRootPath = `Sites/Public/www-root`; // FIXME get from env

// set a request handler (listener)
server.on('request', ( req, res ) => {
    try {
        urlHandler( req, res, publicRootPath );
    } catch ( e ) {
        // either handle request or 500 back
        if ( typeof e === 'Error') {
            res.statusCode = 500;
            res.setHeader( 'Content-Type', 'text/html' );
            res.write( `Server Error<br>${ e }` );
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
