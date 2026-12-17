const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORT=+process.env.PORT||80;
const page=()=>fs.readFileSync(path.join(__dirname,'..','index.html'));
const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/'||u==='/index.html'){s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});s.end(page())}else if(u==='/health'){s.writeHead(200,{'content-type':'text/plain'});s.end('ok')}else{s.writeHead(404);s.end()}});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:16384});
const rooms=new Map();let n=0;
const send=(ws,o)=>{if(ws.readyState===1)ws.send(typeof o==='string'?o:JSON.stringify(o))};
function leave(ws){if(!ws.room)return;const r=rooms.get(ws.room);if(r){r.delete(ws);const out=JSON.stringify({t:'left',peer:ws.id});for(const o of r)send(o,out);if(!r.size)rooms.delete(ws.room)}ws.room=null}
wss.on('connection',ws=>{
ws.id='p'+(++n).toString(36)+Math.random().toString(36).slice(2,8);ws.room=null;ws.pres={};ws.alive=true;ws.cnt=0;ws.win=Date.now();
send(ws,{t:'hello',peer:ws.id});
ws.on('pong',()=>{ws.alive=true});
ws.on('message',buf=>{
const now=Date.now();if(now-ws.win>1000){ws.win=now;ws.cnt=0}if(++ws.cnt>90)return;
let m;try{m=JSON.parse(buf)}catch(e){return}if(!m||typeof m!=='object')return;
if(m.t==='join'&&typeof m.room==='string'&&/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(m.room)){leave(ws);let r=rooms.get(m.room);if(!r){r=new Set();rooms.set(m.room,r)}if(r.size>=12){send(ws,{t:'full'});return}ws.room=m.room;r.add(ws);for(const o of r)if(o!==ws)send(ws,{t:'p',peer:o.id,presence:o.pres});send(ws,{t:'joined',room:m.room})}
else if(m.t==='p'&&ws.room&&m.presence&&typeof m.presence==='object'){if(JSON.stringify(m.presence).length>8192)return;ws.pres=m.presence;const out=JSON.stringify({t:'p',peer:ws.id,presence:m.presence});for(const o of rooms.get(ws.room)||[])if(o!==ws)send(o,out)}
else if(m.t==='leave')leave(ws);
});
ws.on('close',()=>leave(ws));
});
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue}ws.alive=false;try{ws.ping()}catch(e){}}},15000);
srv.listen(PORT,()=>console.log('pickup football listening on '+PORT));
