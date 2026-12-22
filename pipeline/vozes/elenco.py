# elenco.py: as vozes dos pedestres. Tudo roda na máquina, sem serviço externo.
# Kokoro-82M (Apache-2.0, vozes pf_dora, pm_alex, pm_santa e as de espanhol) e Piper pt_BR faber, cadu e jeff (dados CC0).
# Preparar: pip install kokoro-onnx piper-tts soundfile; ffmpeg com rubberband;
#   modelos do Kokoro em $VOZ/ko (kokoro-v1.0.onnx e voices-v1.0.bin, de github.com/thewh1teagle/kokoro-onnx/releases)
#   e os do Piper em $VOZ/m/vits-piper-pt_BR-<nome>-medium (de github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models).
# Rodar: VOZ=/tmp/voz python3 pipeline/vozes/gera.py  (gera game/voz/<voz>/<nn>.mp3 só das falas que faltam)
import numpy as np, soundfile as sf, subprocess, os, sys
from kokoro_onnx import Kokoro
V=os.environ.get('VOZ','/tmp/voz'); AQUI=os.path.dirname(os.path.abspath(__file__))
K=Kokoro(V+'/ko/kokoro-v1.0.onnx',V+'/ko/voices-v1.0.bin'); S=K.get_voice_style
mix=lambda *p: sum(S(n)*w for n,w in p).astype(np.float32)
# nome: (descrição, motor, voz, velocidade, semitons)
ELENCO={
 'm1':('mulher adulta','k',S('pf_dora'),1.0,0), 'm2':('mulher, timbre mais claro','k',mix(('pf_dora',.65),('ef_dora',.35)),1.02,0),
 'm3':('mulher, timbre mais cheio','k',mix(('pf_dora',.65),('if_sara',.35)),.98,0), 'm4':('senhora','k',S('pf_dora'),.88,-2.2), 'm5':('moça','k',mix(('pf_dora',.8),('ef_dora',.2)),1.08,1.4),
 'h1':('homem adulto','k',S('pm_alex'),1.0,0), 'h2':('homem de voz grave','k',S('pm_santa'),.97,0), 'h3':('homem, meio-termo','k',mix(('pm_alex',.5),('pm_santa',.5)),1.03,0),
 'h4':('homem (Piper faber)','p','pt_BR-faber-medium',1.0,0), 'h5':('homem (Piper cadu)','p','pt_BR-cadu-medium',1.0,0), 'h6':('homem (Piper jeff)','p','pt_BR-jeff-medium',1.0,0),
 'h7':('senhor','k',S('pm_santa'),.86,-2), 'h8':('rapaz','k',S('pm_alex'),1.08,1.6),
 'e1':('mulher, espanhol','k:es',S('ef_dora'),1.0,0), 'e2':('homem, espanhol','k:es',S('em_alex'),1.0,0), 'e3':('homem grave, espanhol','k:es',S('em_santa'),.97,0),
}
def tom(x,sr,st):
    if not st: return x
    sf.write(V+'/_a.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',V+'/_a.wav','-af',f'rubberband=pitch={2**(st/12):.5f}',V+'/_b.wav'],check=True); y,_=sf.read(V+'/_b.wav',dtype='float32'); return y
def fala(quem,txt):
    d,m,v,vel,st=ELENCO[quem]
    if m=='p': subprocess.run([sys.executable,AQUI+'/piper1.py',v,txt],check=True,capture_output=True); x,sr=sf.read(V+'/_p.wav',dtype='float32')
    else: x,sr=K.create(txt,voice=v,speed=vel,lang='es' if m=='k:es' else 'pt-br')
    x=tom(np.asarray(x,dtype=np.float32),sr,st)
    if sr!=24000: sf.write(V+'/_a.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',V+'/_a.wav','-ar','24000',V+'/_b.wav'],check=True); x,_=sf.read(V+'/_b.wav',dtype='float32')
    # apara silêncio e nivela pelo volume médio
    e=np.abs(x)>.01; i=np.argmax(e); j=len(x)-np.argmax(e[::-1]); x=x[max(0,i-480):min(len(x),j+1900)]; r=np.sqrt((x**2).mean())+1e-9; x=x*(.07/r); return np.clip(x,-.98,.98)
