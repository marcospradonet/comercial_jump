import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync,readFileSync } from "node:fs";
import { resolve,dirname } from "node:path";
const dbfile=resolve(process.env.DB_PATH||"./data/comercial_jump.sqlite");mkdirSync(dirname(dbfile),{recursive:true});
const db=new DatabaseSync(dbfile);
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY,name TEXT,uf TEXT,segment TEXT,tier TEXT,value REAL,offer TEXT,stage TEXT DEFAULT 'Mapeada',prob INTEGER DEFAULT 0,owner TEXT DEFAULT '',next TEXT DEFAULT '',notes TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS forecast(id INTEGER PRIMARY KEY,line TEXT,year INTEGER,value REAL,UNIQUE(line,year));
CREATE TABLE IF NOT EXISTS checklist(id INTEGER PRIMARY KEY,title TEXT,done INTEGER DEFAULT 0);`);
const names=[
["Grupo José Alves","GO","Indústria","A",2.5,"Dados, IA, FinOps e integração"],
["Grupo Piracanjuba","GO","Indústria","A",2.5,"Analytics, IA industrial e logística"],
["Grupo NC / EMS","GO","Farmacêutica","A",2.5,"Governança, Cloud e IA"],
["Teuto","GO","Farmacêutica","A",2,"Dados, automação e rastreabilidade"],
["Cargill","GO","Agro","A",2,"Dados, logística e IA"],
["COMIGO","GO","Agro","A",2,"Plataforma de dados e IA"],
["Equatorial Goiás","GO","Energia","A",2.5,"FinOps, dados e automação"],
["Grupo SAGA","GO","Automotivo","A",1.5,"CRM, IA comercial e analytics"],
["Grupo Flamboyant","GO","Varejo","A",1,"Inteligência comercial e IA"],
["Grupo Rio Vermelho","GO","Distribuição","A",1,"Logística e previsão de demanda"],
["Jalles","GO","Bioenergia","A",2,"IA industrial, dados e ESG"],
["Boa Safra","GO","Agro","A",1.5,"IA, previsão de demanda e dados"],
["Caramuru Alimentos","GO","Agroindústria","B",1.5,"Dados e logística"],
["Grupo Conceito","GO","Agro","B",1,"Analytics e IA"],
["Grupo Cereal","GO","Agro","B",0.8,"Integração e dados"],
["São Salvador Alimentos","GO","Alimentos","B",1.5,"IA industrial e analytics"],
["Cristal Alimentos","GO","Alimentos","B",0.8,"Demanda e distribuição"],
["Grupo Fujioka","GO","Varejo","B",1,"IA comercial e omnichannel"],
["Novo Mundo","GO","Varejo","B",1,"Dados, CRM e automação"],
["Grupo Tropical","GO","Varejo","B",0.7,"Analytics e automação"],
["Sistema FIEG","GO","Educação e Sistema S","B",1.5,"Cloud, FinOps e IA"],
["Agir Saúde","GO","Saúde","B",1.2,"Dados, IA e governança"],
["Unimed Goiânia","GO","Saúde","B",1,"Analytics e auditoria inteligente"],
["Saneago","GO","Saneamento","B",1.5,"Dados, IA e eficiência operacional"],
["Banco do Brasil","DF","Financeiro","A",3,"IA, engenharia de dados e squads"],
["Caixa Econômica Federal","DF","Financeiro","A",2.5,"Modernização, IA e governança"],
["BRB","DF","Financeiro","A",2,"Dados, IA, Cloud e squads"],
["BB Seguridade","DF","Seguros","A",1.5,"Analytics, IA e automação"],
["CNP Seguradora","DF","Seguros","A",1.5,"IA e inteligência de risco"],
["Sebrae Nacional","DF","Educação e Sistema S","A",1.5,"FinOps, IA e dados"],
["Gran Cursos","DF","Educação e Sistema S","A",1.5,"Cloud, FinOps e IA educacional"],
["Grupo Paulo Octávio","DF","Imobiliário","A",1,"Dados e inteligência comercial"],
["CNI","DF","Educação e Sistema S","B",1.2,"Dados, IA e governança"],
["SENAI Nacional","DF","Educação e Sistema S","B",1,"IA e plataformas digitais"],
["Sicoob","DF","Financeiro","B",1.5,"Dados, IA e Professional Services"],
["Grupo Sabin","DF","Saúde","B",1.2,"Analytics e automação"],
["Grupo Pereira","DF","Varejo","B",1,"Inteligência comercial e logística"],
["Grupo Beiramar","DF","Imobiliário","B",0.6,"IA comercial e CRM"],
["Caesb","DF","Saneamento","B",1.5,"Dados e eficiência operacional"],
["Grupo UBEC","DF","Educação e Sistema S","B",1,"IA educacional e Cloud"]
];
if(!db.prepare("SELECT COUNT(*) n FROM accounts").get().n){const q=db.prepare("INSERT INTO accounts(name,uf,segment,tier,value,offer,next) VALUES(?,?,?,?,?,?,?)");for(const a of names)q.run(...a,"Validar decisores e agendar discovery");}
const plans=[["Dados e Analytics",1.5,3],["Inteligência Artificial",1.2,2.5],["Cloud e FinOps",1.1,2],["Soluções proprietárias",0.9,1.5],["Professional Services",1.2,2.5],["Managed Services",0.7,1.8],["Integração e automação",0.4,0.7]];
if(!db.prepare("SELECT COUNT(*) n FROM forecast").get().n){const q=db.prepare("INSERT INTO forecast(line,year,value) VALUES(?,?,?)");for(const [x,a,b] of plans){q.run(x,2027,a);q.run(x,2028,b)}}
if(!db.prepare("SELECT COUNT(*) n FROM checklist").get().n){const q=db.prepare("INSERT INTO checklist(title) VALUES(?)");for(const a of ["Validar carteira e portfólio","Mapear stakeholders","Preparar materiais por segmento","Agendar workshops","Qualificar oportunidades","Revisar propostas e margens"])q.run(a)}
const respond=(res,code,body)=>{res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(body))};
async function body(req){let s="";for await(const chunk of req){s+=chunk;if(s.length>64000)throw Error("Payload muito grande")}try{return JSON.parse(s)}catch{throw Error("JSON inválido")}}
const stages=["Mapeada","Discovery","Qualificada","Proposta","Negociação","Ganha","Perdida"];
const app=http.createServer(async(req,res)=>{try{const u=new URL(req.url,"http://localhost"),p=u.pathname;
if(req.method==="GET"&&p==="/api/health")return respond(res,200,{status:"ok",database:"sqlite"});
if(req.method==="GET"&&p==="/api/accounts"){let a=db.prepare("SELECT * FROM accounts ORDER BY uf,tier,name").all();for(const k of ["uf","segment","tier","stage"]){const v=u.searchParams.get(k);if(v)a=a.filter(x=>x[k]===v)}const q=u.searchParams.get("q")?.toLowerCase();if(q)a=a.filter(x=>(x.name+" "+x.offer).toLowerCase().includes(q));return respond(res,200,a)}
if(req.method==="GET"&&p==="/api/forecast")return respond(res,200,db.prepare("SELECT * FROM forecast ORDER BY line,year").all());
if(req.method==="GET"&&p==="/api/checklist")return respond(res,200,db.prepare("SELECT * FROM checklist").all());
if(req.method==="GET"&&p==="/api/dashboard"){const a=db.prepare("SELECT * FROM accounts").all(),f=db.prepare("SELECT * FROM forecast").all();const sum=v=>v.reduce((s,x)=>s+x.value,0);const open=a.filter(x=>!["Ganha","Perdida"].includes(x.stage));return respond(res,200,{count:a.length,total:sum(a),regions:["GO","DF"].map(uf=>({uf,count:a.filter(x=>x.uf===uf).length,value:sum(a.filter(x=>x.uf===uf))})),stages:stages.map(stage=>({stage,count:a.filter(x=>x.stage===stage).length,value:sum(a.filter(x=>x.stage===stage))})),open:sum(open),qualified:sum(open.filter(x=>["Qualificada","Proposta","Negociação"].includes(x.stage))),weighted:open.reduce((s,x)=>s+x.value*x.prob/100,0),won:sum(a.filter(x=>x.stage==="Ganha")),targets:[2027,2028].map(year=>({year,value:sum(f.filter(x=>x.year===year))}))})}
let m=p.match(/^\/api\/(accounts|forecast|checklist)\/(\d+)$/);
if(req.method==="PATCH"&&m){const [_,table,id]=m,v=await body(req);if(!v||typeof v!=="object"||Array.isArray(v))return respond(res,400,{error:"JSON inválido"});const old=db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(Number(id));if(!old)return respond(res,404,{error:"Registro inexistente"});
if(table==="accounts"){const allowed=["value","stage","prob","owner","next","notes"];if(Object.keys(v).some(k=>!allowed.includes(k)))return respond(res,400,{error:"Campo inválido"});const x={...old,...v};if(x.stage==="Ganha")x.prob=100;if(x.stage==="Perdida")x.prob=0;if(!Number.isFinite(x.value)||x.value<0||!Number.isInteger(x.prob)||x.prob<0||x.prob>100||!stages.includes(x.stage)||["owner","next","notes"].some(k=>typeof x[k]!=="string"||x[k].length>10000))return respond(res,400,{error:"Dados inválidos"});db.prepare("UPDATE accounts SET value=?,stage=?,prob=?,owner=?,next=?,notes=? WHERE id=?").run(x.value,x.stage,x.prob,x.owner,x.next,x.notes,Number(id))}
if(table==="forecast"){if(Object.keys(v).some(k=>k!=="value")||!Number.isFinite(v.value)||v.value<0)return respond(res,400,{error:"Meta inválida"});db.prepare("UPDATE forecast SET value=? WHERE id=?").run(v.value,Number(id))}
if(table==="checklist"){if(Object.keys(v).some(k=>k!=="done")||typeof v.done!=="boolean")return respond(res,400,{error:"Status inválido"});db.prepare("UPDATE checklist SET done=? WHERE id=?").run(v.done?1:0,Number(id))}
return respond(res,200,db.prepare(`SELECT * FROM ${table} WHERE id=?`).get(Number(id)))}
if(req.method==="GET"&&p==="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});return res.end(readFileSync(new URL("./public/index.html",import.meta.url)));}
return respond(res,404,{error:"Não encontrado"});
}catch(e){return respond(res,400,{error:e.message})}});
const port=Number(process.env.PORT||3000),host=process.env.HOST||"127.0.0.1";app.listen(port,host,()=>console.log(`Jump Comercial: http://${host}:${port}`));