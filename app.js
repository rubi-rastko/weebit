// Node
import process, { exit } from 'node:process';
// Local
import { WeeBit, WeeBitWS } from './wbserver/weebit.js';

// instantiate a Node HTTP server
// WARNING: localhost may resolve to IPv6, rendering it cross-origin
// against 127.0.0.1. However, the resolve mechanism depends on external
// factors, so it's best to explicitly define the IP address instead

var serverConfig = {};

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

const WBServer = WeeBit;
const theServer = new WBServer( serverConfig );
const wsServer = new WeeBitWS({
    host: "127.0.0.1",
    port: 8101,
    wsMagicString: '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
});
theServer.start();
wsServer.start();
