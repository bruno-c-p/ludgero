#!/bin/bash
# tests/robo.sh [sementes] [opções] — robô de colisão em volta da Matriz: conta onde o corpo entra em algo, afunda, flutua, treme ou fica preso
# ex.: tests/robo.sh "1 2 3"        tests/robo.sh 1 "partidas:400,cx:14,cz:-3,raio:30"   (só a igreja)
A=$(cd "$(dirname "$0")" && pwd); export CHROME=${CHROME:-$(ls /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)}; T=$(mktemp -d)
{ cat "$A/robo.js"; echo "T.P.x=20;T.P.z=-40;T.run(1);return 'pronto'"; for s in ${1:-1 2 3}; do echo "---"; echo "const q=robo({semente:$s,${2:-}}),l=['semente $s'];for(const k in q)l.push(k+': '+JSON.stringify(q[k]));return l.join('\n')"; done; [ -n "$3" ] && { echo "---"; cat "$3"; }; } > "$T/c.js"
python3 "$A/play.py" "$T/f" "$T/c.js" 480 270 | grep -v '^0 '; rm -r "$T"
