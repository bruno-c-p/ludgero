import os, subprocess, soundfile as sf, sys
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); import elenco; R=os.path.dirname(os.path.dirname(HERE))
import json
L=json.loads(subprocess.run(['node','--input-type=module','-e','import {listas} from "%s/game/js/falas.js"; console.log(JSON.stringify(listas()))'%R],check=True,capture_output=True,text=True).stdout)
D=R+'/game/voz'; total=0
for q in L['vozes']:
    T=L['ve'] if q[0]=='e' else L['ne'] if q.startswith('ne-') else L['todas']
    os.makedirs(f'{D}/{q}',exist_ok=True)
    for i,t in enumerate(T):
        o=f'{D}/{q}/{i:02d}.mp3'
        if os.path.exists(o): continue
        x=elenco.speak(q.replace('ne-',''),t); sf.write(elenco.V+'/_g.wav',x,24000); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',elenco.V+'/_g.wav','-ac','1','-b:a','40k',o],check=True); total+=os.path.getsize(o)
    print(q,len(T),'ok',flush=True)
print(total,'bytes')
