
const SVGDOMNS = "http://www.w3.org/2000/svg";

class BrowserAudioDevice {
    // WebAudio API context and buffer
    constructor() {
        this.audioContext = new AudioContext();
        this.szBuffer = this.audioContext.sampleRate * 2; // seconds
        
        this.audioBuffer = new AudioBuffer( {
            length: this.szBuffer,
            sampleRate: this.audioContext.sampleRate
        });
        
    }
    
    streamSamples ( nbuffer ) {
        // stream samples from nbuffer to browser Audio API
        
        const bufferNode = new AudioBufferSourceNode( this.audioContext, {
            buffer: this.audioBuffer
        });

        const bufferData = this.audioBuffer.getChannelData( 0 );

        for ( var n = 0; n < this.szBuffer; n++ ) {
            bufferData[ n ] = nbuffer[ n % nbuffer.length ];
        }

        console.log( `${ this.audioContext.currentTime.toPrecision( 4 ) }s` );

        bufferNode.connect( this.audioContext.destination );
        bufferNode.start();
    }
}

class DataPlotterXYSVG {
    // Plot signal, generated on the server, using SVG/HTML
    //
    // A signal consists of x[ n ] samples
    // where "n" => discreet time (>=0), "x[ n ]" => sample value at "n"
    //
    // We get back an array [ [ x, y ] [,...] ], x => n, y => x[n]
    
    // --- skip following if you know some DSP ---
    //
    // nb. In digital domain, a "signal" must be put into the
    // context of 
    //  "Sample Rate" - speed of sample buffer read/write (ie. Real Time)
    //  "Bit depth"   - number of bits to represent 0-1 floating point range
    // where, in general, 
    //  - Sample Rate should be >2x f-max ("Nyquist frequency", for audio, >40000)
    //  - Bit Depth must accommodate perceived dynamic range (for audio >=8)
    //
    // Sample Rate & Bit Depth translates to "throughput" or "bandwidth".
    //
    // nb. Various "encoding" techniques may be used to compress
    // the signal; uncompressed signal is commonly referred to as
    // "Linear PCM" (pulse-code modulation), for which, in eg. audio,
    // minimum "throughput" amounts to 8 x 44100 bits per second
    // 
    // nb. if f-max not known, perceptive reference is used
    //
    // --- TL;DR; back to code ---

    constructor( pathData, sId ) {

        this.svgPath = null;
        this.pathData = pathData;
        this.id = sId;

        // generate a new SVG "path" element (see warning)        
        this.svgPath = document.querySelector( `#${ this.id }` );
        //  attribute "id" for post-processing
        // this.svgPath.setAttribute( "id", this.id ); // TODO salt it up

        // WARN svg elements MUST be created with correct NS.
        // The namespace of the element is not part of HTML,
        // but the DOM is aware of it. This has the subtle 
        // effect that statically defined elements are correctly 
        // namespaced by nature, while dynamically created are not
    }

    plotSvg ( x0, y0, dimy, ratiox=1 ) { // TODO ratiox => x / ratiox (skip data and interpolate graphics)
        // SVG "path" - generic polygon/curve plots
        // + attribute "d"

        if (!this.pathData) {
            console.error("No SVG plot data found."); return;
        };

        const plotOffset = Number.parseInt( y0 - dimy / 2 ); // baseline
        // nb. Y is reversed in SVG

        // starting point (M)ove
        //  M<x> <y>
        var pathPlot = `M${ x0 } ${ y0 }`;
        
        // add points to SVG "path" (polygon kind)
        this.pathData.forEach( ( xypoint ) => {
            // (M<x> <y>) [ V | H ]<n>, ... 
            pathPlot += " V" + ( 
                    Number.parseInt( xypoint.y ) + plotOffset // offset from "baseline" 
                ) + " H" + Number.parseInt( xypoint.x );
        });
    
        // pathPlot += " Z"; // when we want to auto-close the path
    
        // set SVG "path" attribute "d" (plot)
        this.svgPath.setAttribute("d", pathPlot);

    }
}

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
    
    // SVG canvas
    const svgNode = document.querySelector("BODY > svg:first-of-type");
    svgNode.setAttribute("viewBox", "0 0 640 480");
    svgNode.setAttribute("width", "640");
    svgNode.setAttribute("height", "480");
    
    // WebAudio API audio context/buffer 
    // Eech new context creates new virtual device
    // in the system
    const dsp1 = new BrowserAudioDevice(); // FIXME starts the clock
    
    // SVG path for server-provided data
    var xyplotter = new DataPlotterXYSVG( null, "data-plot" );
    svgNode.appendChild( xyplotter.svgPath );
    
    
    // _____________________
    //          Fetch POST  \
    
    var signalRequest = {
        // example - parameters for a sine signal (DASignal)
        "winx": 100, // number of signal samples to generate
        "winy": 128, // graphical space for sample amplitude
        "a": 0.1,   // constant signal amplitude factor (0-1 linear)
        "f": 880.0, // Hz, signal period frequency
        "o": 0.0    // ms, offset, "phase", depending on the signal 
    };
    
    // attach processing logic to "click" event for "#button-testpost"
    document.querySelector("#button-testpost").addEventListener("click", async ( e ) => {
        // example - plot a function; specifically, a periodic signal
    
        // 1. send parameters to server (in this case, same as origin server)
        await fetch( getURI( apiEndpoint, "/dasignal/"),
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
            //  FIXME no need for this - server should return raw data
            normalizedPlotData = data.plot_data.map( xy => xy.y / 128 - 1 );        
            dsp1.streamSamples( normalizedPlotData );
            
            console.debug( normalizedPlotData );
        });
    });
}
