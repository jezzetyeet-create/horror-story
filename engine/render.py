import sys, base64, threading, subprocess, os, http.server, functools, socketserver, json
from playwright.sync_api import sync_playwright

# usage: PAGE=story.html PRE=prefix python3 render.py stills t1 t2 ...  |  ... shots i j ...
# Serves the current folder; the page must define window.renderAt(t), STARTS, DURS and set window.ready.
mode = sys.argv[1]; args = sys.argv[2:]
ROOT = os.path.dirname(os.path.abspath(__file__))
Hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT); Hd.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), Hd); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
FPS = 30
with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path":"/usr/bin/google-chrome"} if os.path.exists("/usr/bin/google-chrome") else {}),
        args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.on("pageerror", lambda e: print("pageerror:", e))
    pg.goto(f"http://127.0.0.1:{port}/{os.environ.get('PAGE','film.html')}")
    pg.wait_for_function("window.ready === true", timeout=60000)
    starts = pg.evaluate("window.STARTS"); durs = pg.evaluate("window.DURS")
    json.dump(durs, open("durs.json","w"))
    if mode == "stills":
        for t in args:
            d = pg.evaluate(f"window.renderAt({float(t)})")
            open(f"fs_{t}.jpg", "wb").write(base64.b64decode(d.split(",")[1]))
        print("stills done")
    else:
        os.makedirs("shots", exist_ok=True)
        for s in args:
            i = int(s); n = int(round(durs[i] * FPS)); tmp = f"shots/{os.environ.get('PRE','shot')}{i}.tmp.mp4"
            ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
                "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
            for k in range(n):
                d = pg.evaluate(f"window.renderAt({starts[i] + k / FPS})")
                ff.stdin.write(base64.b64decode(d.split(",")[1]))
            ff.stdin.close()
            if ff.wait() == 0:
                os.replace(tmp, f"shots/{os.environ.get('PRE','shot')}{i}.mp4"); print("shot", i, "done", flush=True)
    b.close()
srv.shutdown()
