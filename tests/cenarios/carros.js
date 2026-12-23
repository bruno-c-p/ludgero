// Compara o jeito de dirigir de cada carro do catálogo, na pista plana de fisica.js: arrancada, freada, curva, deitada, mergulho, balanço, freio de mão, morro, terra e lombada.
// window.NOVOS = { nome: ficha } antes deste arquivo mede também fichas que ainda não estão no jogo.
//PISTA
---
const FR=T.FROTA,L=[...Object.keys(FR).filter(k=>1),'moto'  ,...Object.keys(window.NOVOS||{})],J0=T.jeito({});
window.carro=(k,...a)=>{if(FR[k]||k==='moto')return poe(k,...a);const S=NOVOS[k],v=poe('gol',...a);v.S=S;v.J=T.jeito(S);v.mass=S.m;v.hx=S.hx||S.w;v.hz=S.L/2;v.k2=0;v.settle();return v};
const deriva=v=>Math.abs(Math.atan2(v.vl,Math.max(1,v.vf)))*57.3;
// morros a 200 m para o lado: 15% de asfalto e 32% de barro; lombada de 10 cm em toda a largura, na frente
const morro=(k,p,sf)=>{alt(CX+100,CX+300,CZ-400,CZ+400,(x,z)=>60+Math.max(0,Math.min(200,z-CZ+100))*p);piso(CX+100,CX+300,CZ-400,CZ+400,sf);const v=carro(k,200,-90,0,3);tecla('KeyW');anda(()=>0,5);const s=Math.round(v.vf*3.6);alt(CX+100,CX+300,CZ-400,CZ+400,()=>60);piso(CX+100,CX+300,CZ-400,CZ+400,1);return s};
return L.map(k=>{const o={k};
{const v=carro(k,0,-650);tecla('KeyW');let a=0,m=[],u=0;anda(t=>{const s=v.speed*3.6;if(!o.t40&&s>=40)o.t40=r1(t);if(!o.t60&&s>=60)o.t60=r1(t);if(!o.t100&&s>=100)o.t100=r1(t);a=Math.max(a,s);if((v.mar||0)>u){u=v.mar;m.push(Math.round(s))}return v.z>CZ+640},45);o.vmax=Math.round(a);o.trocas=m.join('/')}
{const v=carro(k,0,-300,0,80/3.6);const z=v.z;tecla('KeyS');let p=0;anda(()=>{p=Math.max(p,-v.bp);return v.speed<.4},9);o.freia80=r1(v.z-z);o.mergulha=r1(p*57.3);let n=0,s=Math.sign(v.bp),t=0;anda(q=>{if(Math.abs(v.bp)>.012){t=q;if(Math.sign(v.bp)!==s){s=-s;n++}}},4);o.balanca=r1(t)+'s'}
{const v=carro(k,0,-200,0,60/3.6);let yr=0,sp=0,n=0,r=0,d=0;anda(t=>{tecla('KeyA',...(v.speed<60/3.6?['KeyW']:[]));if(t>2){yr+=v.yr;sp+=v.speed;n++;r=Math.max(r,Math.abs(v.br));d=Math.max(d,deriva(v))}},5);o.raio60=r1(sp/Math.abs(yr));o.deita=r1(r*57.3);o.sai60=r1(d)}
{const v=carro(k,0,-200,0,50/3.6);let d=0;anda(t=>{tecla('KeyA','KeyW');if(t>1)d=Math.max(d,deriva(v))},4);o.acelerandoNaCurva=r1(d)}
{const v=carro(k,0,-200,0,60/3.6);let d=0;tecla('KeyA','Space');anda(()=>{d=Math.max(d,deriva(v))},.8);tecla('KeyW','KeyA');anda(()=>{d=Math.max(d,deriva(v))},1);o.mao60=r1(d)}
{piso(CX-700,CX+700,CZ-700,CZ+700,0);const v=carro(k,0,-300);tecla('KeyW');anda(()=>0,6);o.pasto6s=Math.round(v.speed*3.6);piso(CX-700,CX+700,CZ-700,CZ+700,1)}
{o.morro15=morro(k,.15,1);o.barro32=morro(k,.32,3)}
{piso(CX-700,CX+700,CZ-700,CZ+700,3);let v=carro(k,0,-200,0,50/3.6),yr=0,sp=0,n=0;anda(t=>{tecla('KeyA',...(v.speed<50/3.6?['KeyW']:[]));if(t>2){yr+=Math.abs(v.yr);sp+=v.speed;n++}},5);o.raioTerra50=r1(sp/yr);v=carro(k,0,-300,0,60/3.6);const z=v.z;tecla('KeyS');anda(()=>v.speed<.4,9);o.freiaTerra60=r1(v.z-z);piso(CX-700,CX+700,CZ-700,CZ+700,1)}
{piso(CX-60,CX+60,CZ,CZ+1,4);const v=carro(k,0,-12,0,50/3.6);let b=0,c=0;tecla();const e0=v.speed;anda(()=>{b=Math.max(b,v.bh);c=Math.min(c,v.bh);return v.z>CZ+9},4);o.lombada=r1((e0-v.speed)*3.6)+'km/h '+Math.round((b-c)*1000)+'mm';piso(CX-60,CX+60,CZ,CZ+1,1)}
{piso(CX-700,CX+700,CZ-700,CZ+700,3);const v=carro(k,0,-300,0,50/3.6);let q=0,n=0;anda(t=>{tecla(...(v.speed<50/3.6?['KeyW']:[]));if(t>1){q+=v.brv**2+v.bpv**2+v.bhv**2;n++}},8);o.sacode=Math.round(Math.sqrt(q/n)*1000);piso(CX-700,CX+700,CZ-700,CZ+700,1)}
{const v=carro(k,0,-500,0,60/3.6);tecla('KeyW');v.pe=1;o.retoma60a100=r1(anda(()=>v.speed>=100/3.6,30))}
{const v=carro(k,0,-300,0,40/3.6);tecla('KeyA');anda(()=>0,.2);o.agil=r1(v.yr*57.3)}
{const v=carro(k,0,-500,0,115/3.6);let d=0;tecla('KeyA');anda(()=>{d=Math.max(d,deriva(v))},.8);tecla('KeyD');anda(()=>{d=Math.max(d,deriva(v))},1);o.desvio115=r1(d)}
return JSON.stringify(o)}).join('\n')
