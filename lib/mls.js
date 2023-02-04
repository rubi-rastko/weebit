// Multi-level security security model

const ALPHABETA = [ // Security Level, in order ( high, low undefined )
    "Alfa",
    "Bravo",
    "Charlie",
    "Delta",
    "Echo",
    "Foxtrot",
    "Golf",
    "Hotel",
    "India",
    "Juliet",
    "Kilo",
    "Lima",
    "Mike",
    "November", // must be universally understood
    "Oscar", // must not be a prefix for another word
    "Papa", // --> ! must not be a word that could be ambiguous with / existing in the context ("Uranus", "Uruguay" => "Your", "Visual")
    "Quebec", // must not be a composite ("Unleash", "Opcode")
    "Romeo", // must not have a verb form ("Mike")
    "Sierra", // 3 syllables max
    "Tango",
    "Uniform", // <-- see? great word
    "Victor",
    "Whiskey",
    "Xray",
    "Yankee",
    "Zulu"
];

const MCSCATS = [ // Security Category, in order ( high, low undefined )
    "Arcadia", 
    "Marigold", 
    "ProjectX", 
    "BlackOps" 
];

function randInt( nupper ) {
    // shorthand for random -> integer
    return Number.parseInt( Math.random() * nupper );
}

class InfoSubject { // Security Subject
    constructor( nSecurityLevel, sId, nCategory=undefined ) {
        this.secLevel = []; // a subject can have a range of security clearances
        this.category = [];
        this.id = sId;
        
        this.secLevel = nSecurityLevel;
        this.category = nCategory || []; // JS101 empty array == true
    }        
}

class InfoObject extends InfoSubject { // Security Resource
    constructor( ...args ) {
        super( ...args ); // <-- ! IMPORTANT "...", otherwise no inheritance
        
        // objects have a single security level ("classification")        
        while ( this.secLevel.length > 1 ) { // FIXME I dont think this is needed
            // remove all but first
            this.secLevel.pop( );
        }

        // turn single element array into its item
        this.secLevel = this.secLevel.pop( );
    }            
}

class MLSModel { // Security Model (defines clearance verification rules)
    
    // specifies information flow within the system
    // based on labels attached to each subject and object
    constructor( sTag ) {
        this.tag = sTag || "Unspecified model";
        
    }

    // Reference implementation: Bell-La Padula Model with Write Equality
    //  No read up, no write down ( no write up either )
    
    verifyWrite( mlsSubject, mlsObject ) {
        // Principal "clearance" must be a superset of Resource "classification" (* - 1)
        return mlsSubject.secLevel.some( ( securityLevel ) => {
                return securityLevel === mlsObject.secLevel;
            }
        )         
    }

    verifyRead( mlsSubject, mlsObject ) {
        // Principal maximum "clearance" must be greater than Resource "classification" (1 - 1)
        return Math.max( ...mlsSubject.secLevel ) >= mlsObject.secLevel;
        
        // WARNING "greater than" and "maximum" depend on definitions of "high" and "low"
        //  which the model itself DOES NOT define 
        //  To reverse the meaning of "greater than" and "max", reverse the order of
        //  Security Levels; this removes the need to change the model rules
    }

    verifyCategory( mlsSubject, mlsObject ) {
        // This implementation, in fact, combines multi-category security with 
        // multi-level security, such that both must pass verification,
        // in any order (although category clearance rule is the strictest - 
        // many-to-many superset for both "read" and "write")

        // Principal "categories" must be a superset of Resource "categories" (* - *)
        return mlsObject.category.every( ( c ) => mlsSubject.category.includes( c ) );
    }

    verifyClearance( mlsSubject, mlsObject, mlsAccessRequest ) {
        // combines MLS with MCS; if only one is required, override
        // expressions in the switch/case
        var requestAccessCleared = false;

        switch ( mlsAccessRequest ) {
            case "write": // write ( data flow )
                requestAccessCleared = ( 
                    this.verifyWrite( mlsSubject, mlsObject ) && // MLS
                    this.verifyCategory( mlsSubject, mlsObject ) // MCS
                );
                break;
            case "read": // read ( access )
                requestAccessCleared = (
                    this.verifyRead( mlsSubject, mlsObject ) && // MLS
                    this.verifyCategory( mlsSubject, mlsObject ) // MCS
                );
                break;
            default:
                break;
        }

        return requestAccessCleared;
    }
}

function randIntRange( nupper ) {
    // generate random integer from-to number pair, where from < to
    var randomStartEnd = [ randInt( nupper ), randInt( nupper ) ];
    
    return { 
        "start" : Math.min( ...randomStartEnd ),
        "end" : Math.max( ...randomStartEnd )
    };
}

function arrayIndices( a ) {
    return a.map( ( v, i, a ) => i );
}

