import json,sys,numpy as np,subprocess
sys.path.insert(0,'/home/claude/elo-socials/kit/_kit/sfx')
from fxlib import *
import musik as M
TL=json.load(open('tl2.json'));L=TL['lines'];D=TL['dur'];A=lambda i:L[i]['a'];Z=lambda i:L[i]['b']
m=Mix(D);rg=np.random.default_rng(4)
def bp(x,f,q):
    X=np.fft.rfft(x);fr=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*np.exp(-((fr-f)/(f/q))**2),len(x))
def gavel():
    t=t_(.35);return (np.sin(2*np.pi*190*t)*np.exp(-t*28)+.7*np.sin(2*np.pi*420*t)*np.exp(-t*45)+.6*rg.standard_normal(len(t))*np.exp(-t*160))*.9
def crowd(d,f0,gl,n=14):
    t=t_(d);y=np.zeros(len(t))
    for i in range(n):
        f=f0*rg.uniform(.75,1.7);p=2*np.pi*np.cumsum(f*(1+gl*t/d)*(1+.012*np.sin(2*np.pi*rg.uniform(4,6)*t+i)))/SR
        y+=sum(np.sin(k*p)/k for k in range(1,12))*np.clip((t-rg.uniform(0,.1))/.12,0,1)
    y=bp(y,480,2.2)+.6*bp(y,900,4);y*=np.clip((d-t)/(d*.5),0,1);return y/np.abs(y).max()
def cheer(d):
    t=t_(d);n=rg.standard_normal(len(t));y=bp(n,1400,1.3)*.5
    for _ in range(int(55*d)):
        a=int(rg.uniform(0,d-.05)*SR);k=t_(.03);y[a:a+len(k)]+=bp(rg.standard_normal(len(k)),1600,1.5)*np.exp(-k*120)*2.2
    y/=np.abs(y).max();return y*np.clip(t/.15,0,1)*np.clip((d-t)/(d*.6),0,1)
for g in (0.0,A(3)-.32,A(10)+.02,A(11)-.12): m.add(gavel(),max(g,0),1.0)
m.add(gavel(),A(3)-.14,.7)
m.add(crowd(.75,170,-.12),Z(2)+.02,.22); m.add(crowd(.95,190,.15),Z(8)+.12,.4)
for g in (A(4)+.8,A(6),A(8),A(9)): m.add(pop(),g,.6)
m.add(whoosh(.35),A(9)-.2,.2)
m.add(cheer(3.2),Z(11)-.05,.4); m.add(crowd(1.4,230,.1),Z(11),.3)
for k,n in enumerate((76,79,84,88)): m.add(ding(n,dec=4),Z(11)+.05+k*.09,.3)
m.add(whoosh(.5),23.4,.35)
S=23.4
for k in (1.85,4.9,7.8): m.add(pop(),S+k+.1,.45)
m.add(ding(79,dec=5),S+7.8+1.0,.28); m.add(whoosh(.35),33.9,.15)
m.add(ding(84,dec=5),A(17),.35)
# verschmitztes Gerichts-Pizzicato, danach Dur und schneller
b=.3;T=.1;i=0;moll=[45,52,57,52,43,50,55,50,41,48,53,48,40,47,52,56];dur=[48,55,60,64,53,57,60,65,55,59,62,67,48,55,60,64]
while T<D-.4:
    s=(moll if T<Z(11) else dur)[i%16]
    if not (Z(8)<T<A(9)): m.add(M._pluck(s+12,.3),T,.16); (i%4==0) and m.add(M._pluck(s,.35),T,.2)
    T+=b if T<Z(11) else .22;i+=1
m.write('fx2.wav')
subprocess.run(["ffmpeg","-v","error","-y","-i","fx2.wav","-i","voice2.wav","-filter_complex","[1]aformat=channel_layouts=stereo:sample_rates=48000,volume=1.15,asplit[a][b];[0]aformat=channel_layouts=stereo:sample_rates=48000[f];[f][a]sidechaincompress=threshold=0.05:ratio=4:attack=10:release=200[g];[g][b]amix=inputs=2:normalize=0,alimiter=limit=0.9,loudnorm=I=-15:TP=-1.2,aresample=48000[o]","-map","[o]","mix2.wav"],check=True)
