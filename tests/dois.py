# Dois jogadores na mesma sala, com demora de internet, comparando onde cada carro está nas duas telas no mesmo instante.
# Uso: python3 tests/dois.py [demora de ida em ms]. Precisa de `npm install` em servidor/ e do Chrome (CHROME=…)
import os,sys,json,time,signal,socket,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
signal.signal(signal.SIGTERM,lambda *a:sys.exit(1))
RAIZ=Path(__file__).resolve().parent.parent; IDA=int(sys.argv[1]) if len(sys.argv)>1 else 40
def livre():
  s=socket.socket(); s.bind(('127.0.0.1',0)); p=s.getsockname()[1]; s.close(); return p
PORTA=livre(); srv=subprocess.Popen(['npx','wrangler','dev','--port',str(PORTA),'--inspector-port',str(livre()),'--persist-to',f'/tmp/dois-{PORTA}'],cwd=RAIZ/'servidor',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
for _ in range(120):
  try: socket.create_connection(('localhost',PORTA),1).close(); break
  except OSError: time.sleep(.25)
time.sleep(1)
REDE='''(()=>{const W=WebSocket,L=%d;const s=W.prototype.send;W.prototype.send=function(m){this.nm=(this.nm|0)+1;const n=performance.now(),t=this.ut=Math.max(this.ut||0,n+L*(.85+Math.random()*.3));setTimeout(()=>{try{s.call(this,m)}catch{}},t-n)};const d=Object.getOwnPropertyDescriptor(W.prototype,'onmessage');Object.defineProperty(W.prototype,'onmessage',{set(f){let u=0;d.set.call(this,e=>{const t=Math.max(u,performance.now()+L*(.85+Math.random()*.3));u=t;setTimeout(()=>f(e),t-performance.now())})}})})()'''%IDA
CENA=(RAIZ/'tests/cenarios/fisica.js').read_text().split('\n---\n')[0]
LACO='''window.LOG={};let u=performance.now();setInterval(()=>{const n=performance.now(),dt=Math.min(.1,(n-u)/1000);if(dt<.004)return;u=n;const k=Math.ceil(dt/.02);T.run(dt,dt/k);const q=Date.now();for(const v of T.G.cars){const id=v.nid||v.vid;if(id)(LOG[id]||=[]).push([q,v.x,v.z,v.yaw,v.remoto?1:0,v.speed,v.kind,v.roll,v.emp||0])}for(const p of T.G.peds)if(p.vid&&p.bk)(LOG[p.vid]||=[]).push([q,p.x,p.z,p.yaw,p.remoto?1:0,p.vel||0,'ciclista',0])},8)'''
FIM={}
def compara(A,B,filtro=lambda s:True):
  d=[]
  for id in A:
    if id not in B: continue
    b=B[id]; j=0
    for p in A[id][::3]:
      while j<len(b)-2 and b[j+1][0]<p[0]: j+=1
      if j>=len(b)-1 or not(b[j][0]<=p[0]<=b[j+1][0]) or b[j+1][0]-b[j][0]>200 or p[4]==b[j][4] or not filtro(p): continue
      k=(p[0]-b[j][0])/max(1,b[j+1][0]-b[j][0]); d.append(((p[1]-b[j][1]-(b[j+1][1]-b[j][1])*k)**2+(p[2]-b[j][2]-(b[j+1][2]-b[j][2])*k)**2)**.5)
  d.sort(); return dict(n=len(d),media=round(sum(d)/len(d),2),p95=round(d[int(len(d)*.95)],2),max=round(d[-1],2)) if d else None
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']); P=[]
    for n in 'AB':
      g=b.new_context(viewport=dict(width=320,height=200)).new_page(); g.add_init_script(REDE); g.on('pageerror',lambda e:print('ERR',str(e)[:600],flush=True)); g.on('console',lambda m:print('>',m.text[:300]) if m.type=='error' and '404' not in m.text else None); g.goto(f'http://localhost:{PORTA}/index.html?test=1&q=0'); P.append(g)
    for g in P: g.wait_for_function('window.READY',timeout=120000)
    for i,g in enumerate(P):
      g.evaluate('()=>{'+(RAIZ/'tests/bot.js').read_text()+';T.resume();T.run(.2);T.G.wt=1e9;T.sky.rainT=0;T.G.noCrime=1;T.G.busted=()=>{}}'); g.evaluate("n=>T.rede.entra('teste-dois',n,3)",'AB'[i]); g.evaluate('()=>{'+LACO+'}'); time.sleep(.6)
    A,B=P; ev=lambda g,j:g.evaluate('()=>{'+j+'}')
    # 1. trânsito da cidade visto pelos dois
    for i,g in enumerate(P): ev(g,f'const P=T.P;P.x=30+{i}*4;P.z=-20;P.y=T.WW.H(P.x,P.z)+.5;P.hp=1e9'); 
    time.sleep(5); [ev(g,'LOG={}') for g in P]; time.sleep(8); a,c=[ev(g,'return LOG') for g in P]; print('trânsito (m de diferença):',compara(a,c,lambda s:s[5]>2 and s[6]!='ciclista'),flush=True); print('ciclistas (m de diferença):',compara(a,c,lambda s:s[5]>1 and s[6]=='ciclista'),flush=True)
    # 2. na pista plana: A dirige fazendo S, B olha
    for g in P: ev(g,CENA.rsplit('return [',1)[0]+';for(const c of [...T.G.cars])if(!c.fix&&!c.remoto)c.remove()')
    ev(B,'T.P.x=CX+20;T.P.z=CZ;T.P.y=60'); ev(A,"const v=poe('fusca',0,-60,0,0);T.keys.KeyW=1;let n=0;window.S=setInterval(()=>{n++;T.keys.KeyA=n%4==1?1:0;T.keys.KeyD=n%4==3?1:0},900)"); time.sleep(2); [ev(g,'LOG={}') for g in P]; time.sleep(8); a,c=[ev(g,'return LOG') for g in P]; ev(A,'clearInterval(S);tecla()'); print('amigo dirigindo em S:',compara(a,c,lambda s:s[5]>2),flush=True)
    # 2b. grau: A empina a moto e B vê a mesma altura; depois B sobe na garupa e tudo segue igual
    def grau(nome):
      [ev(g,'LOG={}') for g in P]; time.sleep(7); a,c=[ev(g,'return LOG') for g in P]; ang=lambda L:{k:[[s[0],s[8],0,0,s[4],s[5]] for s in v if s[6]=='moto'] for k,v in L.items()}
      print(nome,'(rad de diferença):',compara(ang(a),ang(c)),'altura máxima em cada tela:',[round(max((s[1] for v in ang(L).values() for s in v),default=0),2) for L in (a,c)],flush=True)
    ev(A,"tecla();const v=poe('moto',0,-60,0,0,4);window.M=v;let p=0;T.keys.ShiftLeft=1;window.S=setInterval(()=>{const e=v.emp+v.empv*.3,q=v.dois?.62:.74;T.keys.KeyW=e<q?1:0;T.keys.KeyS=e>q+.15?1:0},30)"); time.sleep(2); grau('grau visto pelo amigo')
    ev(B,"const v=T.G.cars.find(v=>v.drv&&v.remoto&&v.moto);T.P.embarca(v)"); time.sleep(.5); ev(A,"M.emp=M.empv=0"); time.sleep(2); grau('com o amigo na garupa'); print('   garupa sentida por quem pilota:',ev(A,'return M.dois'),'| segue montado:',ev(A,'return !!T.P.car'),ev(B,'return !!T.P.carona'),flush=True)
    ev(A,"clearInterval(S);T.keys.ShiftLeft=0;tecla()"); ev(B,'T.P.exit(1)'); time.sleep(.5)
    # 3. batidas entre dois jogadores
    def batida(nome,ja,jb,tempo=3.5):
      ev(A,ja); ev(B,jb); time.sleep(1.2); ev(A,'T.P.car.vz=(window.va||0);tecla()'); ev(B,'T.P.car.vz=(window.vb||0);tecla()'); [ev(g,'LOG={};window.d0=T.P.car.dmg') for g in P]; time.sleep(tempo); a,c=[ev(g,'return LOG') for g in P]; r=[ev(g,"const f=v=>[r2(v.x-CX),r2(v.z-CZ),r1(v.yaw*57.3)];const o={};for(const v of T.G.cars)if(Math.hypot(v.x-CX,v.z-CZ)<200&&v.drv)o[v.remoto?'outro':'meu']=f(v);o.dano=r2(T.P.car?T.P.car.dmg-d0:-1);return o") for g in P]
      top=lambda L:{k[:5]:round(max((s[5] for s in v if not s[4]),default=0)*3.6) for k,v in L.items() if any(not s[4] and s[5]>.5 for s in v)}
      print(nome,'\n   A vê:',json.dumps(r[0]),'\n   B vê:',json.dumps(r[1]),'\n   maior velocidade de cada um:',top(a),top(c),'\n   diferença durante:',compara(a,c,lambda s:s[5]>.5),flush=True)
    batida('A a 50 km/h bate atrás de B parado',"poe('fusca',0,-12,0,0);window.va=13.9","poe('fusca',0,0,0,0);window.vb=0")
    batida('de frente, 40 km/h cada',"poe('fusca',0,-14,0,0);window.va=11.1","poe('fusca',.4,14,Math.PI,0);window.vb=-11.1")
    batida('A acerta a traseira de B de lado, a 50',"poe('fusca',1.4,-12,0,0);window.va=13.9","poe('fusca',0,0,-Math.PI/2,0);window.vb=0")
    # 4. A dirige a Hilux com B em pé na caçamba: os dois têm que ver B no mesmo lugar dela, mesmo na curva
    ev(A,"const v=poe('hilux',0,-200,0,0);tecla()"); time.sleep(1); ev(B,"if(T.P.car){const c=T.P.car;T.P.exit(1);c.remove()}const v=T.G.cars.find(v=>v.kind==='hilux'&&v.remoto&&v.drv);T.P.caido=T.P.lev=0;T.P.x=v.x;T.P.z=v.z-1.6;T.P.y=v.y+.95;T.P.vx=T.P.vz=T.P.vy=0;tecla()"); time.sleep(1.5)
    ONDE="window.OND=[];window.O=setInterval(()=>{const p=%s,e=p?.em;OND.push(e?[e.x,e.y,e.z].map(r2):0)},60)"; ev(B,ONDE%'T.P'); ev(A,ONDE%'[...T.rede.amigos.values()][0]'+";T.keys.KeyW=1;let n=0;window.S=setInterval(()=>{n++;T.keys.KeyA=n%4==1?1:0;T.keys.KeyD=n%4==3?1:0},900)"); time.sleep(7); vel=ev(A,'const s=T.P.car.speed*3.6;clearInterval(S);tecla();return r1(s)')
    q=[ev(g,'clearInterval(O);return OND') for g in P]; faixa=lambda L:dict(fora=sum(1 for e in L if not e),n=len(L),de=[min(e[i] for e in L if e) for i in range(3)],ate=[max(e[i] for e in L if e) for i in range(3)]) if any(L) else 'ninguém na caçamba'; print('caçamba a',vel,'km/h\n   A vê B:',faixa(q[0]),'\n   B se vê:',faixa(q[1]),flush=True)
    b.close()
finally: os.killpg(srv.pid,signal.SIGTERM)
