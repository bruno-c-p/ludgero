// Câmera de dentro: Fusca, Gol, 307, Sandero, Focus, Onix e C3, de dia, virando, na chuva e à noite, e o jogo de volta ao normal na saída.  tests/foto.sh tests/cenarios/dentro.js saida.jpg
T.G.wt=1e9;T.sky.hour=15.5;T.P.god=1;const v=T.G.cars.find(v=>v.fix==='fusca');v.keep=1;enter(v);T.setCam(3);T.run(1.5);T.keys.KeyW=1;T.run(1);T.keys.KeyA=1;T.run(.4);T.shot();T.shot();const c=T.cab,e=[];if(T.G.dentro!==1)e.push('não entrou');if(!T.P.h.g.visible)e.push('sem corpo');if(c.esp.length!==2)e.push('espelhos '+c.esp.length);if(!c.V)e.push('sem vivo');if(document.getElementById('spd').style.display!=='none')e.push('velocímetro da tela ligado');return e.length?'FALHOU '+e:'fusca ok'
---
T.keys.KeyW=T.keys.KeyA=0;const f=T.P.car;T.P.exit(1);T.run(.2);const e=[];if(T.G.dentro)e.push('ficou dentro');if(T.P.h.mesh.material.userData.u.uBa.value.w)e.push('sem cabeça fora do carro');if(document.body.classList.contains('dentro'))e.push('tela');const g=new T.Veh('gol',f.x,f.z,f.yaw);f.remove();g.keep=1;enter(g);T.sky.hour=11;T.sky.rain=T.sky.rainT=1;T.U.uWet.value=1;T.shot();T.run(1.3);T.shot();T.shot();if(T.G.dentro!==1)e.push('não entrou no Gol');if(!(g.limpa>0))e.push('limpador parado');return e.length?'FALHOU '+e:'gol ok'
---
T.sky.rain=T.sky.rainT=0;T.U.uWet.value=0;T.sky.hour=21;T.sky.lastE=1e9;T.shot();T.run(1);T.shot();T.shot();return T.cab.brilho[0].emissiveIntensity>.5?'noite ok':'FALHOU painel apagado'
---
const o=[];for(let i=0;i<5;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC',key:'c'}));T.run(.1);o.push(T.G.dentro|0)}return o.join('')==='00010'?'tecla C ok':'FALHOU tecla '+o
---
// o interior de cada carro vem da rede: espera chegar antes de entrar
return import('/js/frota/index.js').then(F=>Promise.all(['p307','sandero','focus','onix'].map(k=>F.pedePerto(k,1)))).then(()=>new Promise(r=>setTimeout(()=>r('interiores prontos'),500)))
---
T.P.exit(1);T.run(.2);T.sky.hour=15.5;const f=T.P,p=new T.Veh('p307',f.x+3,f.z,0);p.keep=1;enter(p);T.setCam(3);T.run(1);T.shot();T.shot();const e=[];if(T.G.dentro!==1)e.push('não entrou no 307');if(T.cab.esp.length!==3)e.push('espelhos '+T.cab.esp.length);if(T.cab.pont.length!==4)e.push('ponteiros '+T.cab.pont.length);return e.length?'FALHOU '+e:'307 ok'
---
T.P.exit(1);T.run(.2);const f=T.P,p=new T.Veh('sandero',f.x+3,f.z,0);p.keep=1;enter(p);T.setCam(3);T.run(1);T.shot();T.shot();const e=[];if(T.G.dentro!==1)e.push('não entrou no Sandero');if(T.cab.esp.length!==3)e.push('espelhos '+T.cab.esp.length);if(T.cab.pont.length!==2)e.push('ponteiros '+T.cab.pont.length);return e.length?'FALHOU '+e:'sandero ok'
---
T.P.exit(1);T.run(.2);const f=T.P,p=new T.Veh('focus',f.x+3,f.z,0);p.keep=1;enter(p);T.setCam(3);T.run(1);T.shot();T.shot();const e=[];if(T.G.dentro!==1)e.push('não entrou no Focus');if(T.cab.esp.length!==3)e.push('espelhos '+T.cab.esp.length);if(T.cab.pont.length!==4)e.push('ponteiros '+T.cab.pont.length);return e.length?'FALHOU '+e:'focus ok'
---
T.P.exit(1);T.run(.2);const f=T.P,p=new T.Veh('onix',f.x+3,f.z,0);p.keep=1;enter(p);T.setCam(3);T.run(1);T.shot();T.shot();const e=[];if(T.G.dentro!==1)e.push('não entrou no Onix');if(T.cab.esp.length!==3)e.push('espelhos '+T.cab.esp.length);if(T.cab.pont.length!==2)e.push('ponteiros '+T.cab.pont.length);return e.length?'FALHOU '+e:'onix ok'
---
// pede na hora: um interior parado pode sair da memória enquanto os outros rodam
return import('/js/frota/index.js').then(F=>F.pedePerto('c3',1)).then(()=>new Promise(r=>setTimeout(()=>r('interior pronto'),500)))
---
T.P.exit(1);T.run(.2);const f=T.P,p=new T.Veh('c3',f.x+3,f.z,0);p.keep=1;enter(p);T.setCam(3);T.run(1);T.shot();T.shot();const e=[];if(T.G.dentro!==1)e.push('não entrou no C3');if(T.G.painel!==1)e.push('visor não conta como painel');if(T.cab.esp.length!==3)e.push('espelhos '+T.cab.esp.length);if(T.cab.pont.length!==1)e.push('ponteiros '+T.cab.pont.length);if(!T.cab.lcd)e.push('sem visor');return e.length?'FALHOU '+e:'c3 ok'
