return go1('fuga')
---
T.run(1);const v=T.G.cars.find(v=>v.keep&&v.kind==='opala');const r=enter(v);T.run(.3);T.G.wanted=0;T.G.heat=0;T.run(.2);const q=bot(150,null,18);return [r,q,T.miss.done.has('fuga'),v.x,v.z,T.G.goal]
---
T.G.wanted=0;T.G.heat=0;const P=T.P;if(P.car)P.exit(1);const w=T.WW.nearestRoad(200,-190),q=T.WW.along(w.r,w.t);P.x=q[0];P.z=q[1];P.y=T.WW.H(P.x,P.z)+.1;T.run(2);T.sky.hour=20.6;T.G.heat=45;T.G.wanted=2;const o=[];for(let i=0;i<12;i++){T.run(3);o.push(T.G.wanted,T.life.cops.length,T.G.peds.filter(p=>p.cop).length,T.G.bust.toFixed(1),P.hp|0,P.dead?1:0);if(P.dead)break}T.shot();return o.join(' ')+document.getElementById('bigt').textContent
