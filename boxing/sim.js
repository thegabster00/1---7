// Plays thousands of fights with the rules in index.html and prints how they go. Run: node sim.js [fights] [rounds]
const fs=require('fs'),f=__dirname+(fs.existsSync(__dirname+'/index.html')?'/index.html':'/rules.js');
const src=fs.readFileSync(f,'utf8').match(/\/\* -+ the board[\s\S]*end of the rules -+ \*\//)[0];
const R=new Function(src+';return{GRID,MAX,TURNS,FTR,DIST,land,judge,getUp,upNeed,canTwo,canBlock,aiTwo,aiBlock,needy,PARTS,lvl}')();
const N=+process.argv[2]||2000,RD=+process.argv[3]||6,d6=()=>1+Math.floor(Math.random()*6);
function fight(noise,st){const F=[R.FTR(),R.FTR()],card=[0,0],s={turns:0,kd:0,two:0,blk:0,red:0,out:0};const over=(w,how,rd)=>({w,how,rd,s});
  for(let rd=1;;rd++){F.forEach(f=>{f.rk=0;f.pts=0;f.bk=1});
    for(let t=0;t<R.TURNS*2;t++){const a=(t+rd+1)%2;s.turns++;const S=st[a],E=st[1-a];
      const two=S.two!=null?S.two&&R.canTwo(F[a]):R.aiTwo(F,a,noise[a]),left=R.TURNS-(t>>1);
      const bl=E.blk!=null?E.blk&&R.canBlock(F[1-a]):R.aiBlock(F,a,two,noise[1-a],left);s.two+=two;s.blk+=bl;
      const e=R.land(F,a,R.GRID[d6()-1][(two?d6()+d6():d6())-1],two,bl);
      if(e.down>=0){const q=F[e.down];q.kd++;q.rk++;s.kd++;if(q.rk>2)return over(1-e.down,'TKO',rd);const n=R.upNeed(q);if(![0,0,0].some(()=>d6()>=n))return over(1-e.down,'KO',rd);R.getUp(q)}}
    const j=R.judge(F);card[0]+=j[0];card[1]+=j[1];if(rd>=RD&&card[0]!==card[1])return over(card[0]>card[1]?0:1,rd>RD?'extra rounds':'judges',rd);
    F.forEach(f=>{const n=R.needy(f)[0];if(n)f.hp[n]=Math.min(R.MAX[n],f.hp[n]+2)});for(const f of F){s.red+=R.PARTS.some(p=>R.lvl(f,p)===2);s.out+=R.PARTS.some(p=>R.lvl(f,p)===3)}}}
function run(name,noise,st=[{},{}]){const T={},x={turns:0,kd:0,two:0,blk:0,red:0,out:0};let w=0,rds=0;for(let i=0;i<N;i++){const r=fight(noise,st);w+=!r.w;T[r.how]=(T[r.how]||0)+1;rds+=r.rd;for(const k in x)x[k]+=+r.s[k]}
  console.log(`${name}: first wins ${(100*w/N).toFixed(1)}% | ${(rds/N).toFixed(1)} rounds, ${(x.kd/N).toFixed(2)} knockdowns, 2 dice ${(100*x.two/x.turns).toFixed(0)}%, blocks ${(x.blk/2/rds).toFixed(2)} a round, red ${(50*x.red/rds).toFixed(0)}%, out ${(50*x.out/rds).toFixed(0)}% | ${Object.entries(T).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${(100*v/N).toFixed(0)}%`).join(', ')}`)}
for(const i of [0,1]){let h=0,d=0;for(const[v,p]of Object.entries(R.DIST[i]))if(/^[HBK]/.test(v)){h+=p;d+=p*(v==='KD'?3:+v[1])}console.log(`${i+1} black: clean ${(h*100).toFixed(0)}%, average ${d.toFixed(2)}, knockdown ${((R.DIST[i].KD||0)*100).toFixed(1)}%, countered ${((R.DIST[i].C||0)*100).toFixed(0)}%`)}
run('expert v expert',[.3,.3]);run('champion v pro',[0,4]);run('champion v rookie',[0,12]);
run('always 1 die v expert',[.3,.3],[{two:false},{}]);run('always 2 dice v expert',[.3,.3],[{two:true},{}]);run('never blocks v expert',[.3,.3],[{blk:false},{}]);run('blocks at once v expert',[.3,.3],[{blk:true},{}]);run('coin flips v expert',[99,.3]);
