
const SVGDOMNS = "http://www.w3.org/2000/svg";

function getURI( endpoint, endpointPath ) {
    // build URL from base, path
    return `http://${ endpoint.url }:${ endpoint.port }${ endpointPath }`;
}

function wbRequestJson( apiURL, apiPath, requestData, responseHandler ) {
    fetch( getURI( apiURL, apiPath ),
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

function js_main() {
    // server endpoint
    const apiEndpoint = {
        url: "127.0.0.1",
        port: "8100",
    };
    
    // SVG canvas
    const svgNode = document.querySelector("BODY > svg:first-of-type");
    
    // WebAudio API audio context/buffer 
    // Eech new context creates new virtual device
    // in the system
    const dsp1 = new BrowserAudioDevice(); // FIXME starts the clock
    
    var signalRequest = {};
    var plotter1 = null;
    
    // SVG path for server-provided data
    plotter1 = new DataPlotterXYSVG( 
        { x0: 0, y0: 304, dimy: 128, kx: 1 },
        null, // later
        "data-plot" );
        
    signalRequest = {
        // TODO pickup params from HTML5 new input elements
        // example - parameters for a sine signal (DASignal)
        "winx": 100, // number of signal samples to generate
        "winy": 128, // graphical space for sample amplitude
        "a": 0.1,   // constant signal amplitude factor (0-1 linear)
        "f": 880.0, // Hz, signal period frequency
        "o": 0.0    // ms, offset, "phase", depending on the signal 
    };

    svgNode.setAttribute("viewBox", "0 0 800 600");
    svgNode.setAttribute("width", "800");
    svgNode.setAttribute("height", "600");    
    svgNode.appendChild( plotter1.svgPath );
    
    // attach processing logic to "click" event for "#button-testpost"
    document.querySelector("#button-testpost").addEventListener("click", ( e ) => {    
        wbRequestJson( 
            apiEndpoint,    // request host
            "/dasignal/",   // request path
            signalRequest,  // request data
            ( data ) => {   // response handler

                // SVG plot 2D
                plotter1.plotData = data.plot_data; // JSON body data
                plotter1.plotSvg( );   

                // WebAudio API buffered audio render   
                dsp1.processFrame( data.plot_data );
                dsp1.mainAudioLoop(); // loops by setTimeout (with high-precision clock)
                
                console.debug( data.plot_data );
            }
        );        
    });
}
