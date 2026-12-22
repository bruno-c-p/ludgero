# uma fala com uma voz do Piper, em processo separado (o Piper e o Kokoro não convivem no mesmo processo)
import sys, os, wave, warnings; V=os.environ.get('VOZ','/tmp/voz'); warnings.simplefilter('ignore')
from piper import PiperVoice
n=sys.argv[1]; v=PiperVoice.load(f'{V}/m/vits-piper-{n}/{n}.onnx')
with wave.open(V+'/_p.wav','wb') as w: v.synthesize_wav(sys.argv[2],w)
