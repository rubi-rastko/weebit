class DASignal {
    // periodic signal object

    TWOPI = 2.0 * 3.14159; // 2 Pi
    
    constructor( amplitude, wfrequency, phase ) {
        this.a = amplitude; // single sample factor
        this.f = wfrequency; // Hertz (angular)
        this.phi = phase; // angular (period) offset in ms
    }

    // NOTE T = F(sample_number, sample_rate)

    x( n, sample_rate ) { // TODO abstract // FIXME phase (phi)
        // retrieve sample at n
        return this.a * Math.cos( this.rt_freq( this.f, sample_rate ) * n + this.phi );

        // FIXME logically, not working as it should; check the math
        // (oversampling, aliasing, quantization error, etc.)
    }
    
    rt_freq( f, sample_rate ) {
        // calculate realtime frequency given sample rate and angular frequency
        return ( this.TWOPI * f * sample_rate ) / this.TWOPI;
    }
    
    phase( om, n, o ) {
        // calculate phase in ms (absolute time)
        return om * n + o;
    }    
}

function getSampleWindow( n, plotdata, plotDim, signalObject ) {
    // render signal and plot visually
    for ( var x = 0; x < n; x++) {
        plotdata.push({
            x: x, // we keep the "x", bc TODO should be able to "compress" the plot data in X
            y: ( ( signalObject.x( x, 44100 ) / 1.00 ) * ( plotDim.y / 2 ) + ( plotDim.y / 2 ) )
        })
    }

    // TODO ability to compress plot on X, parametrically
    // TODO ability to scroll on X
}

export { DASignal, getSampleWindow };
