import { WBNodeHTTPServer } from "./INodeServer.js";
import { IRestBPEmu, IRestBPEmuWriter } from '../zt4rest/node_modules/bpemu/bpemu.js';
import { IRestProcessor } from './IRestProcessor.js';

class BPEmulationServer extends WBNodeHTTPServer {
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
            case "/write":
                this.handlePOST( req, res, IRestBPEmuWriter );
                break;
            case "/available":
            case "/default?type=printer":
                this.handlePOST( req, res, IRestBPEmu );
                break;
            case "/dasignal/": // example POST handler            
                this.handlePOST( req, res, IRestProcessor );
                break;
            default: // basic file serve on any other URL path
                this.handleGET( req, res, this.state.root );
                break;
        }
    }
}

export { BPEmulationServer };
