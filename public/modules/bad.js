class BrowserAudioDevice {
    // WebAudio API context and buffer
    constructor() {
        this.lookAhead = 25.0; // ms; audio frame scheduler interval
        this.scheduleAheadTime = 0.1; // s; "latency", "processing time"; global
        this.currentFrame = 0; // frame => scheduleAheadTime in samples
        this.nextFrameTime = 0.0;
        this.frameIntervalID; // settimeout id

        // instantiate a new Audio Context
        this.audioContext = new AudioContext();

        // compute destination audio buffer size ( seconds )
        this.szBuffer = this.scheduleAheadTime * this.audioContext.sampleRate; // seconds
        
        // instantiate a new Audio Buffer
        this.audioBuffer = new AudioBuffer({
            length: this.szBuffer,
            sampleRate: this.audioContext.sampleRate
        });    

        // Some SVG targets to print current Audio Device state into
        this.svgTransportTime = document.querySelector("#audioctx-time");
    }

    processFrame( x ) {
        // create a pointer to audio buffer data
        const bufferData = this.audioBuffer.getChannelData( 0 );
            
        // PROCESS BUFFER
        for ( var n = 0; n < this.szBuffer; n++ ) {
            bufferData[ n ] = x[ n % x.length ];
        }      
    }

    
    streamSamples ( atTime ) {
        // stream samples from nbuffer to WebAudio API "node"

        
        // console.debug( `${ this.audioContext.currentTime.toPrecision( 4 ) }s` );
        
        // make current audio context's audio buffer into WebAudio API node
        // nb. Buffer( Context ) -> BufferNode( Buffer ) -> Connect to other nodes
        const bufferNode = new AudioBufferSourceNode( this.audioContext, {
            buffer: this.audioBuffer
        });
        
        // connect audio buffer node to audio context (node)
        bufferNode.connect( this.audioContext.destination );
        
        // output the buffer node data to the audio context
        bufferNode.start( atTime );

        return bufferNode;
    }
    
    nextFrame () {
        this.nextFrameTime += this.scheduleAheadTime; // nb. "+="
        this.currentFrame += 1;
    }

    scheduleFrame ( atTime ) {
        this.streamSamples( atTime );
    }

    frameScheduler( ) {
        while( 
            this.nextFrameTime < this.audioContext.currentTime + this.scheduleAheadTime
        ) {
            this.scheduleFrame( this.nextFrameTime );
            this.nextFrame();
        }

        // FIXME no graphics code in audio scheduling
        this.svgTransportTime.innerHTML = (
            `${
                this.audioContext.currentTime.toPrecision( 4 )
            }s (Next frame: ${
                this.nextFrameTime.toPrecision( 4 )
            }s) (scheduleAhead: ${
                this.scheduleAheadTime.toPrecision( 4 )
            }s)`
        );
        
        // don't forget when wrapping, inplace of passing, a
        // function object, the function must be INVOKED instead
        this.frameIntervalID = setTimeout( () => {
            this.frameScheduler(); //.bind( this )
        }, this.lookAhead );
    }
    

    async mainAudioLoop() {
        // auto-play policy handler
        if ( this.audioContext.state === 'suspended' ) this.audioContext.resume();

        this.currentFrame = 0;
        this.nextFrameTime = this.audioContext.currentTime;
        this.frameScheduler();
    }
}
