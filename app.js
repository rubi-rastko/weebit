// NodeJS libs
import fs from 'node:fs';
import http from 'node:http';
import path, { parse } from 'node:path';
import process, { exit } from 'node:process';
import { IRestBPEmu } from '../zt4rest/node_modules/bpemu/bpemu.js';
import { IRestProcessor } from './IRestProcessor.js';

// client-specific SERVER modules (server side app JS)
// import { IRestDASignal, ARCFour, MLSModel } from './WBModuleInclude.js';
// import { IRestDASignal } from '../cygnal/node_modules/cygnal.js';



const contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css'
}

function WBPostHandler( 
    nodeHttpRequest, 
    nodeHttpResponse, 
    IPostHandler // note the "I"; this is a TYPE argument
) {
    // generic HTTP POST handler
    var body = '';
    
    // when data received - listener binding
    nodeHttpRequest.on('data', ( chunk ) => { // chunk is bytes/binary
        // buffer-read POST data
        body += chunk;                
    });

    // NO CODE WHATSOEVER BEFORE REQUEST FINISHED!!!
    // |
    // when REQUEST done
    nodeHttpRequest.on('end', () => {
        try {

            // 1. allocate processing buffer
            var jsonResponse = {};
            // 2. create new REST interface processor object
            var jsonProcessor = new IPostHandler( 
                body, 
                parseUrlParams( nodeHttpRequest.url )
            );
            // 3. do processing
            jsonProcessor.doProcessing( jsonResponse ); 
            // 4. return JSON response
            nodeHttpResponse.statusCode = 200;
            nodeHttpResponse.setHeader( 'Content-Type', 'application/json' );
            // TODO list of allowed origin hosts
            nodeHttpResponse.setHeader( 'Access-Control-Allow-Origin', '*');
            // /////////////////////////////////
            console.warn( "POST processor", jsonResponse );
            nodeHttpResponse.write( JSON.stringify( jsonResponse ) );
            nodeHttpResponse.end(); // also, res.end( body ); SHORTFOR response.on("end", ...)
        } catch ( ero ) {
            console.error( "[WeeBit POST handler]", ero );
            nodeHttpResponse.statusCode = 500;
            nodeHttpResponse.setHeader( 'Content-type', 'text/html');
            nodeHttpResponse.write( `<p>${ ero }</p>` );
            nodeHttpResponse.end();
        }
    });
}

function parseUrlParams( reqURL ) {
    var pathComponents = reqURL.split("/");
    var paramsDict = {};
    var urlParamsList = [];
    var urlParamsString = "";
    var urlParamKeyValue = [];

    if ( pathComponents.at( -1 ) /* is not none */ ) {
        console.warn( typeof pathComponents.at( -1 ) );
        urlParamsString = pathComponents.at( -1 ).split("?");

        if ( urlParamsString.at( -1 ) && urlParamsString.length > 1 ) {
            urlParamsList = urlParamsString.at( -1 ).split("&");

            for ( var i = 0; i < urlParamsList.length; i++ ) {
                urlParamKeyValue = urlParamsList[ i ].split("=");

                paramsDict[ urlParamKeyValue[ 0 ] ] = urlParamKeyValue[ 1 ]; 
            }

            return paramsDict;
        }
    }

    return null;
}

function parseDefaultIndex( reqURL ) {
    var pathComponents = reqURL.split("/");

    console.debug( pathComponents );

    if ( pathComponents.at( -1 ) /* is not none */ ) {
        return reqURL;
    } else {
        return reqURL + "index.html";
    }
}

function WBGetFileHandler ( 
    nodeHttpRequest, 
    nodeHttpResponse, 
    publicRoot 
) {
    // generic HTTP file resource GET handler
            
    // Server -> HTML -> UA -> Fetch(POST) -.
    //   `----------------------------------'

    // get absolute path to public resources
    const wwwroot = path.resolve( publicRoot ); 
    const reqURL = parseDefaultIndex( nodeHttpRequest.url );
    
    // NOTE Combination of general purpose lib modules and public root
    // path is solved by setting the public root at the common parent path
    // THIS IS A DEVELOPMENT HACK; general purpose libs should not be public
    
    // get the request resource extension, retreive the MIME type from our table
    const mimeTypeKey = reqURL.split("/").pop().split(".").pop();
    // NOTE "at()" not supported here; relative indexing unavailable; resorting to pop

    
    // if no url in request
    if ( !reqURL ) {
        // FIXME more handling needed for http
        return;
    } 
    
    // TODO this is where to hook "default" index HTML
    
    // if mimeType not handled
    if ( !( mimeTypeKey in contentTypes )) {
        nodeHttpResponse.statusCode = 400;
        nodeHttpResponse.end();
        return;
    }

    // simply read all of the file to serve
    fs.readFile( 
        `${ wwwroot }${ reqURL }`, 
        { encoding: 'utf8' }, 
        ( err, data ) => {
        
            // if cannot find requested file
            if ( err ) {   
                nodeHttpResponse.statusCode = 404;
                // return empty response
                nodeHttpResponse.end();
            } else {
                nodeHttpResponse.statusCode = 200;
                nodeHttpResponse.setHeader( 
                    'Content-Type', contentTypes[ mimeTypeKey ] 
                );
                nodeHttpResponse.end( data ); // SHORTFOR res.addEventListener("end"), or res.on("end")
            }
        }        
    );
    
    console.debug( 
        mimeTypeKey, "->", contentTypes[ mimeTypeKey ],
        nodeHttpRequest.method, 
        reqURL, 
        nodeHttpResponse.statusCode
    );
}


function urlHandler( 
    nodeHttpRequest, 
    nodeHttpResponse, 
    publicRoot 
) {
    // generic HTTP request handler (URL mapper)

    switch ( nodeHttpRequest.url ) { // request URL switcher
        case "/available":
        case "/default?type=printer":
            WBPostHandler( nodeHttpRequest, nodeHttpResponse, IRestBPEmu );
            break;
        case "/dasignal/": // example POST handler            
            WBPostHandler( nodeHttpRequest, nodeHttpResponse, IRestProcessor );
            break;
        default: // basic file serve on any other URL path
            WBGetFileHandler( nodeHttpRequest, nodeHttpResponse, publicRoot );
            break;
    }
}

// ______________________
//      NodeJS Execution \

// NOTE check your Fetch URLs before
// debugging the server!

// instantiate a Node HTTP server
const server = http.createServer();
const publicRoot = process.env.WEEBIT_ROOT;
// WARNING: localhost may resolve to IPv6, rendering it cross-origin
// against 127.0.0.1. However, the resolve mechanism depends on external
// factors, so it's best to explicitly define the IP address instead
const hostname = '127.0.0.1';
const port = process.env.WEEBIT_PORT;

if ( !publicRoot ) {
    console.debug( "WEEBIT_ROOT does not seem to contain anything." );
    exit( 1 );
}

// NOTE ON NODEJS SHORTHANDS
//  node:http provides
//   several functions which are essentially wrappers
//    for event-listener bindings;
//  e.g. server.request -> server.on("request", ...) -> server.addListener("request")
//  The confusion may arise bc the shorthands may look like
//  they are "doing" something, when in fact, they are "waiting";
//  the basic trap here is trying to do processing between 2
//  listener bindings, when in fact, you only want processing
//  inside the event bound function

// set a request handler (listener)
server.on('request', ( req, res ) => {
    try {
        urlHandler( req, res, publicRoot );
    } catch ( e ) {
        // either handle request or 500 back
        if ( typeof e === 'Error') {
            // TODO "OR"/"||" exceptions we want to handle in
            // the condition, otherwise, break the server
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
