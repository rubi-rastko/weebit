import { IRestProcessor } from './IRestProcessor.js';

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


class IRestDASignal extends IRestProcessor {
    constructor ( ...args ) {        
        super( ...args );
        
        this.signalObject = new DASignal( 
            this.state.a, 
            this.state.f, 
            this.state.o 
        );
    }
    
    doProcessing( jsonResponseObject ) {
        jsonResponseObject.plot_data = [];

        // render signal as plot data
        for ( var x = 0; x < this.state.winx; x++) {
            jsonResponseObject.plot_data.push({
                x: x, // we keep the "x", bc TODO should be able to "compress" the plot data in X
                y: ( ( this.signalObject.x( x, 44100 ) / 1.00 ) * 
                ( this.state.winy / 2 ) + ( this.state.winy / 2 ) 
                )
            });
        }
    }
}


export { DASignal, IRestDASignal };
