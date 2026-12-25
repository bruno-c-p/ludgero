// Códigos digitados que têm P no nome, com a tecla que também pausa no meio da palavra. Cada um tem que chamar o seu carro, e o P sozinho tem que pausar na hora.
// python3 tests/play.py /tmp/f tests/cenarios/codigos.js 320 200
const tecla=l=>{for(const t of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(t,{key:l.toLowerCase(),code:/\d/.test(l)?'Digit'+l:'Key'+l,bubbles:true}))},espera=ms=>new Promise(r=>setTimeout(r,ms));
return (async()=>{const L=[],R=Object.entries(T.FROTA).flatMap(([k,c])=>[c.codigo||[]].flat().map(q=>[k,q])).filter(([,q])=>q.includes('P'));T.P.god=1;T.G.wt=1e9;
 tecla('P');L.push('P pausa: '+(T.st()==='pause'));tecla('P');L.push('P de novo volta: '+(T.st()==='play'));await espera(400); /* a trava do mouse assenta */
 for(const antes of ['','WW'])for(const [k,q] of R){if(T.st()!=='play')T.resume();const n=new Set(T.G.cars);for(const l of antes+q){tecla(l);await espera(15)}let v;for(let i=0;i<400&&!v;i++){await espera(100);v=T.G.cars.find(c=>!n.has(c)&&c.k===k||!n.has(c)&&c.m.type===k)}L.push(`${antes}${q}: ${v?'apareceu':'NADA'}, ${T.st()}`);if(v)v.dead=1}
 if(T.st()!=='play')T.resume();for(const l of 'OPX')tecla(l);L.push('OPX fica na pausa: '+(T.st()==='pause'));T.resume();return L.join('\n')})()
