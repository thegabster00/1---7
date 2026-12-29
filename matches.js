// Tournaments and series, shared by the tournament page and every sport. Loads after shared.js.
// An event is a set of small entries, each stamped with when and where it was written; the newest one wins.
// So devices can change things at the same time, or while offline, and all end up with the same bracket:
//   meta: what's being played   start: the draw   p<id>: a player   d<device>: a device in the room
//   g<match>|<game>: a finished game   l<match>: a match being played right now, and where
// Devices in a room pass entries to each other over a live channel. No server keeps a copy, so each device has its own.
{
const {get,set,key,PRE}=DICE,K='dice.events',CODE=/^[A-HJKMNP-Z2-9]{5}$/;
const HOST='iejxsouhjhxeborouddx.supabase.co',PUB='sb_publishable_9juzv7eyA-RY3662dMhAhg_dF5c_J5g'; // the same project online football uses
const rid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
let dev=get('dice.dev');if(!/^[a-z0-9]{8}$/.test(dev||''))set('dice.dev',dev=rid(8));
// Game lengths for each sport. The first number in the list is what a new event starts with.
const LEN={football:[['g5','5 possessions'],['g10','10 possessions'],['d1','2-minute drill'],['s','Shootout']],basketball:[['25','First to 25'],['50','First to 50'],['100','First to 100']],
  baseball:[['5','5 innings'],['9','9 innings']],boxing:[['3','3 rounds'],['6','6 rounds'],['10','10 rounds']],golf:[['3','3 holes'],['9','9 holes'],['18','18 holes']],
  casino:[['t5','Battle, 5 rounds'],['t10','Battle, 10 rounds'],['b5','Blackjack, 5 rounds'],['b10','Blackjack, 10 rounds'],['r5','Roulette, 5 rounds'],['r10','Roulette, 10 rounds']]};
const BO=[1,3,5,7],MAXP=16,WORD={boxing:'Fight',golf:'Round'},word=s=>WORD[s]||'Game';

/* ---------- entries: everything that arrives is checked and rebuilt, since it can come from another device or a file ---------- */
const id=v=>typeof v==='string'&&/^[a-z0-9]{1,24}$/i.test(v),num=(v,m)=>Number.isFinite(v)&&Math.abs(v)<=m,txt=(v,n)=>String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n);
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(x=>num(x,1e9))?[+v[0],+v[1]]:null;
function clean(k,v){
  if(k==='meta'){if(!v||!LEN[v.sport]||!['tour','series'].includes(v.kind)||!BO.includes(v.bo)||!BO.includes(v.fin)||!LEN[v.sport].some(l=>l[0]===v.len)||!id(v.by))return;return{sport:v.sport,kind:v.kind,name:txt(v.name,30),bo:v.bo,fin:v.fin,len:v.len,by:v.by,at:num(v.at,9e15)?v.at:0}}
  if(k==='room')return v?1:0;
  if(k==='start')return Array.isArray(v)&&v.length>1&&v.length<=MAXP&&v.every(id)&&new Set(v).size===v.length?v.slice():undefined;
  if(/^p[a-z0-9]{6}$/.test(k)){if(v===null)return null;const n=txt(v&&v.n,12);return n?{n,at:num(v.at,9e15)?v.at:0}:undefined}
  if(/^d[a-z0-9]{8}$/.test(k))return v&&num(v.at,9e15)?{at:v.at}:undefined;
  if(/^l\d-\d$/.test(k)){if(v===null)return null;return v&&id(v.d)?{d:v.d,a:id(v.a)?v.a:'',s:pair(v.s)}:undefined}
  if(/^g\d-\d\|[a-z0-9]{1,24}$/i.test(k)){if(v===null)return null;const s=v&&(v.s===null?null:pair(v.s));return v&&id(v.a)&&id(v.b)&&(v.w===v.a||v.w===v.b)?{a:v.a,b:v.b,w:v.w,s:s||null,t:txt(v.t,30),at:num(v.at,9e15)?v.at:0}:undefined}}
