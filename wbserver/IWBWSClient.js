class IWBWSClient {
    constructor ( config ) {
        this.state = {};
        this.state.config = { ...config };
        this.socket = null;
        this.handshake = false;
        this.id = 0;
        this.message = null;
    }

    
}

export { IWBWSClient };
