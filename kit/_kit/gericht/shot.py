import sys,base64,time,subprocess
from playwright.sync_api import sync_playwright
import http.server,threading,functools
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def srv(p):
    h=http.server.ThreadingHTTPServer(("127.0.0.1",p),functools.partial(Q,directory="/home/claude/gericht"));threading.Thread(target=h.serve_forever,daemon=True).start()
def page(pw,port):
    b=pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);g=b.new_page(viewport=dict(width=1080,height=1920));g.on("console",lambda m:print("C",m.text[:300]) if m.type=="error" else None);g.on("pageerror",lambda e:print("E",e))
    g.goto(f"http://127.0.0.1:{port}/index.html?rund=1");g.wait_for_function("window.ready",timeout=60000);return g
def jpg(g,t,q=.92):return base64.b64decode(g.evaluate("([t,q])=>{draw(t);return document.getElementById('o').toDataURL('image/jpeg',q)}",[t,q]).split(",")[1])
if __name__=="__main__":
    port=8100+int(time.time())%700;srv(port)
    with sync_playwright() as pw:
        g=page(pw,port)
        if sys.argv[1]=="s":
            import os,glob
            [os.remove(f) for f in glob.glob("p_*.jpg")]
            for i,t in enumerate(sys.argv[2:]):
                a=time.time();open(f"p_{i:02d}.jpg","wb").write(jpg(g,float(t)))
            print("s/Bild",time.time()-a);subprocess.run("montage p_*.jpg -resize 400x -tile 6x -geometry +6+6 sheet.jpg",shell=True)
        else:
            a,b,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
            f=subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-c:v","mjpeg","-framerate","30","-i","-","-c:v","libx264","-crf","18","-preset","veryfast","-pix_fmt","yuv420p","-r","30","tmp_"+out],stdin=subprocess.PIPE)
            for n in range(a,b):f.stdin.write(jpg(g,n/30))
            f.stdin.close();f.wait()==0 and os.rename("tmp_"+out,out) if (os:=__import__("os")) else 0
