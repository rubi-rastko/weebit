class IRestProcessor {
    constructor ( jsonInit ) {        
        this.state = {};

        try {
            this.state = JSON.parse( jsonInit );
        } catch ( ero ) {
            throw SyntaxError( "JSON, we have a problem." );
        }
    }
    
    doProcessing( jsonResponseObject ) {
        jsonResponseObject = {};        
    }
}

export { IRestProcessor };
