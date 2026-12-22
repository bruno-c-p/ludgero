# data/*.bin (gzip) -> data/*.json: o mesmo conteúdo em base64, porque nem toda hospedagem serve .bin
import base64,sys
from pathlib import Path
D=Path(__file__).resolve().parent.parent/'game/data'
for f in sorted(D.glob('*.bin')):
  f.with_suffix('.json').write_text('"'+base64.b64encode(f.read_bytes()).decode()+'"'); f.unlink(); print(f.stem)
