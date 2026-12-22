return go1('racha')
---
T.run(1); const v=T.G.cars.find(v=>v.keep&&v.kind==='opala'&&!v.riv); const r=enter(v); T.run(2); T.shot(); return r
---
return import('./js/nav.js').then(n=>{T.run(1.4);window.NAV=n;const p=T.G.P.pos,l=T.miss.gates.at(-1);window.PT=n.route(p[0],p[2],l[0],l[1]);window.cut=()=>{const p=T.G.P.pos;let i=0,b=1e9;PT.forEach((q,j)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[2]);if(d<b){b=d;i=j}});PT=PT.slice(i)};const r=bot(9,PT,40);return PT.length+r+' riv '+T.G.cars.filter(v=>v.riv).map(v=>v.pi+':'+v.speed.toFixed(0))})
---
const o=[];for(let i=0;i<14&&T.miss.cur;i++){cut();const r=bot(7,PT,40);const n=T.miss.gates;o.push('EU resta '+PT.length+' v'+(T.P.car?T.P.car.speed|0:'-')+' | '+T.G.cars.filter(v=>v.riv).map(v=>v.pi+':'+(v.speed|0)+(v.fin?'F':'')).join(' ')+' '+T.G.cnt)}return o.join('\n')+document.getElementById('bigs').textContent
