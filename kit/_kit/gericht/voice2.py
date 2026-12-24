import subprocess,json,sys,os,wave,numpy as np
M="/home/claude/.piper/de-thorsten-low.onnx"
# wer, Text, Tonhoehe, Tempo, Pause danach
L=[("J",0,1.40,1.08,.1),("J",1.79,4.01,1.12,.35),("E",.22,.87,1,.75),("J",4.32,6.99,1.1,.2),("B",0,4.23,1.22,.25),("J",7.19,7.84,1,.15),("T",0,.87,1,.4),("J",8.26,9.09,1,.35),("E",1.47,2.37,1,1.15),("K",0,1.62,1.12,.25),("J",9.28,10.57,1.08,.55),("J",10.94,11.79,1,1.0)]
AB=[(0,1.67,23.65),(2.34,5.43,25.35),(5.95,8.97,28.35),(9.36,12.23,31.3),(12.74,14.13,34.15)]
L+=[("M",a,b,1.12,None) for a,b,_ in AB]+[("E",5.56,6.33,1,None)]; ST={12+k:v[2] for k,v in enumerate(AB)}; ST[17]=35.6
t=.08;T=[];ins=[];fc=[]
os.makedirs("v2",exist_ok=True)
for i,(w,x,p,s,g) in enumerate(L):
    t=ST.get(i,t); g=g or 0
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"el/{w}.mp3","-af",f"loudnorm=I=-16:TP=-2,aresample=48000,atrim={max(0,x-.04)}:{p+.09},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,areverse,afade=t=in:d=0.06,areverse,atempo={s}","-ac","1","-ar","48000",f"v2/{i}.wav"],check=True)
    w_=wave.open(f"v2/{i}.wav");n=w_.getnframes();a=np.frombuffer(w_.readframes(n),np.int16)/32768;d=n/48000
    k=1600; env=[float(np.sqrt(np.mean(a[j:j+k]**2))) for j in range(0,n,k)]; m=max(env)
    T.append(dict(w=w,x=x,a=round(t,3),b=round(t+d,3),env=[round(e/m,2) for e in env])); ins+=["-i",f"v2/{i}.wav"];fc.append(f"[{i}]adelay={int(t*1000)}:all=1[a{i}]");t+=d+g
D=36.9
subprocess.run(["ffmpeg","-v","error","-y",*ins,"-filter_complex",";".join(fc)+";"+"".join(f"[a{i}]" for i in range(len(L)))+f"amix=inputs={len(L)}:normalize=0,apad,atrim=0:{D}[o]","-map","[o]","voice2.wav"],check=True)
json.dump(dict(dur=D,lines=T),open("tl2.json","w"),ensure_ascii=False)
for i,l in enumerate(T):print(i,l["w"],l["a"],l["b"],l["x"])
print(D)
