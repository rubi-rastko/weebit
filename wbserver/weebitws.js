import { WBClient } from "./wsclient.js";
import { IWBWSServer } from "./IWBWSServer.js";

class WeeBitWS extends IWBWSServer {
    constructor( ...args ) {
        super( ...args );

        this.client = new WBClient();
    }
}

export { WeeBitWS };
