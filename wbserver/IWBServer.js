import fs from 'node:fs';
import http from 'node:http';
import path, { parse } from 'node:path';
import { IWBWSServer } from './IWBWSServer.js';

const { createHash } = await import("node:crypto");

class IWBServer {
    constructor ( approot ) {
        this.state = { 
            config: {
                approot: approot,
                routing: []
            },
        }
        
        this.serverObject = null;
        this.wsClients = [];
    }

    parseUrlParams( reqURL ) {
        // Parse string after "?" into an object and return it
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

    parseDefaultIndex( reqURL ) {
        // make sure we can server default HTML page
        // without specifying the file
        // MUST have trailing slash
        var pathComponents = reqURL.split("/");
    
        console.debug( pathComponents );
    
        if ( pathComponents.at( -1 ) /* is not none */ ) {
            return reqURL;
        } else {
            return reqURL + "index.html";
        }
    }

    

    // this.handleURL should be overriden in subclasses
    // therefore we take extra step to bind the override
    bindURLMapper () {
        // set a request handler (listener)
        this.serverObject.on('request', ( req, res ) => {
            try {
                this.handleURL( req, res, this.state.config.wwwroot );
            } catch ( e ) {
                this.handle500( e );                
            } 
        });
    }

    handlePOST( 
        req, 
        res, 
        IPostHandler // note the "I"; this is a TYPE argument
    ) {
        // generic HTTP POST handler
        var body = '';
        
        // when data received - listener binding
        req.on('data', ( chunk ) => { // chunk is bytes/binary
            // buffer-read POST data
            body += chunk;                
        });
    
        // NO CODE WHATSOEVER BEFORE REQUEST FINISHED!!!
        // |
        // when REQUEST done
        req.on('end', () => {
            try {
    
                // 1. allocate processing buffer
                var jsonResponse = {};
                // 2. create new REST interface processor object
                IPostHandler( req, body, jsonResponse );
                // 4. return JSON response
                res.statusCode = 200;
                res.setHeader( 'Content-Type', 'application/json' );
                // TODO list of allowed origin hosts
                res.setHeader( 'Access-Control-Allow-Origin', '*');
		res.setHeader( 'Access-Control-Allow-Headers', 'content-type');
                // /////////////////////////////////
                console.warn( "POST processor", jsonResponse );
                res.write( JSON.stringify( jsonResponse ) );
                res.end(); // also, res.end( body ); SHORTFOR response.on("end", ...)
            } catch ( ero ) {
                console.error( "[WeeBit POST handler]", ero );
                res.statusCode = 500;
                res.setHeader( 'Content-type', 'text/html');
                res.write( `<p>${ ero }</p>` );
                res.end();
            }
        });
    }

    handleGET ( 
        req, 
        res 
    ) {
        // generic HTTP file resource GET handler
                
        // Server -> HTML -> UA -> Fetch(POST) -.
        //   `----------------------------------'
    
        // get absolute path to public resources
        const wwwroot = path.resolve( this.state.config.wwwroot ); 
        const reqURL = this.parseDefaultIndex( req.url );
        // TODO parseURLParams! NO PARAMS HANDLING ON GET
        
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
        if ( !( mimeTypeKey in this.state.config.contentTypes )) {
            res.statusCode = 400;
            res.end();
            return;
        }
    
        // simply read all of the file to serve
        fs.readFile( 
            `${ wwwroot }${ reqURL }`, 
            { encoding: 'utf8' }, 
            ( err, data ) => {
            
                // if cannot find requested file
                if ( err ) {   
                    res.statusCode = 404;
                    // return empty response
                    res.end();
                } else {
                    res.statusCode = 200;
                    res.setHeader( 
                        'Content-Type', this.state.config.contentTypes[ mimeTypeKey ] 
                    );
                    res.end( data ); // SHORTFOR res.addEventListener("end"), or res.on("end")
                }
            }        
        );
        
        console.debug( 
            mimeTypeKey, "->", this.state.config.contentTypes[ mimeTypeKey ],
            req.method, 
            reqURL, 
            res.statusCode
        );
    }

    handleURL( req, res ) { 
        // select route object from route config array
        var route = this.state.config.routing.filter( 
            ( v ) => v.path === req.url
        );

        // route to configured handlers if found
        if ( route.length == 1 ) {
            this.handlePOST( req, res, route[ 0 ].handler );
        } else if ( route.length == 0 ) {
            // else serve as file in a RESTful fashion
            this.handleGET( req, res, this.state.config.wwwroot );
        }
        // TODO if route.length > 1, raise double routing exception
    }

    handle500 ( res, ero ) {
        // either handle request or 500 back
        if ( typeof ero === 'Error') {
            // TODO "OR"/"||" exceptions we want to handle in
            // the condition, otherwise, break the server
            res.statusCode = 500;
            res.setHeader( 'Content-Type', 'text/html' );
            res.write( `Server Error<br>${ ero }` );
            res.end();
        } else {
            throw( ero );
        }
    }

    addRoute( path, handler, type ) {
        this.state.config.routing.push({
            "path" : path,
            "handler" : handler,
            "type" : type
        });
    }

    loadDiskConfig( ) {
        // get absolute path to app 
        const approot = path.resolve( this.state.config.approot ); 
        console.log( "APPROOT: ", approot );
        var data = null;
        // simply read all of the file to serve
        try {
            data = fs.readFileSync(`${ approot }/wbconfig.json`);
        } catch {
            throw new Error( "read config error");
        }
        var configObject = JSON.parse( data );
        Object.assign( this.state.config, configObject );
    }

    start () {
        if ( !this.state.config.wwwroot ) {
            console.debug( "WEEBIT_ROOT does not seem to contain anything." );
            // exit( 1 );
            // TODO invalidate object instantiation
        }
        
        // instantiate an HTTP server
        this.serverObject = http.createServer();        

        // bind the provided top URL handler (override in subclass)
        this.bindURLMapper();

        // start listening
        // TODO add error handling to prevent server
        // killing socket connection unexpectedly
        this.serverObject.listen( this.state.config.port, this.state.config.host, () => {
            console.log( `Server running at http://${this.state.config.host}:${this.state.config.port}/` );
        });        
    }
}

export { IWBServer };
