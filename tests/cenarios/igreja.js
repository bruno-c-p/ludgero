T.resume();const L=T.LM.igreja,P=T.P;const f=d=>[L.x+Math.sin(L.ry)*d,L.z+Math.cos(L.ry)*d];const q=f(24);P.x=q[0];P.z=q[1];P.y=T.WW.H(...q)+.2;T.I.yaw=L.ry+Math.PI;T.I.pitch=.05;T.run(.4);T.shot();return [P.y,L.y]
---
T.keys.KeyW=1;T.run(9);T.keys.KeyW=0;T.shot();return [T.P.y,T.P.x-T.LM.igreja.x,T.P.z-T.LM.igreja.z]