const newer=(x,y)=>!y||x[0]>y[0]||x[0]===y[0]&&x[1]>y[1];
function mergeInto(e,r){let ch=false;if(!r||typeof r!=='object')return ch;
  for(const k of Object.keys(r).slice(0,900)){const x=r[k];if(!Array.isArray(x)||!num(x[0],9e15)||!id(x[1])||!newer(x,Object.hasOwn(e.r,k)&&e.r[k]))continue;const v=clean(k,x[2]);if(v===undefined)continue;if(!Object.hasOwn(e.r,k)&&Object.keys(e.r).length>900)break;e.r[k]=[x[0],x[1],v];ch=true}
  return ch}

/* ---------- on this device ---------- */
const all=()=>{const o=get(K);return o&&typeof o==='object'&&!Array.isArray(o)?o:{}},load=c=>{const o=all();return CODE.test(c)&&Object.hasOwn(o,c)&&o[c]&&o[c].r?o[c]:null};
const keep=e=>{const o=all();if(o[e.code]&&o[e.code].r)mergeInto(e,o[e.code].r);o[e.code]=e;set(K,o)}; // another tab may have changed it
function put(c,ch){const e=load(c);if(!e)return;const r={},t=Math.max(Date.now(),...Object.values(e.r).map(x=>x[0]+1));
  for(const k in ch){const v=clean(k,ch[k]);if(v!==undefined)e.r[k]=r[k]=[t,dev,v]}keep(e);if(net&&net.c===c)net.send({r});link(c)}
const drop=c=>{const o=all();delete o[c];set(K,o);if(net&&net.c===c)unlink()};
function create(m,names){let c;do c=rid(5).toUpperCase();while(load(c));const now=Date.now(),ps=names.map(n=>[rid(6),n]);keep({code:c,r:{}});
  put(c,{meta:{...m,by:dev,at:now},room:m.kind==='tour'?1:0,['d'+dev]:{at:now},...Object.fromEntries(ps.map(([p,n],i)=>['p'+p,{n,at:now+i}])),...(m.kind==='series'?{start:ps.map(p=>p[0])}:{})});return c}
const addPlayer=(c,n)=>put(c,{['p'+rid(6)]:{n,at:Date.now()}});

/* ---------- the bracket, worked out fresh from the entries every time ---------- */
// Spreads the draw so that spare places (byes) go to different matches: 1 v 8, 4 v 5, 2 v 7, 3 v 6.
const spots=n=>{let a=[0];while(a.length<n)a=a.flatMap(x=>[x,2*a.length-1-x]);return a};
function view(e){const v=k=>Object.hasOwn(e.r,k)?e.r[k][2]:null,ks=Object.keys(e.r),meta=v('meta');if(!meta)return null;
  const players=ks.filter(k=>k[0]==='p'&&v(k)).map(k=>({id:k.slice(1),...v(k)})).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1)),P=Object.fromEntries(players.map(p=>[p.id,p.n]));
  const devs=ks.filter(k=>k[0]==='d'&&v(k)).map(k=>({id:k.slice(1),at:v(k).at})).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1)).map(d=>d.id);
  const draw=(v('start')||[]).filter(p=>P[p]),rounds=[];
  if(draw.length>1){const size=2**Math.ceil(Math.log2(draw.length)),R=Math.log2(size);let row=spots(size).map(i=>draw[i]||null);
    for(let r=0;r<R;r++){const L=[];for(let i=0;i<row.length;i+=2){const m={id:`${r}-${i/2}`,r,a:row[i],b:row[i+1],bo:r===R-1?meta.fin:meta.bo,wa:0,wb:0,w:null,games:[],live:null,bye:false},need=(m.bo+1)/2;
        if(!r&&(!m.a||!m.b)){m.bye=true;m.w=m.a||m.b}
        else if(m.a&&m.b){const gs=ks.filter(k=>k.startsWith(`g${m.id}|`)&&v(k)).map(k=>({k,...v(k)})).filter(g=>g.a===m.a&&g.b===m.b||g.a===m.b&&g.b===m.a).sort((x,y)=>x.at-y.at||(x.k<y.k?-1:1));
          for(const g of gs){if(m.w)break;if(g.a!==m.a&&g.s)g.s=[g.s[1],g.s[0]];g.w===m.a?m.wa++:m.wb++;m.games.push(g);if(m.wa>=need)m.w=m.a;else if(m.wb>=need)m.w=m.b}
          const l=v('l'+m.id);if(!m.w&&l&&Date.now()-e.r['l'+m.id][0]<6*36e5)m.live={...l,s:l.s&&l.a===m.b?[l.s[1],l.s[0]]:l.s}}
        L.push(m)}
      rounds.push(L);row=L.map(m=>m.w)}}
  const ms=rounds.flat(),last=rounds.length?rounds[rounds.length-1][0]:null;
  return{code:e.code,meta,players,P,devs,room:!!v('room'),started:!!draw.length,rounds,ms,champ:last&&last.w?last.w:null,host:meta.by===dev,me:devs.indexOf(dev)+1}}
