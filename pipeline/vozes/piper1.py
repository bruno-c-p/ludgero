# one line with a Piper voice, in a separate process (Piper and Kokoro cannot share a process)
import sys, os, wave, warnings; V=os.environ.get('VOZ','/tmp/voz'); warnings.simplefilter('ignore')
from piper import PiperVoice
n=sys.argv[1]; v=PiperVoice.load(f'{V}/m/vits-piper-{n}/{n}.onnx')
with wave.open(V+'/_p.wav','wb') as w: v.synthesize_wav(sys.argv[2],w)
