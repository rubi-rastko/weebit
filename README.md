## 3. Application Structure

A wb application resides within a containing directory. The containing
directory serves as the common filesystem and HTTP resource root.

Example:

    project/
    ├── wbhttplib/
    │   └── ...
    └── trialgos/
        ├── app.js
        ├── wbconfig.json
        ├── index.html
        └── client/
            └── main.js

### 3.1 Working Directory

The server process MUST be started from the containing directory:

    cd project
    node trialgos/app.js

The process working directory is significant because relative paths in
the server configuration are resolved against it.

Starting the server from inside the application directory changes the
meaning of `.` and is therefore not equivalent.

### 3.2 Application Root

The application root identifies the application directory and is used
by the server to locate application configuration:

    const app = new IWBApp("./trialgos");

The constructor path is used during initialisation to locate:

    ./trialgos/wbconfig.json

The corresponding disk configuration may then specify:

    "approot": "./trialgos"

or, when the configuration is intentionally relative to the containing
directory:

    "approot": "."

The constructor path and configured `approot` serve different purposes:
the constructor provides the initial path required to locate the disk
configuration, while the configuration establishes the runtime path.

### 3.3 Web Root

The development web root is the containing directory:

    "wwwroot": "."

When the server is started from the containing directory, this causes
the filesystem hierarchy to correspond directly to the HTTP URL
hierarchy.

For example:

    Filesystem                         HTTP URL

    ./trialgos/                        /trialgos/
    ./trialgos/index.html              /trialgos/index.html
    ./trialgos/client/main.js         /trialgos/client/main.js
    ./wbhttplib/foo.js                 /wbhttplib/foo.js

The application is therefore NOT implicitly mounted at `/`. Its
directory name forms part of the URL namespace.

### 3.4 Application URL

An application's default document is accessed through its directory
path:

    http://127.0.0.1:8100/trialgos/

The trailing slash is significant because the server's default-index
handling converts:

    /trialgos/

to:

    /trialgos/index.html

This allows multiple applications and shared resources to coexist
under the same web root without requiring URL aliases.

### 3.5 Shared Client Libraries

Shared browser-side libraries may reside alongside the application
directory:

    project/
    ├── wbhttplib/
    └── trialgos/
        └── client/
            └── main.js

Because the containing directory is the web root, the browser can
resolve ordinary relative ES module imports against the URL hierarchy.

For example, from:

    /trialgos/client/main.js

the following import:

    import "../../wbhttplib/foo.js";

resolves to:

    /wbhttplib/foo.js

which is served from:

    ./wbhttplib/foo.js

No framework-specific module alias or route is required.

### 3.6 Startup Convention

The standard development startup sequence is:

    cd project
    node trialgos/app.js

The resulting relationship is:

    Process CWD
        │
        └── project/
             │
             ├── wwwroot = .
             │
             ├── wbhttplib/
             │
             └── trialgos/
                   └── approot

> **Important:** The server MUST be started from the containing
> directory when using the standard `wwwroot = "."` development
> configuration. Starting it from inside the application directory
> changes the meaning of relative paths and prevents sibling/shared
> resources from being resolved correctly.
