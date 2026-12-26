// Plays thousands of fights with the rules in index.html and prints how they go. Run: node sim.js [fights] [rounds]
const fs=require('fs'),f=__dirname+(fs.existsSync(__dirname+'/index.html')?'/index.html':'/rules.part.js');
const src=fs.readFileSync(f,'utf8').match(/\/\* -+ the board[\s\S]*end of the rules -+ \*\//)[0];
const R=new Function(src+';return{GRID,MAX,TURNS,FTR,raw,punch,land,judge,getUp,upNeed,armsGone,aiAim,aiDef,needy,slipNeed,canJab,canPow,dist,PARTS,lvl}')();
const N=+process.argv[2]||2000,RD=+process.argv[3]||6,d6=()=>1+Math.floor(Math.random()*6),CU=['2','3','-'];
function fight(noise,strat=[{},{}]){const F=[R.FTR(),R.FTR()],card=[0,0],s={turns:0,kd:0,aim:{},def:{},red:0,out:0,dmg:0};
  const over=(w,how,rd)=>({w,how,rd,s,F,card});
  for(let rd=1;;rd++){F.forEach(f=>{f.rk=0;f.pts=0;f.pw=false});
    for(let t=0;t<R.TURNS*2;t++){const a=(t+rd+1)%2,f=F[a];s.turns++;let m=strat[a].aim?strat[a].aim(F,a):R.aiAim(F,CU,a,noise[a]);
      if(m!=='cl'&&(m[1]==='1'?!R.canPow(f):!R.canJab(f)))m=R.aiAim(F,CU,a,noise[a]);
      s.aim[m]=(s.aim[m]||0)+1;
      if(m==='cl'){f.cl=Math.max(0,f.cl-1);f.pw=false;const n=R.needy(f)[0];if(n)f.hp[n]++;continue}
      const tgt=m[0],pow=+m[1];let df=strat[1-a].def?strat[1-a].def(F,1-a):R.aiDef(F,CU,a,tgt,pow,noise[1-a]);
      if(df==='slip'&&(!pow||F[1-a].hp.g<=0)||df==='bl'&&F[1-a].hp.l<=0||df==='br'&&F[1-a].hp.r<=0)df='take';
      s.def[df]=(s.def[df]||0)+1;f.pw=!!pow;
      const v=R.raw(CU,d6()-1,(pow?d6()+d6():d6())-1),x=R.punch(v,f,tgt,pow),e=R.land(F,a,x,tgt,pow,df,d6());
      if(e.down>=0){const q=F[e.down];q.kd++;q.rk++;s.kd++;if(q.rk>2)return over(1-e.down,'TKO',rd);const n=R.upNeed(q);if(![0,0,0].some(()=>d6()>=n))return over(1-e.down,'KO',rd);R.getUp(q)}
      for(const i of [0,1])if(R.armsGone(F[i]))return over(1-i,'ARMS',rd)}
    const j=R.judge(F);card[0]+=j[0];card[1]+=j[1];
    if(rd>40)return over(0,'STUCK',rd);if(rd>=RD&&card[0]!==card[1])return over(card[0]>card[1]?0:1,rd>RD?'XDEC':'DEC',rd);
    F.forEach(f=>{const n=R.needy(f)[0];if(n)f.hp[n]=Math.min(R.MAX[n],f.hp[n]+2)});
    for(const f of F){if(R.PARTS.some(p=>R.lvl(f,p)===2))s.red++;if(R.PARTS.some(p=>R.lvl(f,p)===3))s.out++}}}
function run(name,noise,strat){const T={how:{},aim:{},def:{},rd:{}};let w=0,turns=0,kd=0,red=0,out=0,rds=0;const add=(o,p)=>{for(const k in p)o[k]=(o[k]||0)+p[k]};
  for(let i=0;i<N;i++){const r=fight(noise,strat);w+=r.w===0;T.how[r.how]=(T.how[r.how]||0)+1;add(T.aim,r.s.aim);add(T.def,r.s.def);turns+=r.s.turns;kd+=r.s.kd;red+=r.s.red;out+=r.s.out;rds+=r.rd}
  const pc=o=>{const s=Object.values(o).reduce((a,b)=>a+b,0);return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${(100*v/s).toFixed(0)}%`).join(', ')};
  console.log(`${name}: first corner wins ${(100*w/N).toFixed(1)}% | ${(turns/N).toFixed(0)} turns, ${(rds/N).toFixed(1)} rounds, ${(kd/N).toFixed(2)} knockdowns | ended ${pc(T.how)}\n   aim ${pc(T.aim)} | defense ${pc(T.def)} | red parts at a break ${(red/2/rds*100).toFixed(0)}%, out ${(out/2/rds*100).toFixed(0)}%`)}
for(const pow of [0,1])for(const t of ['h','b']){const D=R.dist(CU,pow);let hit=0,avg=0,c=0;for(const[v,p]of Object.entries(D)){const x=R.punch(v,R.FTR(),t,pow);if(x.d){hit+=p;avg+=p*x.d}if(x.c)c+=p}console.log(`${pow?'power':'jab'} ${t}: lands ${(hit*100).toFixed(0)}%, average ${avg.toFixed(2)}, countered ${(c*100).toFixed(0)}%`)}
const J=[()=>run('expert v expert',[.3,.3]),()=>run('champion v rookie',[0,9]),()=>run('champion v pro',[0,3]),()=>run('pro v rookie',[3,9]),
  ...['h0','b0','h1','b1'].map(m=>()=>run('only '+m+' v expert',[.3,.3],[{aim:()=>m},{}])),...['take','bl','slip'].map(d=>()=>run('defense only '+d+' v expert',[.3,.3],[{def:()=>d},{}]))];
if(process.argv[4])J[+process.argv[4]]();else J.forEach(j=>j());
