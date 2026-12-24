# Baut b (ELO irrt sich), c (Easter Eggs), d (Mythos) aus A. Hook-Laenge verschiebt alles danach.
import json,copy
S='_kit/specs/2026-11-27-favorit'
A=json.load(open(S+'.json')); C='custom/mithalten.js'
def cust(n,**k): return dict(type='custom',script=C,name=n,**k)
def mk(x,hook,sfx,ov=None,st=None):
    r=copy.deepcopy(A['reel']); h0=r['scenes'][0]['dur']; d=round(hook['dur']-h0,3)
    r['scenes'][0]=hook; r['sprechtext']=[]
    r['sfx']=sfx+[[e[0],round(e[1]+d,3)]+([round(e[2]+d,3)] if e[0]=='ticks' else e[2:]) for e in r['sfx'] if e[1]>h0-0.2]
    r['stimme']=(st or A['reel']['stimme'][:1])+[p[:2]+[round(p[2]+d,3)]+p[3:] for p in A['reel']['stimme'][1:]]
    if x=='b': r['musik']={'grid':2.2667,'abschnitte':[[0,'intro'],[2.2667,'groove'],[30.4333,'outro']]}
    if ov: ov(r)
    json.dump({'reel':r},open(f'{S}-{x}.json','w'),ensure_ascii=False,indent=1)
if __name__=='__main__':
    P=json.load(open('/home/claude/var.json'))
    mk('b',cust('handheben',small='Wir geben’s zu:',head='ELO irrt *sich.*',upAt=.5,dur=P['b']),[["hook",0,.15],["pop",.62]],st=[[39.12,41.38,.05]])
    def eggs(r):
        r['scenes'][2]['baelle']=P['bl']; r['scenes'][3]['zwinker']=P['zw']
        t2=sum(s['dur'] for s in r['scenes'][:2]); t3=t2+r['scenes'][2]['dur']
        r['sfx']+= [["tap",round(t2+b[1]+.45,2),k] for k,b in enumerate(P['bl'])]+[["pop",round(t3+P['zw']+.1,2)]]; r['sfx'].sort(key=lambda e:e[1])
    mk('c',copy.deepcopy(A['reel']['scenes'][0]),[e for e in A['reel']['sfx'] if e[1]<A['reel']['scenes'][0]['dur']-.2],eggs)
    mk('d',cust('mythos',claim='Ein gutes Rating liegt *immer* richtig.',stamp='Mythos',at=P['mat'],line='ELO tippt jedes *vierte* Spiel falsch.',lineAt=P['ml'],dur=P['d']),[["hook",0,.15],["tap_soft",round(P['ml']+.05,2),3]],st=[[41.92,42.50,.05,1.1],[42.77,45.03,.75,1.12],[45.50,47.93,2.95,1.12]])
