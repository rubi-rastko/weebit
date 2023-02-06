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

    constructor( plotDim, plotData, sId ) {

        this.plotDim = plotDim;     // { x0, y0, yDim, xRatio }
        this.plotData = plotData;   // [ [ x, y ] ... ]
        this.id = sId;
        this.svgPath = null;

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

    plotSvg ( ) { // TODO ratiox => x / ratiox (skip data and interpolate graphics)
        // SVG "path" - generic polygon/curve plots
        // + attribute "d"
        var plotBaseline = 0;
        var pathD = "";        

        if ( this.plotData ) {
            // 0/infinity Y
            plotBaseline = Number.parseInt( 
                this.plotDim.y0 - this.plotDim.dimy / 2 
            ); 
            // nb. Y is reversed in SVG
    
            // starting point (M)ove
            //  M<x> <y>
            pathD = `M${ this.plotDim.x0 } ${ this.plotDim.y0 }`;
            
            // add points to SVG "path" (polygon kind)
            this.plotData.forEach( ( y, x ) => {
                // (M<x> <y>) [ V | H ]<n>, ... 
                pathD += " V" + ( 
                        Number.parseInt( 
                            y // scale 0-1 floating point to dimy
                            * ( this.plotDim.dimy / 2 ) 
                            + this.plotDim.dimy / 2 
                            + plotBaseline
                        )
                    ) + " H" + (
                        Number.parseInt( x )
                    );
            });
        
            // pathPlot += " Z"; // when we want to auto-close the path
        
            // set SVG "path" attribute "d" (plot)
            this.svgPath.setAttribute("d", pathD);
        } else {
            console.error("No SVG plot data found."); 
        }
    }
}
