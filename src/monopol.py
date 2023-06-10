from abc import ABCMeta, abstractmethod
from multiprocessing import Process, Pipe, Pool, Manager
import sys
import time
import socket as ipc
import logging as lg
import json
from random import randint
from typing import List, Union

# initiate file based logging
lg.basicConfig(
    # set level (FIXME turn into config)
    level=lg.DEBUG,
    format='[%(asctime)s](%(processName)s) %(message)s'
)
slg = lg.getLogger(__name__)
slgf = lg.FileHandler("debug.log", "w")
slgf.setFormatter(lg.Formatter(
    fmt='[%(asctime)s](%(processName)s.%(funcName)s) %(message)s'
))
slg.addHandler(slgf)

class MPConn:
    STATE_FIN = 0xFE

    def __init__(self) -> None:
        self._conn = None # type: Union[ipc.socket, None]
        self._addr = None
        self._proc = None # type: Union[Process, None]

    def spawn(self, phandler, *phandlerargs):
    # "fork" handler child process (no shared data, async)
        
        if (self._conn):
            self._proc = Process(
                name=f"{self.__class__.__name__}-{self._conn.fileno()}",
                target=phandler, 
                args=(self, *phandlerargs) # combine self + args tuple
            )
            self._proc.start() # non-blocking (if no join())

    @property
    def statefin(self):
        if (self._proc):
            return (
                self._proc.exitcode and 
                self._proc.exitcode == self.STATE_FIN
            )
        else: 
            return True
    
class MPConnPool:
    def __init__(self, s, *, maxworkers=4) -> None:
        self._workers = [] # type: List[MPConn]        
        self._wnext = None # type: Union[MPConn, None]
        self.server_main = s # type: ipc.socket

        self._workers = [MPConn()] * maxworkers

    def recycle(self):
        for w in self._workers:                        
            if (w.statefin):
                if (w._conn and False): 
                    slg.debug(f'Closing {w._conn.getpeername() }')
                    w._conn.shutdown(ipc.SHUT_RDWR)
                    w._conn.close()
                c, a = self.server_main.accept()
                slg.debug(f'New client [{w._conn}]')
                w._conn = c
                w._addr = a
                self._wnext = w
                break
        else:
            self._wnext = None

        return self._wnext


class MPServerBase(metaclass=ABCMeta):
    def __init__(self, baddr, bport) -> None:
        self._hname = baddr
        self._hport = bport
        self._pool = None # type Union[MPConnPool, None]

    def start(self, maxworkers=4):
        with (
            ipc.socket(ipc.AF_INET, ipc.SOCK_STREAM) as s,
        ):
            # s.settimeout(40) # --- NOTE ENDLESS LOOP IF NO SENSIBLE TIMEOUT ---
            s.bind((self._hname, self._hport))
            s.listen()

            self._pool = MPConnPool(s, maxworkers=maxworkers)

            try:
                while True:
                    w = self._pool.recycle()

                    if (w):
                        w.spawn(self.handle_request)
            except OSError as exc:
                sys.stderr.write(str(exc) + "\n")

    @abstractmethod
    def handle_request( # NOTE multi-process handler
        self,
        conn # type: MPConn
    ):
        pass
