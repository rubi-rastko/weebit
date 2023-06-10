class IWBPostHandler {
    constructor ( jsonInit, urlParams=null ) {        
        this.state = {};

        try {
            if ( jsonInit ) {
                // JSON can be empty, but may not be an error
                // (that is why we call this REST processor;
                // we want to handle non-file GET requests too)

                // ... but, if there IS JSON, and there IS an error
                // then we except
                this.state = JSON.parse( jsonInit );
            }

            if ( urlParams ) {
                // merge two objects by unpacking them in another
                // here, we use the same variable at left and right-hand
                // i.e., add urlParams to our JSON initialized "state"
                this.state = { ...this.state, ...urlParams };
            }
        } catch ( ero ) {
            throw SyntaxError( "JSON, we have a problem." );
        }
    }
    
    doProcessing( jsonResponseObject ) {
        jsonResponseObject = {};        
    }
}

export { IWBPostHandler };
