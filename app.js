// Node
import process, { exit } from 'node:process';
// Local
import { WeeBit } from './wbserver/weebit.js';
import { WeeBitWS } from './wbserver/weebitws.js';

// instantiate a Node HTTP server
// WARNING: localhost may resolve to IPv6, rendering it cross-origin
// against 127.0.0.1. However, the resolve mechanism depends on external
// factors, so it's best to explicitly define the IP address instead

var serverConfig = {};
var wsConfig = {};

// TODO load from JSON config file
serverConfig.contentTypes = {
    'html': 'text/html',
    'js': 'text/javascript',
    'css': 'text/css',
    'bmp': 'image/bmp',
    'jpg': 'image/jpg',
}

serverConfig.port = process.env.WEEBIT_PORT;
serverConfig.host = process.env.WEEBIT_HOST;
serverConfig.root = process.env.WEEBIT_ROOT;
wsConfig.host = serverConfig.host;
wsConfig.port = parseInt( serverConfig.port.toString() ) + 1;
wsConfig.wsMagicString = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

// HTTP server
const theServer = new WeeBit( serverConfig );
// WebSocket server
const wsServer = new WeeBitWS(wsConfig);

theServer.start();
wsServer.start();
