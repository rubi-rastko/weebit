import { IWBServer } from "./INodeServer.js";
import { IRestARCFour } from "../arkived/node_modules/arkived/arkived.js";
import { IRestDASignal } from "../cygnal/node_modules/cygnal/cygnal.js";

class TritonicServer extends IWBServer {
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
                this.handlePOST( req, res, IRestDASignal );
                break;
            case "/encrypt420":
                this.handlePOST( req, res, IRestARCFour );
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

export { TritonicServer };
