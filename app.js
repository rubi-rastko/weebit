// NodeJS libs
import process, { exit } from 'node:process';
// Local libs (server modules) TODO move to specialized server subclass modules
import { BPEmulationServer } from './WBBPEmuServer.js';

// client-specific SERVER modules (server side app JS)
// import { IRestDASignal, ARCFour, MLSModel } from './WBModuleInclude.js';
// import { IRestDASignal } from '../cygnal/node_modules/cygnal.js';

// instantiate a Node HTTP server
// WARNING: localhost may resolve to IPv6, rendering it cross-origin
// against 127.0.0.1. However, the resolve mechanism depends on external
// factors, so it's best to explicitly define the IP address instead
const publicRoot = process.env.WEEBIT_ROOT;
const hostname = '127.0.0.1';
const port = process.env.WEEBIT_PORT;
var serverConfig = {};

// TODO load from JSON config file
serverConfig.contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css',
    'bmp': 'image/bmp',
    'jpg': 'image/jpg',
}



// ______________________
//      NodeJS Execution \

// NOTE check your Fetch URLs before
// debugging the server!

const mainServer = new BPEmulationServer( hostname, port, serverConfig, publicRoot );
const bpEmulatorServer = new BPEmulationServer( hostname, 9100, serverConfig, publicRoot );
mainServer.start();
bpEmulatorServer.start();
