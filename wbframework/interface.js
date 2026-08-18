class ClassInterface {
    virtual() {
	throw new Error("not implemented");
    }
    
    implements( interfaceClass ) {
        const subclassMethods = Object.getOwnPropertyNames( this.constructor.prototype );
        const interfaceMethods = Object.getOwnPropertyNames( interfaceClass.prototype );
        const doesImplement = interfaceMethods.every( 
            ( method ) => subclassMethods.indexOf( method ) >= 0 
        );

        if ( !doesImplement ) throw new Error( "Not implemented." );
    }
}

export { ClassInterface };