const roundName=(v,r)=>{const left=v.rounds.length-r;return left===1?'Final':left===2?'Semifinals':left===3?'Quarterfinals':`Round ${r+1}`};
// "Ann leads 1–0", or nothing before the first game.
const lead=(v,m)=>!m.wa&&!m.wb?'':m.w?`${v.P[m.w]} ${m.bo>1?'won':'wins'}${m.bo>1?` ${Math.max(m.wa,m.wb)}–${Math.min(m.wa,m.wb)}`:''}`:m.wa===m.wb?`Tied ${m.wa}–${m.wb}`:`${v.P[m.wa>m.wb?m.a:m.b]} leads ${Math.max(m.wa,m.wb)}–${Math.min(m.wa,m.wb)}`;

/* ---------- the room: a live channel named after the code ---------- */
let net=null;const subs=new Set(),tell=()=>subs.forEach(f=>f());
const hash=r=>{let h=0;for(const s of Object.keys(r).sort())for(const ch of s+r[s][0]+r[s][1])h=(h*31+ch.charCodeAt(0))|0;return h};
function unlink(){if(!net)return;const n=net;net=null;n.dead=true;clearInterval(n.beat);clearTimeout(n.retry);clearTimeout(n.reply);try{n.ws&&n.ws.close()}catch(e){}}
function link(c,joining){const e=load(c);if(net&&net.c===c||!joining&&!(e&&e.r.room&&e.r.room[2]))return;unlink();
  const n=net={c,ok:false,ref:0,tries:0},regs=()=>{const x=load(c);return x?x.r:{}},topic='realtime:dice-room-'+c;
  const raw=(event,payload,t=topic)=>{if(n.ws&&n.ws.readyState===1)n.ws.send(JSON.stringify({topic:t,event,payload,ref:String(++n.ref),join_ref:'1'}))};
  n.send=m=>{if(n.ok)raw('broadcast',{type:'broadcast',event:'sync',payload:{...m,from:dev}})};
  // Answer a moment later, so several devices don't all answer at once and a burst gets one answer.
  const answer=ask=>{n.ask=n.ask||ask;if(!n.reply)n.reply=setTimeout(()=>{n.reply=0;const r=regs(),q=n.ask;n.ask=0;if(Object.keys(r).length)n.send(q?{r,q:1}:{r})},80+Math.random()*350)};
  const hear=m=>{if(!m||typeof m!=='object'||m.from===dev)return;
    if(m.r){let x=load(c);if(!x){if(!n.joining)return;x={code:c,r:{}};if(!mergeInto(x,m.r)||!x.r.meta)return;keep(x);const j=n.joining;n.joining=null;put(c,{['d'+dev]:{at:Date.now()}});j(true)}
      else if(mergeInto(x,m.r)){keep(x);tell()}
      if(m.q&&hash(regs())!==hash(m.r))answer(0)}
    else if(m.q)answer(0);
    else if(Number.isFinite(m.h)&&m.h!==hash(regs()))answer(1)};
  n.up=()=>{if(n.dead||n.ws&&n.ws.readyState<2)return;clearTimeout(n.retry);let ws;try{ws=n.ws=new WebSocket(`wss://${HOST}/realtime/v1/websocket?apikey=${PUB}&vsn=1.0.0`)}catch(e){return}
    ws.onopen=()=>raw('phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},postgres_changes:[],private:false}});
    ws.onmessage=x=>{let d;try{d=JSON.parse(x.data)}catch(e){return}if(d.topic!==topic)return;
      if(d.event==='phx_reply'&&d.payload&&d.payload.status==='ok'&&!n.ok){n.ok=true;n.tries=0;const r=regs();n.send(Object.keys(r).length?{q:1,r}:{q:1});tell()}
      else if(d.event==='broadcast'&&d.payload&&d.payload.event==='sync')hear(d.payload.payload);
      else if(d.event==='phx_error'||d.event==='phx_close')ws.close()};
    ws.onclose=()=>{if(n.ws!==ws||n.dead)return;const was=n.ok;n.ok=false;if(was)tell();n.retry=setTimeout(n.up,Math.min(15e3,1000*2**n.tries++))}};
  n.beat=setInterval(()=>{raw('heartbeat',{},'phoenix');if(n.ok&&load(c))n.send({h:hash(regs())})},2e4);n.up()}
addEventListener('online',()=>net&&net.up());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&net){net.tries=0;net.up();if(net.ok){const e=load(net.c);if(e)net.send({q:1,r:e.r})}}});
// Another tab on this device changed an event.
addEventListener('storage',e=>{if(e.key===K)tell()});
// Look for an open room. Gives back 'ok', 'none' (nobody there) or 'offline'.
function join(c){c=String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!CODE.test(c))return Promise.resolve('none');
  if(load(c)){put(c,{room:1});return Promise.resolve('ok')}
  return new Promise(y=>{link(c,1);const n=net,ask=setInterval(()=>n.send({q:1}),2500),end=x=>{clearInterval(ask);clearTimeout(t);y(x)},t=setTimeout(()=>{const ok=n.ok;if(net===n)unlink();end(ok?'none':'offline')},9e3);n.joining=()=>end('ok')})}