function newRandomSecurityPrincipal ( principalClassType, aLevels, aCategories ) {
    // instantiate MCS resource or principal with random 
    // classification or authorization range
    var randomRangeLevels = randIntRange( aLevels.length - 1 );
    var randomRangeCats = randIntRange( aCategories.length - 1 );
    
    return ( 
        new principalClassType( 
            // warning: slice( start, end ) => [], if start == end !
            arrayIndices( aLevels ).slice( randomRangeLevels.start, randomRangeLevels.end + 1 ),
            principalClassType == InfoSubject ? `Principal` : `Resource`,
            arrayIndices( aCategories ).slice( randomRangeCats.start, randomRangeCats.end + 1 )
        )
    )
}

class Test_MLSModel {
    constructor( MLSModel ) {
        this.model = new MLSModel();
        this.infoObjects = [];
        this.infoSubjects = [];
        this.levels = ALPHABETA;
        this.categories = MCSCATS;
    }



    simulateNxNAccesses( n ) {
        var accessType = "", accessClearance = false;

        for ( var x = 0; x < 16; x++ ) {                    // 16 x 16 access combos (max)
            this.infoSubjects.push( newRandomSecurityPrincipal( InfoSubject, this.levels, this.categories ) );
            this.infoObjects.push( newRandomSecurityPrincipal( InfoObject, this.levels, this.categories ) );
        }

        for ( var  i = 0; i < n; i++ ) {
            for ( var mlssub = null, mlsobj = null, j = 0; j < n; j++ ) {
                // pick random subjects and objects
                mlssub = this.infoSubjects[ randInt( this.infoSubjects.length ) ];
                mlsobj = this.infoObjects[ randInt( this.infoObjects.length ) ];                    
                
                accessType = [ "read", "write" ][ randInt( 2 ) ]; // FIXME 2 or 1 ?
                accessClearance = this.model.verifyClearance( mlssub, mlsobj, accessType );
                
                if ( accessType === "read" ) { 
                    // test current, random, access clearance combo verification function, false or true
                    console.assert(  // "OR" composite conditions => if any false => assert
                        ( // assert condition 1 (positive)
                            ( Math.max( ...mlssub.secLevel ) >= mlsobj.secLevel ) &&
                            ( mlsobj.category.every( ( c ) => mlssub.category.includes( c ) ) ) &&
                            accessClearance
                        ) || ( // assert condition 2 (negative)
                            !( Math.max( ...mlssub.secLevel ) >= mlsobj.secLevel ) &&
                            !accessClearance
                        ) || ( // assert condition 3 (negative)
                            !( mlsobj.category.every( ( c ) => mlssub.category.includes( c ) ) ) &&
                            !accessClearance
                        ),
                        "Read clearance test", "\n",
                        Math.max( ...mlssub.secLevel ), ">=", mlsobj.secLevel, "\n",
                        mlssub.category, mlsobj.category
                    );
                } else if ( accessType === "write" ) { // same for write, but conditions are different
                    console.assert( 
                        (
                            ( mlssub.secLevel.some( ( sl ) => sl === mlsobj.secLevel ) ) &&
                            ( mlsobj.category.every( ( c ) => mlssub.category.includes( c ) ) ) &&
                            accessClearance

                        ) || (
                            !( mlssub.secLevel.some( ( sl ) => sl === mlsobj.secLevel ) ) &&
                            !accessClearance
                        ) || (
                            !( mlsobj.category.every( ( c ) => mlssub.category.includes( c ) ) ) &&
                            !accessClearance
                        ),
                        "Write clearance test", "\n",
                        Math.max( ...mlssub.secLevel ), ">=", mlsobj.secLevel,  "\n",
                        mlssub.category, mlsobj.category
                    );                   
                }                

                console.log(                    
                     `${ mlssub.id }, cleared thru ${ ALPHABETA[ Math.max( ...mlssub.secLevel ) ][ 0 ] }`.padEnd( 16, ' '), 
                     `-> ${ mlsobj.id }, classified ${ ALPHABETA[ mlsobj.secLevel ][ 0 ] }`.padEnd( 16, ' ' ), "\n",
                     `${ Math.min( ...mlssub.secLevel ) }-${ Math.max( ...mlssub.secLevel ) }`.padEnd( 10, ' '),
                     `superset? ${ mlsobj.secLevel }`, "\n",
                     `[${ mlssub.category}]`.padEnd( 10, ' '), `superset? [${ mlsobj.category }]`, "\n",
                     `=> ${ accessType }`.padEnd( 5, ' '), `${ accessClearance ? "allowed" : "DENIED" }`.padEnd( 6, ' ')
                );                
            }
        }
    }
}



export { 
    Test_MLSModel, 
    MLSModel, 
    InfoSubject, 
    InfoObject, 
    randInt, 
    randIntRange as generateRandomStartEnd, 
    newRandomSecurityPrincipal 
};
