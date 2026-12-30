# Kokoro-82M (Apache-2.0, voices pf_dora, pm_alex, pm_santa and the Spanish ones) and Piper pt_BR faber, cadu and jeff (CC0 data).
import numpy as np, soundfile as sf, subprocess, os, sys
from kokoro_onnx import Kokoro
V=os.environ.get('VOZ','/tmp/voz'); HERE=os.path.dirname(os.path.abspath(__file__))
K=Kokoro(V+'/ko/kokoro-v1.0.onnx',V+'/ko/voices-v1.0.bin'); S=K.get_voice_style
mix=lambda *p: sum(S(n)*w for n,w in p).astype(np.float32)
CAST={
 'm1':('adult woman','k',S('pf_dora'),1.0,0), 'm2':('woman, brighter tone','k',mix(('pf_dora',.65),('ef_dora',.35)),1.02,0),
 'm3':('woman, fuller tone','k',mix(('pf_dora',.65),('if_sara',.35)),.98,0), 'm4':('older woman','k',S('pf_dora'),.88,-2.2), 'm5':('young woman','k',mix(('pf_dora',.8),('ef_dora',.2)),1.08,1.4),
 'h1':('adult man','k',S('pm_alex'),1.0,0), 'h2':('man with a deep voice','k',S('pm_santa'),.97,0), 'h3':('man, in between','k',mix(('pm_alex',.5),('pm_santa',.5)),1.03,0),
 'h4':('man (Piper faber)','p','pt_BR-faber-medium',1.0,0), 'h5':('man (Piper cadu)','p','pt_BR-cadu-medium',1.0,0), 'h6':('man (Piper jeff)','p','pt_BR-jeff-medium',1.0,0),
 'h7':('older man','k',S('pm_santa'),.86,-2), 'h8':('young man','k',S('pm_alex'),1.08,1.6),
 'e1':('woman, Spanish','k:es',S('ef_dora'),1.0,0), 'e2':('man, Spanish','k:es',S('em_alex'),1.0,0), 'e3':('deep-voiced man, Spanish','k:es',S('em_santa'),.97,0),
}
def shift_pitch(x,sr,st):
    if not st: return x
    sf.write(V+'/_a.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',V+'/_a.wav','-af',f'rubberband=pitch={2**(st/12):.5f}',V+'/_b.wav'],check=True); y,_=sf.read(V+'/_b.wav',dtype='float32'); return y
def speak(who,txt):
    d,m,v,rate,st=CAST[who]
    if m=='p': subprocess.run([sys.executable,HERE+'/piper1.py',v,txt],check=True,capture_output=True); x,sr=sf.read(V+'/_p.wav',dtype='float32')
    else: x,sr=K.create(txt,voice=v,speed=rate,lang='es' if m=='k:es' else 'pt-br')
    x=shift_pitch(np.asarray(x,dtype=np.float32),sr,st)
    if sr!=24000: sf.write(V+'/_a.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',V+'/_a.wav','-ar','24000',V+'/_b.wav'],check=True); x,_=sf.read(V+'/_b.wav',dtype='float32')
    e=np.abs(x)>.01; i=np.argmax(e); j=len(x)-np.argmax(e[::-1]); x=x[max(0,i-480):min(len(x),j+1900)]; r=np.sqrt((x**2).mean())+1e-9; x=x*(.07/r); return np.clip(x,-.98,.98)
