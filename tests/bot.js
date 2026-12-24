// robô de teste: dirige pelo teclado seguindo a rota do GPS
const {G,I,keys,P,ui}=T; const clr=()=>{for(const k in keys)keys[k]=0};
window.enter=(v)=>{P.x=v.x+2;P.z=v.z+1;P.y=v.y+.5;P.startEnter(v);T.run(1.2);return P.car===v};
window.wr=a=>{while(a>Math.PI)a-=6.283185;while(a<-Math.PI)a+=6.283185;return a};
window.bot=(max,pts,vm=20,stop)=>{let t=0,stk=0,rev=0,pi=0,log=[];while(t<max){const v=P.car;if(!v)return ['nocar',t,0];let q=pts||ui.gps||(G.goal?[G.goal]:null);if(!pts&&(ui.gt<.1||ui.gt>1.2))ui.route();if(!q||!q.length){clr();T.run(.1);t+=.1;ui.gt-=.1;ui.route();continue}
 if(!pts){let b=1e9;pi=0;q.forEach((p,i)=>{const d=Math.hypot(p[0]-v.x,p[1]-v.z);if(d<b){b=d;pi=i}})}else while(pi<q.length-1&&Math.hypot(q[pi][0]-v.x,q[pi][1]-v.z)<9)pi++;
 const L=Math.min(q.length-1,pi+1+Math.round(Math.abs(v.vf)*.09)),p=q[L],F=q[Math.min(q.length-1,L+5)];let a=wr(Math.atan2(p[0]-v.x,p[1]-v.z)-v.yaw);const a2=Math.abs(wr(Math.atan2(F[0]-p[0],F[1]-p[1])-v.yaw));const e=G.goal?Math.hypot(G.goal[0]-v.x,G.goal[1]-v.z):99;let sp=vm*(1-Math.min(.75,Math.abs(a)*.9+a2*.35));if(!pts||stop){sp=Math.min(sp,Math.max(e<4?0:3,e*.4));if(e<22)a=wr(Math.atan2(G.goal[0]-v.x,G.goal[1]-v.z)-v.yaw)}
 clr();if(rev>0){rev-=.1;keys.KeyS=1;keys[a>0?'KeyD':'KeyA']=1}else{if(a>.05)keys.KeyA=1;if(a<-.05)keys.KeyD=1;if(v.vf<sp-.5)keys.KeyW=1;else if(v.vf>sp+2)keys.KeyS=1;if(Math.abs(v.vf)<.5&&sp>2){stk+=.1;if(stk>1.2){rev=1.4;stk=0;log.push([v.x|0,v.z|0])}}else stk=0}
 T.run(.1);t+=.1;ui.gt-=.1}clr();return ['t',t.toFixed(1),'dmg',P.car&&P.car.dmg.toFixed(2),'big',document.getElementById('bigt').textContent,document.getElementById('bigs').textContent,'wanted',G.wanted,'stuck',JSON.stringify(log)].join(' ')};

// foto livre: câmera em (x,z) a h metros do chão, olhando para (tx,tz) a th metros; f = abertura
window.vw=(x,z,h,tx,tz,th,f=60)=>{const c=T.cam,H=T.WW.H;T.shot();c.position.set(x,H(x,z)+h,z);c.lookAt(tx,H(tx,tz)+th,tz);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld();{const M=new c.matrixWorld.constructor().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),F=new T.THREE.Frustum();F.setFromProjectionMatrix(M,c.coordinateSystem,c.reversedDepth);T.WW.W.upTerrain(c.position,F)}T.veIgreja(c.position);T.sky.pre(c,T.G.rw,T.G.rh);for(let i=T.post.taa?T.junta??1:1;i>0;i--)T.post.render(T.G.sc,c,T.U.uSun.value,T.U.uNight.value)};
