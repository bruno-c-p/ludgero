T.sky.hour=20.7;T.run(1);const v=T.G.cars.find(v=>v.fix==='fusca');enter(v);T.G.goal=[500,-300];T.ui.route();T.miss.cur={it:{next:()=>({})}, c:{}};bot(14,T.ui.gps,15);T.miss.cur=null;T.G.goal=null;T.shot();return 1
---
T.sky.hour=15;T.sky.rainT=1;T.run(12);T.sky.rain=1;T.keys.KeyW=1;T.run(1.5);T.keys.KeyW=0;T.shot();return 1
---
T.sky.rainT=0;T.sky.rain=0;T.U.uWet.value=0;const P=T.P;P.exit(1);const w=T.WW.nearestRoad(120,-190),q=T.WW.along(w.r,w.t);P.x=q[0];P.z=q[1];P.y=T.WW.H(P.x,P.z)+.1;T.run(3);T.G.heat=70;T.G.wanted=3;P.god=1;T.G.busted=()=>{};for(let i=0;i<14;i++){T.run(2);const c=T.G.peds.find(p=>p.cop);if(c&&c.D<18){T.I.yaw=Math.atan2(c.x-P.x,c.z-P.z);T.I.pitch=-.05;P.wpn=1;T.I.aim=1;T.run(.5);T.I.lmb=1;T.run(.1);T.I.lmb=0;break}}T.shot();return [T.G.peds.filter(p=>p.cop).length,T.life.cops.length]
---
const P=T.P;T.I.aim=0;P.wpn=0;T.G.wanted=0;T.G.heat=0;const c=T.LM.coberta;P.x=c.x+6;P.z=c.z-9;P.y=T.WW.H(P.x,P.z)+.3;T.I.yaw=Math.atan2(c.x-P.x,c.z-P.z);T.run(3);T.shot();return 1
