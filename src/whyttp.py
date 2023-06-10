import sys
import logging as lg
import json
import time
sys.path += ['monopol']
import src.monopol as monos

lg.basicConfig(
    level=lg.DEBUG,
    format='[%(asctime)s](%(processName)s) %(message)s'
)
slg = lg.getLogger(__name__)
slgf = lg.FileHandler("debug.log", "w")
slgf.setFormatter(lg.Formatter(
    fmt='[%(asctime)s](%(processName)s.%(funcName)s) %(message)s'
))
slg.addHandler(slgf)

class WhyttpQ:
    def __init__(
        self, 
        req_bytes # type: bytes
    ) -> None:
        self.request = ""
        self.headers = {}
        self.body = {}

        sections = req_bytes.split(b'\r\n\r\n')
        header_lines = sections[0].split(b'\r\n')

        self.request = header_lines[0].decode()
        self.headers = dict(
            [
                (
                    h.split(b":", maxsplit=1)[0].decode(), h.split(b":", maxsplit=1)[1].decode().strip()
                ) for h in header_lines[1:]
            ]
        )
        self.body = sections[1].decode()

    def __str__(self):
        return str(self.request) + "\n" + str(self.headers) + "\n" + str(self.body)

class WhyttpS:
    def __init__(self, *, status=None, headers=None, body=None) -> None:
        self.status = status
        self.headers = headers or {}
        self.body = body

    def __str__(self):
        return  (
            str(self.status) + '\r\n' + 
            '\r\n'.join([f'{k}: {self.headers[k]}' for k in self.headers]) + '\r\n' + 
            '\r\n' +
            str(self.body)
        )


    

class WhyttpServerBase(monos.MPServerBase):
    def __init__(self, baddr, bport) -> None:
        super().__init__(baddr, bport)

    def handle_request(
        self, 
        conn: monos.MPConn
    ):
        if (conn._conn):
            req = WhyttpQ(conn._conn.recv(1024))
            # slg.debug(str(req) + "\n")            
            res = self.handle_get(req)            
            conn._conn.send(str(res).encode())
            time.sleep(0.5) # NOTE --- TIME_WAIT IF NO SENSIBLE SLEEP ---

            exit(monos.MPConn.STATE_FIN)

    def handle_get(
        self,
        request
    ):
        pass
