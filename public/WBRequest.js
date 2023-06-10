function WBEndpointURL( endpoint, endpointPath ) {
    // build URL from base, path
    return `http://${ endpoint.url }:${ endpoint.port }${ endpointPath }`;
}

function WBRequest( apiURL, apiPath, requestData, responseHandler ) {
    fetch( WBEndpointURL( apiURL, apiPath ),
        {
            mode: 'cors',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(
                requestData
            )
        }
    )
    .then( ( res ) => res.json() ) // required if payload JSONed
    .then( responseHandler );
}

export { WBRequest }
