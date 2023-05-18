import { IWBServer } from "./INodeServer.js";
import { IRestBPEmu, IRestBPEmuWriter } from '../zt4rest/node_modules/bpemu/bpemu.js';

class BPEmulationServer extends IWBServer {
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
            default: // basic file serve on any other URL path
                this.handleGET( req, res, this.state.config.root );
                break;
        }
    }
}

export { BPEmulationServer };
