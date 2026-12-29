"""Bildschirmfotos und Werte fuer das Reel „Liga durchspielen“: python3 _kit/fixtures/liga-prognose/bilder.py"""
import json,os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); K=os.path.dirname(os.path.dirname(H))
css=open(K+'/elo.css',encoding='utf-8').read()
ff=''.join('@font-face'+x.split('}')[0]+'}' for x in css.split('@font-face')[1:]).replace("url('assets/","url('../../assets/").replace('url("assets/','url("../../assets/').replace('url(assets/','url(../../assets/')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']); g=b.new_page(viewport={'width':356,'height':3000},device_scale_factor=3)
    g.goto('file://'+H+'/proto.html'); g.add_style_tag(url=None,content=ff) if False else None
    open(H+'/schrift.css','w').write(ff); g.add_style_tag(path=None,url='schrift.css'); g.wait_for_timeout(800)
    for i in('g36','g36H','g27','g27A','t0','t2'): g.locator('#'+i).screenshot(path=f'{K}/screens/prognose-{i}.png')
    w=g.evaluate('W'); json.dump(w,open(H+'/werte.json','w')); print(w, g.evaluate("document.fonts.check('700 16px \"Barlow Semi Condensed\"')")); b.close()
