const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");
const app = express(), server = http.createServer(app), io = new Server(server);
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data.json");
const WEBHOOK_TOKEN = process.env.AZKAA_WEBHOOK_TOKEN || "GANTI_TOKEN_WEBHOOK_INI";
const blank = () => ({ id: Date.now()+Math.random(), name:"", display:"", pay:"", points:0, absent:false, history:[] });
function load(){
  try { const d=JSON.parse(fs.readFileSync(DATA,"utf8")); if(Array.isArray(d.players)){ while(d.players.length<20)d.players.push(blank()); d.players=d.players.slice(0,20); return d; } } catch(e){}
  return {title:"AZKAA GALATAMA", map:"", start:"", pointBin:0, players:Array.from({length:20},blank)};
}
let state=load();
function save(){fs.writeFileSync(DATA,JSON.stringify(state,null,2));}
function publish(){save();io.emit("state",state);}
app.use(express.json()); app.use(express.static(path.join(__dirname,"public")));
app.get("/api/state",(req,res)=>res.json(state));
app.patch("/api/player/:i",(req,res)=>{
 const i=Number(req.params.i); if(!Number.isInteger(i)||i<0||i>=20)return res.status(400).json({error:"Nomor peserta tidak valid"});
 const p=state.players[i], b=req.body||{};
 for(const k of ["name","display","pay","absent"]) if(k in b)p[k]=k==="absent"?!!b[k]:String(b[k]).slice(0,80);
 if("points" in b)p.points=Math.max(0,Math.floor(Number(b.points)||0));
 if(b.delta){const delta=Math.trunc(Number(b.delta));if(Number.isFinite(delta)){p.points=Math.max(0,p.points+delta);p.history.unshift({at:new Date().toISOString(),delta,reason:String(b.reason||"Perubahan poin")});p.history=p.history.slice(0,30);}}
 publish();res.json(state);
});
app.patch("/api/meta",(req,res)=>{for(const k of ["title","map","start"])if(k in req.body)state[k]=String(req.body[k]).slice(0,100);if("pointBin" in req.body)state.pointBin=Math.max(0,Number(req.body.pointBin)||0);publish();res.json(state);});
app.post("/api/reset",(req,res)=>{state.players=Array.from({length:20},blank);state.pointBin=0;publish();res.json(state);});
// Receiver for a legitimate/authorized event feed. This does NOT connect to Fish It by itself.
app.post("/api/webhook/secret",(req,res)=>{
 const token=req.get("x-azkaa-token");
 if(!WEBHOOK_TOKEN || WEBHOOK_TOKEN==="GANTI_TOKEN_WEBHOOK_INI" || token!==WEBHOOK_TOKEN)return res.status(401).json({error:"Webhook token belum dikonfigurasi atau tidak cocok"});
 const username=String(req.body.username||"").trim().toLowerCase();
 const count=Math.max(1,Math.min(100,Math.floor(Number(req.body.count)||1)));
 const p=state.players.find(x=>x.name.trim().toLowerCase()===username);
 if(!username||!p)return res.status(404).json({error:"Username tidak ditemukan di 20 slot peserta"});
 p.points+=count;p.history.unshift({at:new Date().toISOString(),delta:count,reason:"Secret otomatis (webhook)"});p.history=p.history.slice(0,30);publish();res.json({ok:true,username:p.name,added:count,points:p.points});
});
app.get("/admin",(req,res)=>res.sendFile(path.join(__dirname,"public","admin.html")));
app.get("/overlay",(req,res)=>res.sendFile(path.join(__dirname,"public","overlay.html")));
io.on("connection",s=>s.emit("state",state));
server.listen(PORT,()=>console.log(`AZKAA GALATAMA V3 berjalan di http://localhost:${PORT}`));