// Checks the boards and works out the house edge from the rules in index.html. Run: node casino/sim.js [boards] after changing them.
const src=require('fs').readFileSync(__dirname+'/index.html','utf8').match(/\/\* -+ the boards[\s\S]*end of the rules -+ \*\//)[0];
const R=new Function(src+';return{board,DECK,WHEEL,SPOT,chance,val,add,houseHits,handPay,spotPay}')(),pc=x=>(100*x).toFixed(2)+'%',N=+process.argv[2]||400;
// 1. On every board, each card is as likely with 1 die as with 2.
let off=0;for(let i=0;i<20000;i++){const B=R.board(i%2?R.DECK:R.WHEEL),p=[{},{}];B.forEach(q=>q.forEach((x,c)=>[0,1].forEach(t=>{const k=x.join();p[t][k]=(p[t][k]||0)+R.chance(c,t)})));for(const k in p[0])if(Math.abs(p[0][k]-1/36)>1e-12||Math.abs(p[1][k]-1/36)>1e-12)off++}
console.log(`Boards where 1 die and 2 dice differ: ${off} cards in 20,000 boards`);
// 2. Roulette: 36 of 37 numbers on the board, so each is 1 in 37.
const ev=k=>R.WHEEL.reduce((e,[l])=>e+R.spotPay(k,l)/37,0);console.log(`Roulette: ${[...Object.keys(R.SPOT),'n0','n17'].map(k=>k+' '+pc(ev(k))).join(', ')}`);
// 3. Blackjack on random boards, exactly for each. best: the best move for that board. book: the usual chart's moves, never looking at the board.
function solve(P,book){const V=[1,2,3,4,5,6,7,8,9,10],hm=new Map(),house=(t,s)=>{if(!R.houseHits(t,s))return{[Math.min(t,22)]:1};const k=t*2+s;if(hm.has(k))return hm.get(k);const o={};for(const v of V){const d=house(...R.add(t,s,v));for(const j in d)o[j]=(o[j]||0)+P[v]*d[j]}hm.set(k,o);return o};
  let ev=0;const nat=2*P[1]*P[10];
  for(const u of V){const H={};let ok=0;for(const v of V){if(u+v===11&&(u===1||v===1))continue;ok+=P[v];const d=house(...R.add(...R.add(0,0,u),v));for(const j in d)H[j]=(H[j]||0)+P[v]*d[j]}const pay=t=>{let e=0;for(const j in H)e+=H[j]/ok*(t>21?-1:j>21||t>j?1:t<j?-1:0);return e},St=Array.from({length:23},(_,t)=>pay(t)),m=new Map();
    const hit=(t,s)=>{let e=0;for(const v of V){const[a,b]=R.add(t,s,v);e+=P[v]*(a>21?-1:go(a,b))}return e},one=(t,s)=>{let e=0;for(const v of V){const[a]=R.add(t,s,v);e+=P[v]*(a>21?-1:St[a])}return 2*e};
    const go=(t,s)=>{if(t>20)return St[t];const k=t*2+s;if(m.has(k))return m.get(k);let r;if(book){const bad=u>1&&u<7,stay=s?t>18||t===18&&u>1&&u<9:t>16||t>12&&bad||t===12&&u>3&&u<7;r=stay?St[t]:hit(t,s)}else r=Math.max(St[t],hit(t,s));m.set(k,r);return r};
    const two=(t,s)=>{if(t>20)return St[t];if(book){const d=s?t>12&&t<19&&u>3&&u<7:t===11||t===10&&u>1&&u<10||t===9&&u>2&&u<7;return d?one(t,s):go(t,s)}return Math.max(go(t,s),one(t,s))};
    for(const a of V)for(const b of V){const p=P[u]*ok*P[a]*P[b],n=a+b===11&&(a===1||b===1);if(n){ev+=p*1.5;continue}const[t,s]=R.add(...R.add(0,0,a),b);let e=two(t,s);
      if(a===b){let x=0;const[c,d]=R.add(0,0,a);for(const v of V){const[y,z]=R.add(c,d,v);x+=2*P[v]*(a===1?St[y]:two(y,z))}const w=a===1||a===8||a===9&&u!==7&&u<10&&u>1||(a===7||a===2||a===3)&&u>1&&u<8||a===6&&u>1&&u<7;e=book?(w?x:e):Math.max(e,x)}ev+=p*e}}
  return ev-nat*(1-nat)}
let A=[],B=[];for(let i=0;i<N;i++){const P=Array(11).fill(0);for(const q of R.board(R.DECK))for(let c=0;c<6;c++)P[R.val(q[c][0])]+=1/36;A.push(solve(P,0));B.push(solve(P,1))}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,s=B.slice().sort((a,b)=>a-b);
console.log(`Blackjack over ${N} boards: by the book ${pc(avg(B))} (worst tenth ${pc(s[N/10|0])}, best tenth ${pc(s[N*.9|0])}), best move for each board ${pc(avg(A))}`);
