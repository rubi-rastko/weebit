const SVGDOMNS = "http://www.w3.org/2000/svg";




document.querySelector("#button-testpost").addEventListener("click", async ( e ) => {
    await fetch( "http://127.0.0.1:8100/test_post/",
        {
            mode: 'cors',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "winx": 100, "winy": 128, 
                "a": 1.0, "f": 880.0, "o": 0.0
            })
        }
    )
    .then( ( res ) => res.json() ) // required step
    .then( ( data ) => {
        console.debug( data ); // TODO data not used
        
        var pathPlot = "M0 64";
        
        // WARN svg elements MUST be created with correct NS.
        // The namespace of the element is not part of HTML,
        // but the DOM is aware of it. This has the subtle 
        // effect that statically defined elements are correctly 
        // namespaced by nature, while dynamically created are not
        var svgPlot = document.createElementNS(SVGDOMNS, "path");
        
        data.plot_data.forEach( ( xypoint ) => {
            pathPlot += " V" + parseInt(xypoint.y, 10) + " H" + parseInt(xypoint.x, 10);
        });
    
        // pathPlot += " Z";
    
        svgPlot.setAttribute("d", pathPlot);
        svgPlot.setAttribute("id", "data-plot");
        svgPlot.setAttribute("stroke", "#ff0000");
        
        
        document.querySelector("BODY > svg").appendChild( svgPlot );
    });
});
