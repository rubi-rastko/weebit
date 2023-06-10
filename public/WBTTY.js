function pt2px( pt, ppi ) {
    var pt0 = 72; // px reference
    return pt * ( pt0 / ppi );
}


class IWBSVGScreen {
    constructor( svganchor, w, h, virtPPI=72, charPixels=24 ) {
        this.svganchor = svganchor;
        this.cw = pt2px( charPixels, virtPPI ); // char width in pixels (at ppi)
        this.ch = pt2px( charPixels, virtPPI ); // char height in pixels (at ppi)
        this.chs = pt2px( 4, virtPPI ); // line-spacing (default is 0)
        this.lh = this.ch + this.chs + this.ch;
        this.lastcy = 0;
        this.lastcx = 0;
        this.height = h;
        this.width = w;
        this.ncharsx = parseInt( this.width / this.cw );
        this.ncharsy = parseInt( this.height / ( this.ch + this.chs ) );
        this.screenBuf = [];
        this.screenDynDim = 0; // how many text nodes we have created so far
        this.currentTSpan = null;
        this.currentTSpanChars = 0;

        console.debug(
            this.ncharsx,
             this.ncharsy,
              this.cw,
               this.ch,
                this.width,
                 this.height
        );

        // dom init all screen chars
        //for ( var i = 0; i < this.ncharsx * this.ncharsy; i++ ) {
        //    this.putChar(" ");
        //}
    }

    putc( c, tspananchor ) {
        var pxy = this.lastcy * ( this.ch + this.chs ) + this.ch; // svg pixels y
        
        //console.debug("TSPAN PXY (DY) = ", pxy, "CURR TSPAN CHARS", this.currentTSpanChars);
        
        if ( !this.currentTSpan ) {
            this.currentTSpan = document.createElementNS(SVGDOMNS, "tspan");
            this.currentTSpan.setAttribute( "x", 0 );
            this.currentTSpan.setAttribute( "dy", this.lh );
            //this.currentTSpan.setAttribute( "text-anchor", "middle");
            
            this.svganchor.appendChild( this.currentTSpan ); // to svg text (instead of g)
        }
        
        this.currentTSpan.innerHTML += c;
        this.currentTSpanChars = ( this.currentTSpanChars + 1 ) % this.ncharsx;
        

        if ( this.currentTSpanChars == 0 ) {
            this.lastcy = ( this.lastcy + 1 ) % this.ncharsy;

            if ( this.lastcy % this.ncharsy != 0 ) {
                this.currentTSpan = null;
            } else {
                this.currentTSpan = document.querySelectorAll( 
                    `#${this.svganchor.getAttribute( "id" ) } > tspan:first-of-type`
                );
            }
        }
        
    }

    putChar( c, cx=0, cy=0 ) {
        var pxx = this.lastcx * this.cw + this.cw; // svg pixels x
        var pxy = this.lastcy * ( this.ch + this.chs ) + this.ch; // svg pixels y
        var domTarget = null; // existing or new
        var flatIndex = this.lastcy * ( this.ncharsx  ) + this.lastcx;
        var char = c[ 0 ];
    
        // console.debug(this.lastcx, this.lastcy,  pxx, pxy );

        // create dom target if not exist
        if ( this.screenDynDim < this.ncharsx * this.ncharsy ) {
            domTarget = document.createElementNS(SVGDOMNS, "text");
            domTarget.setAttribute( "x", pxx.toString());
            domTarget.setAttribute( "y", pxy.toString());
            domTarget.setAttribute( "text-anchor", "middle");
            
            this.svganchor.appendChild( domTarget );
            this.screenDynDim++;
        }
        
        // dom get all text (char) targets WARN Expensive!
        domTarget = document.querySelectorAll( 
            `#${this.svganchor.getAttribute( "id" ) } > text`
        );
        
        if ( char == '\n' ) {
            // control chars

            // new line
            // 1. blank rest of line
            for ( var i = this.lastcx + 1; i < this.ncharsx; i++ ) {
                flatIndex = this.lastcy * ( this.ncharsx ) + i;
                domTarget[ flatIndex ].innerHTML = " ";
            }
            this.lastcx = this.ncharsx - 1; // triggers increase in lastcy /linefeed style/
        } else {
            // printable chars
            domTarget[ flatIndex ].innerHTML = char;
        }

        // increment lastcx
        this.lastcx = ( this.lastcx + 1 ) % this.ncharsx;
        
        // increment lastcy, F(lastcx)
        if ( this.lastcx == 0 )
            this.lastcy = ( this.lastcy + 1 ) % this.ncharsy;
    }

    printF( s ) {
        // print arrray of chars to SVG box/anchor in a tty fashion
        for ( var i = 0; i < s.length; i++ ) {
            this.putc( s.at( i ) );
        }
    }
}
