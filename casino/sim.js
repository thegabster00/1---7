// Checks the boards and works out the house edge from the rules in index.html. Run: node casino/sim.js [boards] after changing them.
const src=require('fs').readFileSync(__dirname+'/index.html','utf8').match(/\/\* -+ the boards[\s\S]*end of the rules -+ \*\//)[0];
const R=new Function(src+';return{board,cards,WHEEL,SPOT,chance,val,add,houseHits,houseTwo,spotPay}')(),pc=x=>(100*x).toFixed(1)+'%',N=+process.argv[2]||400,V=[1,2,3,4,5,6,7,8,9,10];
// Roulette: each number is as likely with 1 die as with 2, and 36 of 37 are on the board, so each is 1 in 37.
let off=0;for(let i=0;i<10000;i++){const p=[{},{}];R.board(R.WHEEL).forEach(q=>q.forEach((x,c)=>[0,1].forEach(t=>p[t][x]=(p[t][x]||0)+R.chance(c,t))));for(const k in p[0])if(Math.abs(p[0][k]-1/36)>1e-12||Math.abs(p[1][k]-1/36)>1e-12)off++}
console.log(`Roulette: ${off} uneven numbers in 10,000 boards. ${[...Object.keys(R.SPOT),'n0','n17','n17-20','n0-1','n4-5-6','n0-2-3','n16-17-19-20','n0-1-2-3','n1-2-3-4-5-6'].map(k=>k+' '+pc(R.WHEEL.reduce((e,[l])=>e+R.spotPay(k,l)/37,0))).join(', ')}`);
// Blackjack, exactly for each board. D: the odds of each card with 1 die and with 2. how: null for the best moves on that board,
// 0 or 1 to always hit with 1 die or 2, or a function (t,s,house card) that says 'S', 0 or 1.
const oddsOf=B=>[0,1].map(t=>{const p=Array(11).fill(0);B.forEach(q=>q.forEach((x,c)=>p[R.val(x[0])]+=R.chance(c,t)));return p});
function solve(D,how,tab){const F=D[1],hm={},hd=(t,s)=>{if(!R.houseHits(t,s))return{[Math.min(t,22)]:1};const k=t*2+s;if(hm[k])return hm[k];const o={},P=D[+R.houseTwo(t,s,2)];for(const v of V){const d=hd(...R.add(t,s,v));for(const j in d)o[j]=(o[j]||0)+P[v]*d[j]}return hm[k]=o};
  const nat=2*F[1]*F[10],fn=typeof how==='function';let ev=0;for(const u of V){const H={};let ok=0;for(const v of V){if(u+v===11&&(u===1||v===1))continue;ok+=F[v];const d=hd(...R.add(...R.add(0,0,u),v));for(const j in d)H[j]=(H[j]||0)+F[v]*d[j]}
    const St=Array.from({length:22},(_,t)=>{let e=0;for(const j in H)e+=H[j]/ok*(j>21||t>j?1:t<j?-1:0);return e}),m={},ds=how===0||how===1?[how]:[0,1];
    const hit=(t,s,d,f)=>V.reduce((a,v)=>{const[x,y]=R.add(t,s,v);return a+D[d][v]*(x>21?-1:f(x,y))},0),go=(t,s)=>{if(t>20)return St[t];const k=t*2+s;if(m[k]!=null)return m[k];if(fn){const x=how(t,s,u);return m[k]=x==='S'?St[t]:hit(t,s,x,go)}const e=ds.map(d=>hit(t,s,d,go));if(tab)(tab[(s?'soft ':'')+t]=tab[(s?'soft ':'')+t]||{})[u]=[St[t],...e];return m[k]=Math.max(St[t],...e)};
    const two=(t,s)=>{if(t>20)return St[t];if(fn)return!s&&(t===10||t===11)&&u>1&&u<10?2*hit(t,s,how(t,s,u),x=>St[x]):go(t,s);return Math.max(go(t,s),...ds.map(d=>2*hit(t,s,d,x=>St[x])))};
    for(const a of V)for(const b of V){const p=F[u]*ok*F[a]*F[b];if(a+b===11&&(a===1||b===1)){ev+=1.5*p;continue}let e=two(...R.add(...R.add(0,0,a),b));if(a===b&&(!fn||a===1||a===8)){const[g,q]=R.add(0,0,a);let x=0;for(const v of V){const[y,z]=R.add(g,q,v);x+=2*F[v]*(a===1?St[y]:two(y,z))}e=fn?x:Math.max(e,x)}ev+=p*e}}
  return ev-nat*(1-nat)}
// The tip in the rules: stand on 17, or on 13 and up when the house shows 2 to 6. Hit 12 to 15 with 2 dice and the rest with 1.
const easy=(t,s,u)=>s?t>17?'S':0:t>16||t>12&&u>1&&u<7?'S':t>11&&t<16?1:0;
const E=[[],[],[],[]],avg=a=>a.reduce((x,y)=>x+y,0)/a.length,M=[Array(11).fill(0),Array(11).fill(0)];
for(let i=0;i<N;i++){const D=oddsOf(R.cards());D.forEach((p,t)=>p.forEach((x,v)=>M[t][v]+=x/N));[null,easy,0,1].forEach((h,k)=>E[k].push(solve(D,h)))}
console.log(`Blackjack over ${N} boards: best moves for each board ${pc(avg(E[0]))}, easy rules ${pc(avg(E[1]))}, always 1 die ${pc(avg(E[2]))}, always 2 dice ${pc(avg(E[3]))}`);
{const D=M,T={};console.log(`On an average board: best ${pc(solve(D,null,T))}, easy ${pc(solve(D,easy))}. Blackjacks: ${pc(2*D[1][1]*D[1][10])}`);
  for(let t=4;t<19;t++)console.log(`${String(t).padStart(3)}  bust ${[0,1].map(d=>pc(V.reduce((a,v)=>a+(t+v>21?D[d][v]:0),0)).padStart(5)).join(' / ')}   best (house 2-10, A): ${[2,3,4,5,6,7,8,9,10,1].map(u=>{const x=T[t]&&T[t][u];if(!x)return'-';const i=x.indexOf(Math.max(...x));return i||'S'}).join(' ')}`)}
