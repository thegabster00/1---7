// Works out the house edge from the boards and rules in index.html. Run: node casino/sim.js after changing either board.
const src=require('fs').readFileSync(__dirname+'/index.html','utf8').match(/\/\* -+ the boards[\s\S]*end of the rules -+ \*\//)[0];
const R=new Function(src+';return{BJ,RL,SPOT,chance,val,add,houseTwo,handPay,spotPay}')(),pc=x=>(100*x).toFixed(1)+'%';
// roulette: every bet, exactly
for(const two of[0,1]){const ev=k=>{let e=0;R.RL.forEach(q=>q.forEach((x,c)=>{e+=R.chance(c,two)*R.spotPay(k,x)}));return e};const n=Array.from({length:34},(_,i)=>ev('n'+(i+1)));
  console.log(`Roulette, ${two?'2 dice':'1 die'}: ${Object.keys(R.SPOT).map(k=>k+' '+pc(ev(k))).join(', ')}; numbers ${pc(Math.min(...n))} to ${pc(Math.max(...n))}`)}
// blackjack: the best possible play against the app's house, exactly
const list=two=>{const M=new Map();R.BJ.forEach(q=>q.forEach((x,c)=>{const p=R.chance(c,two),k=R.val(x.l)+','+x.m;if(p)M.set(k,(M.get(k)||0)+p)}));return[...M].map(([k,p])=>[...k.split(',').map(Number),p])},D=[list(0),list(1)];
function solve(pick){const hm=new Map(),house=(t,s,n)=>{if(t>=17)return[[t,n,1]];const k=[t,s,Math.min(n,2)].join();if(hm.has(k))return hm.get(k);const o={};for(const[v,,p]of D[+R.houseTwo(t)])for(const[a,b,q]of house(...R.add(t,s,v),n+1)){const j=a+','+Math.min(b,3);o[j]=(o[j]||0)+p*q}const r=Object.entries(o).map(([j,p])=>[...j.split(',').map(Number),p]);hm.set(k,r);return r};let ev=0;
  for(const[u,,pu]of D[1]){const H=house(...R.add(0,0,u),1),stand=h=>H.reduce((e,[t,n,p])=>e+p*R.handPay(h,{t,n}),0),memo=new Map();
    const go=(t,s,n,m,half)=>{if(t>21)return-1;if(t===21)return stand({t,n,m,half});const k=[t,s,n,m,half].join();if(memo.has(k))return memo.get(k);const o={S:stand({t,n,m,half})};for(const d of[0,1]){let e=0,x=0;for(const[v,q,p]of D[d]){const[a,b]=R.add(t,s,v),mm=Math.max(m,q),hh=half||!d?1:0;e+=p*go(a,b,3,mm,hh);x+=2*p*(a>21?-1:stand({t:a,n:3,m:mm,half:hh}))}o[d+1]=e;if(n===2)o['D'+(d+1)]=x}const r=pick?o[pick(t)]:Math.max(...Object.values(o));memo.set(k,r);return r};
    for(const[a,x,p]of D[1])for(const[b,y,q]of D[1]){const[t,s]=R.add(...R.add(0,0,a),b);ev+=pu*p*q*go(t,s,2,Math.max(x,y),0)}}return ev}
console.log(`Blackjack: best play ${pc(solve())}; 2 dice below 14 then 1 die to 17 ${pc(solve(t=>t<14?2:t<17?1:'S'))}; only 1 die ${pc(solve(t=>t<17?1:'S'))}; only 2 dice ${pc(solve(t=>t<15?2:'S'))}`);
