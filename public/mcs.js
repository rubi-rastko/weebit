
const SVGDOMNS = "http://www.w3.org/2000/svg";



// attach processing logic to "click" event for "#button-testpost"
document.querySelector("#button-testpost").addEventListener("click", async ( e ) => {
    // example - plot a function; specifically, a periodic signal

    // 1. send parameters to server (in this case, same as origin server)
    await fetch( "http://127.0.0.1:8100/mcssim/",
        {
            mode: 'cors',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                
            })
        }
    )
    .then( ( res ) => res.json() ) // required if payload JSONed
    .then( ( data ) => {
        
        var pathPlot = "M0 64"; // starting point (M)ove
        
        
        var svgPlot = document.createElementNS(SVGDOMNS, "path");        
               
        // add points to SVG "path" (polygon kind)
        data.plot_data.forEach( ( xypoint ) => {
            // Mx y [V | H]n... 
            pathPlot += " V" + parseInt(xypoint.y, 10) + " H" + parseInt(xypoint.x, 10);
        });
    
        // set SVG "path" attribute "d" (plot)
        svgPlot.setAttribute("d", pathPlot);
        //  attribute "id" for post-processing
        svgPlot.setAttribute("id", "data-plot");
        //  attribute "stroke" for outline color ( may be set in CSS )
        svgPlot.setAttribute("stroke", "#ff0000");
        
        // finally, append "path" to HTML DOM 
        // (nb. must be correctly namespaced for scripted SVG)        
        document.querySelector("BODY > svg").appendChild( svgPlot );
    });
});
