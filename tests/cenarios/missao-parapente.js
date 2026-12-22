return go1('para')
---
T.run(2.6); T.run(3); T.shot(); return [T.P.y, !!T.P.gl, T.G.obj]
---
const P=T.P,G=T.G,K=T.keys;let t=0;while(t<330&&T.miss.cur){for(const k in K)K[k]=0;if(!G.goal){T.run(.1);t+=.1;continue}const q=T.miss.gates&&T.miss.gates[T.miss.gi];const a=wr(Math.atan2(G.goal[0]-P.x,G.goal[1]-P.z)-P.yaw);if(a>.06)K.KeyA=1;if(a<-.06)K.KeyD=1;if(q&&P.y>q[2]+3)K.KeyW=1;else if(q&&P.y<q[2]-3)K.Space=1;if(!q){const d=Math.hypot(G.goal[0]-P.x,G.goal[1]-P.z);if(P.y-T.WW.H(P.x,P.z)>d/6)K.KeyW=1}T.run(.1);t+=.1}for(const k in K)K[k]=0;return [t,T.miss.done.has('para'),document.getElementById('bigt').textContent,document.getElementById('bigs').textContent,T.P.pos]
