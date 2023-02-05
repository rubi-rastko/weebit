
const SVGDOMNS = "http://www.w3.org/2000/svg";





function getURI( endpoint, endpointPath ) {
    // build URL from base, path
    return `http://${ endpoint.url }:${ endpoint.port }${ endpointPath }`;
}

function js_main() {
    // server endpoint
    const apiEndpoint = {
        url: "127.0.0.1",
        port: "8100",
    };
    
    // WebAudio API audio context/buffer 
    // Eech new context creates new virtual device
    // in the system
    const dsp1 = new BrowserAudioDevice(); // FIXME starts the clock
    
    // SVG canvas
    const svgNode = document.querySelector("BODY > svg:first-of-type");

    var signalRequest = {
        // example - parameters for a sine signal (DASignal)
        "winx": 100, // number of signal samples to generate
        "winy": 128, // graphical space for sample amplitude
        "a": 0.1,   // constant signal amplitude factor (0-1 linear)
        "f": 880.0, // Hz, signal period frequency
        "o": 0.0    // ms, offset, "phase", depending on the signal 
    };
    
    // SVG path for server-provided data
    var xyplotter = new DataPlotterXYSVG( null, "data-plot" );
    
    svgNode.setAttribute("viewBox", "0 0 800 600");
    svgNode.setAttribute("width", "800");
    svgNode.setAttribute("height", "600");
    svgNode.appendChild( xyplotter.svgPath );
    
    
    // _____________________
    //          Fetch POST  \
    
    
    // attach processing logic to "click" event for "#button-testpost"
    document.querySelector("#button-testpost").addEventListener("click", ( e ) => {
        // example - plot a function; specifically, a periodic signal
    
        // 1. send parameters to server (in this case, same as origin server)
        fetch( getURI( apiEndpoint, "/dasignal/"),
            {
                mode: 'cors',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(
                    signalRequest
                )
            }
        )
        .then( ( res ) => res.json() ) // required if payload JSONed
        .then( ( data ) => {
            // Plot the data
            xyplotter.pathData = data.plot_data; // JSON response
            xyplotter.plotSvg( 0, 304, 128, 1);            
    
            // Try to sound the plotted data
            //  normalize data to 0-1 floating point with either 
            //  bipolar or unipolar encoding
            var normalizedPlotData = data.plot_data.map( xy => xy.y / 128 - 1 );  
            //  FIXME no need for this - server should return raw data
            
            // fill buffer (ONCE only)
            dsp1.processFrame( normalizedPlotData );
            // enter audio loop
            dsp1.mainAudioLoop(); // loops by setTimeout (with high-precision clock)
            
            console.debug( normalizedPlotData );
        });
    });
}
