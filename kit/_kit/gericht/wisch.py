# Uebergang: Bild 702-719 (23.4-24.0 s). Schraege Kante laeuft von links nach rechts, Federball fliegt davor.
import subprocess,numpy as np,cv2
def rd(f,a,n):
    r=subprocess.run(["ffmpeg","-nostdin","-v","error","-i",f,"-vf",f"select=gte(n\\,{a})","-frames:v",str(n),"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,1920,1080,3)
N=18; A=rd("hof.mp4",42,N); B=rd("/tmp/g/x.mp4",0,N); assert len(A)==N and len(B)==N
ball=cv2.cvtColor(cv2.imread("ball.png",-1),cv2.COLOR_BGRA2RGBA)
f=subprocess.Popen("ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p wisch.mp4".split(),stdin=subprocess.PIPE)
xx=np.arange(1080,dtype=np.float32)[None];yy=np.arange(1920,dtype=np.float32)[:,None]
for i in range(N):
    p=(i+.5)/N; e=-620+2320*p**1.15          # Kante bei y=960; laeuft unten vor
    d=xx-(e-(yy-960)*.28)                     # d<0: neue Folie
    m=(d<0)[...,None]; o=np.where(m,B[i],A[i]).astype(np.uint8)
    band=(d>=0)&(d<34); o[band]=(190,40,80); band=(d>=34)&(d<52); o[band]=(0,0,55)
    cx,cy=e+90,960+260*(1-p)-130; M=cv2.getRotationMatrix2D((450,450),62+25*np.sin(p*6),.95); M[:,2]+=(cx-450,cy-450)
    w=cv2.warpAffine(ball,M,(1080,1920),flags=cv2.INTER_LINEAR); a=w[...,3:].astype(np.uint16)
    o=((w[...,:3]*a+o*(255-a))//255).astype(np.uint8); f.stdin.write(o.tobytes())
f.stdin.close();f.wait()
