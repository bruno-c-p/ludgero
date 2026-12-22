// HUD: a pé com arma e amigos, carro procurado de noite, moto e bicicleta. tests/foto.sh tests/cenarios/hud.js saida.jpg
T.G.wt=1e9;T.P.god=1;T.sky.hour=15;const R=T.rede,P=T.P,C=['#ffffff','#ff5c8f','#4fd18b','#5cb8ff'],N=['Bruno','Duda','Nico','Hilda'];document.getElementById('gente').replaceChildren(...N.map((n,i)=>{const s=document.createElement('span');s.style.setProperty('--c',C[i]);s.textContent=n[0];return s}));R.aviso('Duda entrou');R.aviso('Nico pegou carona com a Hilda');document.getElementById('social').classList.add('on');T.G.amigos=N.slice(1).map((n,i)=>({x:P.x+20+i*30,z:P.z-25+i*40,c:C[i+1],l:n[0],n,s:8,edge:1}));T.P.hp=62;T.P.wpn=1;T.run(2);T.shot();return R?'rede':'sem rede'
---
T.P.wpn=0;T.sky.hour=16.5;const v=T.G.cars.find(v=>v.fix==='fusca');enter(v);T.G.goal=[500,-300];T.ui.route();bot(15.5,T.ui.gps,14);T.sky.hour=21.2;T.run(.3);T.G.heat=70;T.G.wanted=3;T.G.busted=()=>{};T.keys.KeyW=1;T.run(.4);T.shot();T.keys.KeyW=0;return [v.mar,v.rpm]
---
T.G.wanted=0;T.G.heat=0;T.G.goal=null;T.ui.gps=null;T.P.exit(1);T.sky.hour=10;const v=new T.Veh('moto',T.P.x+3,T.P.z,.5);enter(v);T.keys.KeyW=1;T.run(2.5);T.shot();T.keys.KeyW=0;return [v.mar,v.rpm,v.vf]
---
T.P.exit(1);T.run(1);const v=new T.Veh('bici',T.P.x+3,T.P.z,.5);enter(v);T.keys.KeyW=1;T.run(2.5);T.shot();T.keys.KeyW=0;return [v.bici,v.rpm,v.vf]
