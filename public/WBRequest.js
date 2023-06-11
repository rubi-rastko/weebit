class WBRequester {
    constructor( config ) {
        this.state = {};
        this.state.config = { ...config };
    }

    getAddress( endpoint ) {
        // validate address and pre-process
        return `http://${ endpoint }`;
    }

    mkrequest( method, url, data, responseHandler ) {
        fetch( 
            this.getAddress( url ),
            {
                mode: 'cors',
                method: method || "GET",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify( data )
            }
        )
        .then( ( res ) => res.json() ) // required if payload JSONed
        .then( responseHandler );
    }
}

export { WBRequester }
