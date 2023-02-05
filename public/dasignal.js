
const SVGDOMNS = "http://www.w3.org/2000/svg";

function streamSamples ( nbuffer ) {
    // stream samples from nbuffer to browser Audio API
    const audioContext = new AudioContext();

    const szPlayBuffer = audioContext.sampleRate * 2; // seconds

    const playBuffer = new AudioBuffer( {
        length: szPlayBuffer,
        sampleRate: audioContext.sampleRate
    });

    const playBufferData = playBuffer.getChannelData(0);

    for ( var n = 0; n < szPlayBuffer; n++ ) {
        playBufferData[ n ] = nbuffer[ n % nbuffer.length ];
    }

    const signalNode = new AudioBufferSourceNode( audioContext, {
        buffer: playBuffer
    });

    signalNode.connect( audioContext.destination );

    signalNode.start();

}

// attach processing logic to "click" event for "#button-testpost"
document.querySelector("#button-testpost").addEventListener("click", async ( e ) => {
    // example - plot a function; specifically, a periodic signal

    // 1. send parameters to server (in this case, same as origin server)
    await fetch( "http://127.0.0.1:8100/dasignal/",
        {
            mode: 'cors',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                // example - parameters for a sine signal (DASignal)
                "winx": 100, // number of signal samples to generate
                "winy": 128, // graphical space for sample max amplitude
                "a": 1.0,   // constant signal amplitude factor (0-1 linear)
                "f": 880.0, // Hz, signal period frequency
                "o": 0.0    // ms, offset, "phase", depending on the signal 
            })
        }
    )
    .then( ( res ) => res.json() ) // required if payload JSONed
    .then( ( data ) => {
        // 2. Plot signal, generated on the server, using SVG/HTML
        
        // A signal consists of x[ n ] samples
        // where "n" is discreet time >= 0, "x[ n ]" is sample value at "n"
        // We get back an array [[x,y]...], corresponding to n, x[n]
        
        // --- skip following if you know some DSP ---
        //
        // nb. In digital domain, a "signal" must be put into the
        // context of 
        //  "Sample Rate" - speed of sample buffer read/write (ie. Real Time)
        //  "Bit depth"   - number of bits to represent 0-1 floating point range
        // where, in general, 
        // Sample Rate should be >2x f-max ("Nyquist frequency", for audio, >40000)
        // Bit Depth must accommodate perceived dynamic range (for audio >=8)
        //
        // Sample Rate & Bit Depth translates to "throughput" or "bandwidth"
        //
        // nb. Various "encoding" techniques may be used to compress
        // the signal; uncompressed signal is commonly referred to as
        // "Linear PCM" (pulse-code modulation), for which, in eg. audio,
        // minimum "throughput" amounts to 8 x 44100 bits per second
        // 
        // nb. if f-max not known, perceptive reference is used
        //
        // --- TL;DR; back to code ---

        // SVG "path" - generic polygon/curve plots
        // |_ attribute "d"
        var pathPlot = "M0 64"; // starting point (M)ove
        
        // generate a new SVG "path" element (see warning)
        var svgPlot = document.createElementNS(SVGDOMNS, "path");
        
        // WARN svg elements MUST be created with correct NS.
        // The namespace of the element is not part of HTML,
        // but the DOM is aware of it. This has the subtle 
        // effect that statically defined elements are correctly 
        // namespaced by nature, while dynamically created are not
        
        // add points to SVG "path" (polygon kind)
        data.plot_data.forEach( ( xypoint ) => {
            // Mx y [V | H]n... 
            pathPlot += " V" + parseInt(xypoint.y, 10) + " H" + parseInt(xypoint.x, 10);
        });
    
        // pathPlot += " Z"; // when we want to auto-close the path
    
        // set SVG "path" attribute "d" (plot)
        svgPlot.setAttribute("d", pathPlot);
        //  attribute "id" for post-processing
        svgPlot.setAttribute("id", "data-plot");
        //  attribute "stroke" for outline color ( may be set in CSS )
        svgPlot.setAttribute("stroke", "#ff0000");
        
        // finally, append "path" to HTML DOM 
        // (nb. must be correctly namespaced for scripted SVG)        
        document.querySelector("BODY > svg").appendChild( svgPlot );


        normalizedPlotData = data.plot_data.map( xy => xy.y / 128 - 1 );
        streamSamples( normalizedPlotData );
        console.log( normalizedPlotData );
    });
});
