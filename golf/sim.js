// Plays rounds of golf with the real courses and rules (read straight from index.html) and prints how each way of playing does.
// node golf/sim.js [rounds on each course, default 1] [gimme range in feet: 0, 6, 8 or 10]
const s=require('fs').readFileSync(__dirname+'/index.html','utf8'),cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
new Function('window',cut('/* COURSES','/* END-COURSES').replace(/^.*\n/,''))(globalThis);
const M=new Function(cut('/* RULES */','/* END-RULES */')+';return{table,boardOf,DEFC,plan,hit,WINDS,FIRST,reach,toPin,isChip,chipE,chipHit,off,puttE,puttOut,TAP,MAXS}'.replace(';return',';setGim('+(+process.argv[3]||0)+');return'))(),T=M.table(M.boardOf(M.DEFC));
const R=n=>1+Math.floor(Math.random()*n),pick=t=>{let r=Math.random();for(const x of T.O[t]){r-=x[1];if(r<0)return x[0]}return T.O[t][0][0]};
const near=(h,b,w)=>{const d=M.toPin(h,b);let q=11,z=1e9;for(let c=M.FIRST[b.l];c<12;c++){const e=Math.abs(M.reach(h,b.l,c)+w[0]-d);if(e<z){z=e;q=c}}return q};
const WAYS={'Plans everything':(h,b,w)=>M.plan(T,h,b,w).slice(1),'Plans, always 1 die':(h,b,w)=>M.plan(T,h,b,w,{dice:[0]}).slice(1),'Plans, always 2 dice':(h,b,w)=>M.plan(T,h,b,w,{dice:[1]}).slice(1),
  'Plays the wind, 1 die':(h,b,w)=>[near(h,b,w),-w[1],0],'Nearest club, 1 die':(h,b)=>[near(h,b,[0,0]),0,0],'Nearest club, 2 dice':(h,b)=>[near(h,b,[0,0]),0,1]};
function play(h,way,w){let b={x:h.cx(0),y:0,l:'T'},n=0;while(n<M.MAXS){n++;if(b.l==='G'){if(b.ft<=M.TAP)return n;const two=M.puttE(b.ft,1)<M.puttE(b.ft,0)?1:0,f=M.puttOut(b.ft,two,two?R(6)+R(6):R(6));if(!f)return n;b={l:'G',ft:f};continue}
  if(M.isChip(h,b)){const o=pick(M.chipE(T,b,1,h)<M.chipE(T,b,0,h)?1:0);b=M.chipHit(h,b,o);if(b.in)return n;continue}
  const [c,a,t]=WAYS[way](h,b,w);b=M.hit(h,b,c,a,pick(t),w);if(b.in)return n;if(b.pen)n++}return M.MAXS}
const N=+process.argv[2]||1;for(const way in WAYS){const H={};let r=0,k=0;for(const b in Golf.BI)for(let c=0;c<3;c++)for(let i=0;i<18;i++){const h=Golf.hole(b,c,i);for(let z=0;z<N;z++){const d=play(h,way,M.WINDS[Math.floor(Math.random()*9)])-h.par;r+=d;k++;const e=d<-1?'eagles':d<0?'birdies':d?d>1?'worse':'bogeys':'pars';H[e]=(H[e]||0)+1}}
  console.log(way.padEnd(22),`${(r/k*18).toFixed(1)} to par for 18 holes,`,['eagles','birdies','pars','bogeys','worse'].map(e=>`${((H[e]||0)/k*18).toFixed(1)} ${e}`).join(', '))}
