import { IWBPostHandler } from "./IWBPostHandler.js";
import { IWBServer } from "./IWBServer.js";
import { IWBWSServer } from "./IWBWSServer.js";

class WeeBitWS extends IWBWSServer {
    constructor( ...args ) {
        super( ...args );
    }
}

class WeeBit extends IWBServer {
    constructor( ...args ) {
        super( ...args );
    }

    // override URL mapping for specific purposes
    handleURL( 
        req, 
        res 
    ) {    
        // request URL switcher

        switch ( req.url ) { 
            case "/dasignal/":
                this.handlePOST( req, res, IWBPostHandler );
                break;
            case "/encrypt420":
                this.handlePOST( req, res, POST_ARCFour );
                break;
            
            // case "/available":
            // case "/default?type=printer":
            //    this.handlePOST( req, res, IRestBPEmu );
            //    break;
            default: // basic file serve on any other URL path
                this.handleGET( req, res, this.state.config.root );
                break;
        }
    }
}

class POST_ARCFour extends IWBPostHandler {
    constructor ( ...args ) {
        super( ...args ); 
    }

    doProcessing( body ) {
        this.state.content = "Hell, world!";

        Object.assign( body, this.state );
    }
}

export { WeeBit, WeeBitWS };
