const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=+process.env.PORT||80;
const DATA=process.env.DATA_DIR||path.join(__dirname,'data');
try{fs.mkdirSync(DATA,{recursive:true})}catch(e){}
const DBF=path.join(DATA,'league.json');
let DB={players:{},feed:[],games:{}};
try{const j=JSON.parse(fs.readFileSync(DBF,'utf8'));if(j&&typeof j==='object')DB=Object.assign(DB,j)}catch(e){}
let dirty=false;
const save=()=>{dirty=true};
setInterval(()=>{if(!dirty)return;dirty=false;const tmp=DBF+'.tmp';fs.writeFile(tmp,JSON.stringify(DB),e=>{if(!e)fs.rename(tmp,DBF,()=>{})})},3000);
const page=()=>fs.readFileSync(path.join(__dirname,'..','index.html'));
const online=new Map(),lobbies=new Map(),hits=new Map();
const pidOf=k=>crypto.createHash('sha256').update('pf:'+k).digest('hex').slice(0,12);
const keyOk=k=>typeof k==='string'&&/^[A-Za-z0-9]{24}$/.test(k);
const cleanName=n=>String(n||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,16);
const pub=(pid,p)=>({pid,name:p.name,r:Math.round(p.r),w:p.w,l:p.l,gp:p.gp,pf:p.pf,pa:p.pa});
const send=(s,code,o)=>{s.writeHead(code,{'content-type':'application/json','cache-control':'no-store'});s.end(JSON.stringify(o))};
function limited(ip){const now=Date.now();let h=hits.get(ip);if(!h||now-h.t>10000){h={t:now,n:0};hits.set(ip,h)}return ++h.n>80}
function body(q,cb){let d='';q.on('data',c=>{d+=c;if(d.length>8192){q.destroy()}});q.on('end',()=>{let j=null;try{j=JSON.parse(d)}catch(e){}cb(j&&typeof j==='object'?j:{})})}
const isOnline=(pid,ms)=>{const t=online.get(pid);return t&&Date.now()-t<(ms||45000)};
function onlineList(){const out=[];for(const [pid,t] of online){if(Date.now()-t>45000){online.delete(pid);continue}const p=DB.players[pid];if(p)out.push({name:p.name,r:Math.round(p.r)})}return out.sort((a,b)=>b.r-a.r)}
function gameList(){const out=[];for(const [code,g] of lobbies){if(Date.now()-g.ts>10000){lobbies.delete(code);continue}if(!g.priv&&g.players<6)out.push({code,host:g.host,mode:g.mode,players:g.players})}return out.slice(0,20)}
function api(u,j,s){
const k=j.key,pid=keyOk(k)?pidOf(k):null,p=pid?DB.players[pid]:null;
if(u==='/api/hello'){if(!pid)return send(s,400,{error:'key'});
if(j.name!==undefined){const n=cleanName(j.name);if(n.length<3)return send(s,400,{error:'name'});const lower=n.toLowerCase();for(const [id,q] of Object.entries(DB.players))if(id!==pid&&q.name.toLowerCase()===lower)return send(s,409,{error:'taken'});
if(p)p.name=n;else DB.players[pid]={name:n,r:1000,w:0,l:0,gp:0,pf:0,pa:0,at:Date.now()};save()}
const q=DB.players[pid];if(!q)return send(s,404,{error:'unknown'});online.set(pid,Date.now());return send(s,200,pub(pid,q))}
if(!p)return send(s,401,{error:'hello first'});
online.set(pid,Date.now());
if(u==='/api/ping')return send(s,200,{online:onlineList().length});
if(u==='/api/lobby')return send(s,200,{online:onlineList(),games:gameList(),feed:DB.feed.slice(0,10)});
if(u==='/api/game'){const code=String(j.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(code.length!==4)return send(s,400,{error:'code'});const g=lobbies.get(code);
if(j.started){if(g&&g.pid===pid)lobbies.delete(code);return send(s,200,{ok:true})}
if(g&&g.pid!==pid)return send(s,409,{error:'code'});
lobbies.set(code,{pid,host:p.name,mode:+j.mode===3?3:7,players:Math.max(1,Math.min(6,Math.round(+j.players||1))),priv:!!j.private,ts:Date.now()});return send(s,200,{ok:true})}
if(u==='/api/board'){const all=Object.entries(DB.players).filter(([,q])=>q.gp>0).sort((a,b)=>b[1].r-a[1].r);const top=all.slice(0,50).map(([id,q])=>pub(id,q));const i=all.findIndex(([id])=>id===pid);return send(s,200,{top,me:Object.assign(pub(pid,p),{rank:i>=0?i+1:0}),feed:DB.feed.slice(0,10)})}
if(u==='/api/result'){
const gid=String(j.gid||'');if(!/^[A-Z0-9-]{8,24}$/.test(gid)||DB.games[gid])return send(s,409,{error:'gid'});
const H=Array.isArray(j.H)?j.H.map(String):[],A=Array.isArray(j.A)?j.A.map(String):[];
if(!H.length||!A.length||H.length>6||A.length>6)return send(s,400,{error:'teams'});
const all=[...H,...A];if(new Set(all).size!==all.length||!all.includes(pid))return send(s,400,{error:'teams'});
if(!all.every(id=>DB.players[id]&&isOnline(id,180000)))return send(s,400,{error:'players'});
const sH=Math.round(+j.sH),sA=Math.round(+j.sA);if(!(sH>=0&&sH<=200&&sA>=0&&sA<=200))return send(s,400,{error:'score'});
const avg=ids=>ids.reduce((t,id)=>t+DB.players[id].r,0)/ids.length,Ra=avg(H),Rb=avg(A),Ea=1/(1+Math.pow(10,(Rb-Ra)/400)),Sa=sH>sA?1:sH<sA?0:.5,K=32,dA=K*(Sa-Ea);
const apply=(ids,d,me,op,win)=>{for(const id of ids){const q=DB.players[id];q.r=Math.max(100,q.r+d);q.gp++;q.pf+=me;q.pa+=op;if(win===1)q.w++;else if(win===0)q.l++}};
apply(H,dA,sH,sA,Sa===1?1:Sa===0?0:-1);apply(A,-dA,sA,sH,Sa===0?1:Sa===1?0:-1);
DB.games[gid]=Date.now();for(const [g,t] of Object.entries(DB.games))if(Date.now()-t>2*864e5)delete DB.games[g];
DB.feed.unshift({ts:Date.now(),h:H.map(id=>DB.players[id].name),a:A.map(id=>DB.players[id].name),sH,sA});DB.feed=DB.feed.slice(0,30);save();
return send(s,200,{ok:true,delta:Math.round(dA)})}
send(s,404,{error:'not found'})}
const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];
if(u==='/'||u==='/index.html'){s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});s.end(page());return}
if(u==='/health'){s.writeHead(200,{'content-type':'text/plain'});s.end('ok');return}
if(u.startsWith('/api/')){if(q.method!=='POST')return send(s,405,{error:'POST'});const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'');if(limited(ip))return send(s,429,{error:'slow down'});body(q,j=>{try{api(u,j,s)}catch(e){send(s,500,{error:'server'})}});return}
s.writeHead(404);s.end()});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:16384});
const rooms=new Map();let n=0;
const wsend=(ws,o)=>{if(ws.readyState===1)ws.send(typeof o==='string'?o:JSON.stringify(o))};
function leave(ws){if(!ws.room)return;const r=rooms.get(ws.room);if(r){r.delete(ws);const out=JSON.stringify({t:'left',peer:ws.id});for(const o of r)wsend(o,out);if(!r.size)rooms.delete(ws.room)}ws.room=null}
wss.on('connection',ws=>{
ws.id='p'+(++n).toString(36)+Math.random().toString(36).slice(2,8);ws.room=null;ws.pres={};ws.alive=true;ws.cnt=0;ws.win=Date.now();
wsend(ws,{t:'hello',peer:ws.id});
ws.on('pong',()=>{ws.alive=true});
ws.on('message',buf=>{
const now=Date.now();if(now-ws.win>1000){ws.win=now;ws.cnt=0}if(++ws.cnt>90)return;
let m;try{m=JSON.parse(buf)}catch(e){return}if(!m||typeof m!=='object')return;
if(m.t==='join'&&typeof m.room==='string'&&/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(m.room)){leave(ws);let r=rooms.get(m.room);if(!r){r=new Set();rooms.set(m.room,r)}if(r.size>=12){wsend(ws,{t:'full'});return}ws.room=m.room;r.add(ws);for(const o of r)if(o!==ws)wsend(ws,{t:'p',peer:o.id,presence:o.pres});wsend(ws,{t:'joined',room:m.room})}
else if(m.t==='p'&&ws.room&&m.presence&&typeof m.presence==='object'){if(JSON.stringify(m.presence).length>8192)return;ws.pres=m.presence;const out=JSON.stringify({t:'p',peer:ws.id,presence:m.presence});for(const o of rooms.get(ws.room)||[])if(o!==ws)wsend(o,out)}
else if(m.t==='leave')leave(ws);
});
ws.on('close',()=>leave(ws));
});
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue}ws.alive=false;try{ws.ping()}catch(e){}}},15000);
setInterval(()=>{const t=Date.now();for(const [ip,h] of hits)if(t-h.t>60000)hits.delete(ip)},60000);
srv.listen(PORT,process.env.HOST||'0.0.0.0',()=>console.log('pickup football listening on '+PORT));
