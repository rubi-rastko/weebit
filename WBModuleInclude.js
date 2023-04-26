// Includes SERVER-SIDE scripts from CLIENT PROJECTS
// essentially, a server "configuration" source that
// decides which modules are active
// (the assumption is we would turn all these relative
// paths into net urls)

// To clear the confusion, we have 3 "categories" of
// module imports
//      1. Server-side modules
//          Client app-provided server "integrations"; code
//          that is client app-specific, but it should be
//          executed on the "server side"
//      2. Client-side modules
//          Traditional (client) app modularization
//      3. Shared library of general purpose modules
//          Often-used code that transcends functionality of
//          a single application, but mostly client oriented
//
// Keep in mind the server apps and client apps are on the same
// modularization level; the fact that some clients want to run on
// a specific server is not pertinent to this differentiation

// import { IRestProcessor } from './IRestProcessor.js';
// import { IRestDASignal } from '../cygnal/node_modules/cygnal/cygnal.js';
// import { ARCFour } from '../arkived/node_modules/arkived/arkived.js';
// import { MLSModel, Test_MLSModel } from '../emcs/node_modules/mls/mls.js';
import { IRestBPEmu } from '../zt4rest/node_modules/bpemu/bpemu.js';

// export { IRestDASignal, ARCFour, Test_MLSModel, MLSModel };
export { IRestBPEmu };
