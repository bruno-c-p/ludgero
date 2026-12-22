# gera.py: todas as falas de game/js/falas.js em cada voz do elenco, em game/voz/<voz>/<nn>.mp3 (mono, 24 kHz)
import os, subprocess, soundfile as sf, sys
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI); import elenco; R=os.path.dirname(os.path.dirname(AQUI))
import json
# as listas saem do próprio jogo, na ordem em que ele procura: 'e*' em espanhol, 'ne-*' nordestinos, o resto a cidade
L=json.loads(subprocess.run(['node','--input-type=module','-e','import {listas} from "%s/game/js/falas.js"; console.log(JSON.stringify(listas()))'%R],check=True,capture_output=True,text=True).stdout)
D=R+'/game/voz'; tot=0
for q in L['vozes']:
    T=L['ve'] if q[0]=='e' else L['ne'] if q.startswith('ne-') else L['todas']
    os.makedirs(f'{D}/{q}',exist_ok=True)
    for i,t in enumerate(T):
        o=f'{D}/{q}/{i:02d}.mp3'
        if os.path.exists(o): continue
        x=elenco.fala(q.replace('ne-',''),t); sf.write(elenco.V+'/_g.wav',x,24000); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',elenco.V+'/_g.wav','-ac','1','-b:a','40k',o],check=True); tot+=os.path.getsize(o)
    print(q,len(T),'ok',flush=True)
print(tot,'bytes')
