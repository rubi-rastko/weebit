// Node
import process, { exit } from 'node:process';
// Local
import { IWBServer as IWBApp } from './wbserver/IWBServer.js';
import { IWBPostHandler } from './wbserver/IWBPostHandler.js';
import { IWBWSClient } from "./wbserver/IWBWSClient.js";


/////////////////////////////////////////////////////////////////
// MAKING WEEBIT REUSABLE (as an app framework)
//
// REASONING ----------
//
// Each app that needs server functionality should have an app.js
// like this one, import dependencies as a package, define POST 
// handlers, load a JSON config, and then become available at the 
// server ROOT.
//
// --------------------
// TODO load server config from standard JSON files (node file read) => shrinks startup code
// TODO setup package.json "start" script for debugging via npm start
// TODO combine modules into node packages
/////////////////////////////////////////////////////////////////

/////////////////////////////////////////////////////////////////
// REFERENCE IMPLEMENTATION OF A WEB APPLICATION ////////////////
/////////////////////////////////////////////////////////////////

// WARNING: localhost may resolve to IPv6, rendering it cross-origin

// WebSocket Client Extension
class WSClient extends IWBWSClient {
    constructor( ...args ) {
        super( ...args );
    }
}

// POST functions
class POST_ARCFour extends IWBPostHandler {
    constructor ( ...args ) {
        super( ...args ); 
    }

    doProcessing( body ) {
        this.state.content = "Hell, world!";

        Object.assign( body, this.state );
    }
}


// APPLICATION CONFIGURATION 
var appConfig = {
    port: process.env.WEEBIT_PORT,
    host: process.env.WEEBIT_HOST,
    root: process.env.WEEBIT_ROOT,
    contentTypes: {
        'html': 'text/html',
        'js': 'text/javascript',
        'css': 'text/css',
        'bmp': 'image/bmp',
        'jpg': 'image/jpg',
    },
    routing: [
        { 
            path: "/dasignal",
            type: "post",
            handler: IWBPostHandler.prototype.constructor
        },
        {
            path: "/encrypt420",
            type: "post",
            handler: POST_ARCFour.prototype.constructor
        }
    ],
    clientClass: WSClient.prototype.constructor,
    wssConfig: {
        host: process.env.WEEBIT_HOST,
        port: parseInt( process.env.WEEBIT_PORT.toString() ) + 1,
        wsMagicString: '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
    }
};

const app = new IWBApp( appConfig );

// FIXME wss is currently a 2nd level object; make its bootstrapping
// parallel with main server ("unpack" subroutines that are odd)
app.start();
app.socketServerObject.start();
