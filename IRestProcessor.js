class IRestProcessor {
    constructor ( jsonInit ) {        
        this.state = JSON.parse( jsonInit );
    }
    
    doProcessing( jsonResponseObject ) {
        jsonResponseObject = {};        
    }
}

export { IRestProcessor };
