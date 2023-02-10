#!/bin/bash
echo "Weebit Deployment Helper"
echo "------------------------"
echo

WBCOMMAND=$1
SRC_PROJECT=$2
WBCLIENT_DST="../Sites/Public/www-root"
WBMODULE_DST="../Sites/weebit-modules"

function dummy() {
    pushd . && cd $WEBROOT
    CURRENT_BRANCH=$(git branch --show-current)
    echo $WEBROOT $CURRENT_BRANCH
    git checkout wwwroot
    popd


    pushd . && cd $WEBROOT
    git checkout $CURRENT_BRANCH
    echo $WEBROOT $(git branch --show-current)
    popd
}

function deploy-client() {
    if ( 
        [ -d $SRC_PROJECT"/weebit-client" ] &&
        [ -d $SRC_PROJECT"/weebit-client/js" ] &&
        [ -d $SRC_PROJECT"/weebit-client/css" ]
    ); then {
        echo $SRC_PROJECT" looks like a WeeBit client; deploying..."
        cp $SRC_PROJECT"/weebit-client/"*".html" $WBCLIENT_DST
        cp -R $SRC_PROJECT"/weebit-client/js/"*".js" $WBCLIENT_DST"/js"
        cp -R $SRC_PROJECT"/weebit-client/css/"*".css" $WBCLIENT_DST"/css"
    }; else {
        echo $SRC_PROJECT" does not implement a WeeBit client. Stopping."
    }; fi
}

function install-module() {
    if ( 
        [ -d $SRC_PROJECT"/weebit-module" ] &&
        [ -e $SRC_PROJECT"/weebit-module/package.json" ]
    ); then {
        echo $SRC_PROJECT" looks like a WeeBit module; installing..."
        cp $SRC_PROJECT"/weebit-module/"*".js" $WBMODULE_DST
    }; fi
}

NEGATIVE=("n" "N" )
read -p "You are in $(pwd). Continue? "

if ( [[ $REPLY == "n" ]] || [[ $REPLY == "N" ]] ); then {
    exit
}; else {
    eval "$1 $2"
}; fi
