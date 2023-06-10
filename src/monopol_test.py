import json
import unittest
import monopol.src.whyttp as ws
class Test_Whyttps(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.req = b'HTTP/1.1 301 Moved Permanently\r\nLocation: http://www.google.com/\r\nContent-Type: text/html; charset=UTF-8\r\nDate: Sun, 25 Sep 2022 17:40:03 GMT\r\nExpires: Tue, 25 Oct 2022 17:40:03 GMT\r\nCache-Control: public, max-age=2592000\r\nServer: gws\r\nContent-Length: 219\r\nX-XSS-Protection: 0\r\nX-Frame-Options: SAMEORIGIN\r\n\r\n<HTML><HEAD><meta http-equiv="content-type" content="text/html;charset=utf-8"><TITLE>301 Moved</TITLE></HEAD><BODY><H1>301 Moved</H1>The document has moved<A HREF="http://www.google.com/">here</A>.</BODY></HTML>'
        cls.res = ws.WhyttpS(
            status="HTTP/1.1 200 OK", 
            headers={
                "Access-Control-Allow-Origin": "*"
            }, 
            body="<html></html>"
        )

        res_json = json.dumps({"msg": "hi"})

        cls.res2 = ws.WhyttpS(
            status='HTTP/1.1 200 OK',
            headers={
                "Content-Type": "application/json; charset=UTF-8",
                "Content-Length": f'{len(res_json)}',
                "Connection": "close",
                "Access-Control-Allow-Origin": "*",
            },
            body=res_json
        )

        
        super().setUpClass()

    def setUp(self):
        pass

    def test_whyttps_request_parse(self):
        req = self.req
        q = ws.WhyttpQ(req)

        print(q)

    def test_whyttps_response_make(self):
        res = self.res
        res2 = self.res2

        print(str(res).encode())
        print(str(res2).encode())

    def test_whyttps_codec(self):
        print(ws.WhyttpQ(str(self.res).encode()))
