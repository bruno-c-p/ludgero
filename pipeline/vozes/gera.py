# gera.py: todas as falas de game/js/falas.js em cada voz do elenco, em game/voz/<voz>/<nn>.mp3 (mono, 24 kHz)
import re, os, subprocess, soundfile as sf, sys
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI); import elenco; R=os.path.dirname(os.path.dirname(AQUI))
J=open(R+'/game/js/falas.js').read(); T=[]
for n in ['FALA','OI','MEDO','POLICIA']:
    for t in re.findall(r"'((?:[^'\\]|\\.)*)'", re.search(r"export const %s = \[(.*?)\];"%n,J,re.S).group(1)):
        if t not in T: T.append(t)
D=R+'/game/voz'; tot=0
for q in elenco.ELENCO:
    if q[0]=='e': continue
    os.makedirs(f'{D}/{q}',exist_ok=True)
    for i,t in enumerate(T):
        o=f'{D}/{q}/{i:02d}.mp3'
        if os.path.exists(o): continue
        x=elenco.fala(q,t); sf.write(elenco.V+'/_g.wav',x,24000); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',elenco.V+'/_g.wav','-ac','1','-b:a','40k',o],check=True); tot+=os.path.getsize(o)
    print(q,'ok',flush=True)
print(len(T),'falas',tot,'bytes')