/* ---------- inside a game ---------- */
const at=(c,m)=>{const e=load(c),v=e&&view(e);return v?{v,m:v.ms.find(x=>x.id===m)}:{}};
const page=c=>`../tournament/?e=${c}`,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// The match this page was opened to play (?match=CODE.0-1), if it's still waiting for a game. Players swap sides each game.
function next(sport){const q=(new URLSearchParams(location.search).get('match')||'').split('.');if(q.length!==2||!CODE.test(q[0]))return null;const {v,m}=at(q[0],q[1]);if(!m||!m.a||!m.b||m.w||v.meta.sport!==sport)return null;
  const n=m.wa+m.wb,p=n%2?[m.b,m.a]:[m.a,m.b];return{e:q[0],m:m.id,p,names:p.map(x=>v.P[x]),len:v.meta.len,lenT:LEN[sport].find(l=>l[0]===v.meta.len)[1],n:n+1,v,x:m}}
const css=`.mtb{margin:0 0 16px;padding:12px 14px;border:2px solid currentColor;border-radius:12px;text-align:left}.mtb b{display:block;font-size:19px;line-height:1.25}.mtb span{display:block;margin-top:2px}.mtb a,.mtl{display:inline-flex;align-items:center;min-height:44px;color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:4px}body.mt .nomt{display:none!important}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));
// Goes at the top of a sport's setup screen: the match being played, or the way in to tournaments.
function banner(sport){const n=next(sport);document.body.classList.toggle('mt',!!n);if(!n)return `<a class="mtl nomt" href="../tournament/?s=${sport}">Series or tournament</a>`;
  link(n.e);const {v,x}=n,t=v.meta.kind==='tour'?`${v.meta.name}, ${roundName(v,x.r).toLowerCase().replace(/s$/,'')}`:'';
  return `<div class="mtb"><b>${esc(n.names[0])} vs ${esc(n.names[1])}</b><span>${t?esc(t)+'. ':''}${x.bo>1?`${word(sport)} ${n.n}, best of ${x.bo}. ${lead(v,x)?esc(lead(v,x)).replace('–','\u2060–\u2060')+'. ':''}`:''}${n.lenT}.</span><a href="${page(n.e)}">Back to the ${v.meta.kind==='tour'?'bracket':'series'}</a></div>`}
// A new game that belongs to a match remembers which one.
function stamp(S,sport){const n=next(sport);if(!n)return;const p=S.names.map(x=>n.p[n.names.findIndex(y=>key(y)===key(x))]);if(p.length===2&&p[0]&&p[1]&&p[0]!==p[1]){S.mt={e:n.e,m:n.m,p};sync(S,sport)}}
// Called whenever a game is saved: passes on the score, records the result, and takes it back if the ending is undone.
function sync(S,sport){if(!S||!S.mt)return;const {e:c,m,p}=S.mt,e=load(c);if(!e)return;link(c);
  const v=k=>Object.hasOwn(e.r,k)?e.r[k][2]:null,gk=`g${m}|${S.gid||S.id}`,lk='l'+m,g=v(gk),l=v(lk),ch={},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),s=S.score.map(Number);
  if(S.phase==='over'){const w=/^(boxing|golf|casino)$/.test(sport)?S.win:s[0]>s[1]?0:1,t=sport==='boxing'&&S.how!=='DEC'?`${S.how==='KO'?'KO':'TKO'}, round ${S.rd}`:sport==='golf'&&S.po?'playoff':'';
    if(!g||g.w!==p[w]||!same(g.s,s))ch[gk]={a:p[0],b:p[1],w:p[w],s,t,at:g?g.at:Date.now()};if(l&&l.d===dev)ch[lk]=null}
  else{if(g)ch[gk]=null;if(!l||l.d!==dev||l.a!==p[0]||!same(l.s,s))ch[lk]={d:dev,a:p[0],s}}
  if(Object.keys(ch).length)put(c,ch)}
// The way back to the bracket once a game ends. cls and tag fit each sport's own buttons.
const back=(S,cls='pri')=>{const e=S&&S.mt&&load(S.mt.e),v=e&&view(e);if(!v)return'';const m=v.ms.find(x=>x.id===S.mt.m);return `<button class="${cls}" data-a="mt">${m&&!m.w&&m.bo>1?`On to ${word(v.meta.sport).toLowerCase()} ${m.wa+m.wb+1}`:v.meta.kind==='tour'?'Back to the bracket':'See the series'}</button>`};
const go=S=>{location.href=page(S.mt.e)};
// The game was cleared: this device isn't playing the match any more.
function leave(S){if(!S||!S.mt||!load(S.mt.e))return false;const {v,m}=at(S.mt.e,S.mt.m);if(m&&m.live&&m.live.d===dev)put(S.mt.e,{['l'+m.id]:null});go(S);return true}

// The team (or boxer) someone used last time, so it follows them when they change sides.
const pickOf=(H,f,n)=>{for(const g of H.slice().sort((a,b)=>b.at-a.at)){const i=g.names.findIndex((x,t)=>key(x)===key(n)&&!(g.cpu&&g.cpu.t===t));if(i>=0)return (g[f]||[])[i]||''}return''};

window.MT={pickOf,dev,LEN,BO,MAXP,CODE,PRE,word,all,load,view,put,create,addPlayer,drop,join,link,unlink,roundName,lead,next,banner,stamp,sync,back,go,leave,
  on:f=>subs.add(f),online:()=>!!(net&&net.ok),newId:rid,
  // Events from a backup file. Gives back how many are new here.
  takeIn(o){let n=0;if(o&&typeof o==='object')for(const c of Object.keys(o).slice(0,200)){if(!CODE.test(c)||!o[c]||!o[c].r)continue;const had=load(c),e=had||{code:c,r:{}};if(mergeInto(e,o[c].r)&&e.r.meta){keep(e);if(!had)n++}}return n}};
}
