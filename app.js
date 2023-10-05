/////////////////////////////////////////////////////////////////
// REFERENCE IMPLEMENTATION OF A WEB (WBServer) APPLICATION /////
/////////////////////////////////////////////////////////////////
// Node
import process, { exit } from 'node:process';
// Local
import { IWBServer as IWBApp } from '#wbserver/wbserver';
import { IWBPostHandler } from '#wbserver/wbiposthandler';
import { IWBWSClient } from "#wbserver/wsiclient";
import { IWBWSServer } from '#wbserver/wsiserver';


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
// TODO pack "finished" modules into an npm installable archive
/////////////////////////////////////////////////////////////////


// WARNING: localhost may resolve to IPv6, rendering it cross-origin

// WebSocket Client (app-specific extension)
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
    contentTypes: { // allowed
        'html': 'text/html',
        'js': 'text/javascript',
        'css': 'text/css',
        'bmp': 'image/bmp',
        'jpg': 'image/jpg',
    },
    routing: [ // TODO create a public method that registers these as shown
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
};

const wssConfig = {
    host: process.env.WEEBIT_HOST,
    port: parseInt( process.env.WEEBIT_PORT ? process.env.WEEBIT_PORT.toString() : "8100" ) + 1,
    wsMagicString: '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
}

const app = new IWBApp( appConfig );
const wsapp = new IWBWSServer( wssConfig );

wsapp.client = new WSClient( { /* empty config */ } )

app.start();
wsapp.start();
