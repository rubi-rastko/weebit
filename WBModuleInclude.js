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

import { IRestDASignal } from '../cygnal/weebit_modules/dsignal.js';
import { ARCFour } from '../arkived/weebit_modules/ciphersaber20.js';
import { Test_MLSModel, MLSModel } from '../emcs/weebit_modules/mls.js';


export { IRestDASignal, ARCFour, Test_MLSModel, MLSModel };
