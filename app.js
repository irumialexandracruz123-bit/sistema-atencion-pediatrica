const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KEY="pedi_demo_v1";let mem=null;
const seed=()=>({pac:[{id:1,dni:"70123456",nom:"Lucía",ape:"Quispe Rojas",nac:"2022-03-14",sexo:"F",a:{dni:"41234567",nom:"Rosa Rojas",par:"Madre",tel:"987654321"}}],
 cit:[],tri:{},ate:{},n:{p:2,c:1}});
function load(){try{const r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return mem||seed()}
function save(){mem=db;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
let db=load();
const PED=[{id:1,n:"Dra. Ana Torres",s:"Neonatología"},{id:2,n:"Dr. Luis Medina",s:"Pediatría general"},{id:3,n:"Dra. Carla Núñez",s:"Neumología pediátrica"}];
const DX=[["J00","Rinofaringitis aguda"],["J03","Amigdalitis aguda"],["A09","Diarrea y gastroenteritis"],["J20","Bronquitis aguda"],["Z00.1","Control de salud del niño"],["L20","Dermatitis atópica"]];
const MED=["Paracetamol jarabe","Ibuprofeno suspensión","Amoxicilina suspensión","Salbutamol inhalador","Suero de rehidratación oral"];
const HORAS=["08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30"];
const USERS={admision:["Personal de admisión","admision",["pac","cit"]],enfermeria:["Enfermería","enfermeria",["tri"]],pediatra:["Pediatra","pediatra",["ate","his"]],jefe:["Jefe del servicio","jefe",["his","rep"]],admin:["Administrador","admin",["usr"]]};
const CLAVES={admision:"adm2026",enfermeria:"enf2026",pediatra:"ped2026",jefe:"jef2026",admin:"adm1n2026"};
const TITULO={pac:"Pacientes",cit:"Citas",tri:"Triaje",ate:"Consulta",his:"Historial",rep:"Reportes",usr:"Usuarios"};
let user=null,view=null,flash=null,tmp={};
const hoy=()=>new Date().toISOString().slice(0,10);
function edad(n){const a=new Date(n),b=new Date();let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;return m<24?m+" meses":Math.floor(m/12)+" años"}
const pac=id=>db.pac.find(p=>p.id==id)||{};
const ped=id=>PED.find(p=>p.id==id)||{};
const busy=(pe,f,h)=>db.cit.some(c=>c.ped==pe&&c.fecha==f&&c.hora==h&&(c.estado=="Programada"||c.estado=="Atendida"));
function go(v){view=v;flash=null;draw()}
function say(t,ok=true){flash={t,ok};draw()}
function draw(){
 if(!user){$("#app").innerHTML=`<main class="login"><div class="card"><h2>Atención pediátrica</h2><p class="mut">Consulta externa. Ingresa con tu usuario.</p>
 <form id="f"><label>Usuario<select id="u">${Object.keys(USERS).map(k=>`<option value="${k}">${USERS[k][0]} (${k})</option>`).join("")}</select></label>
 <label style="margin-top:10px">Contraseña<input id="pw" type="password"></label>
 ${flash?`<div class="msg err">${esc(flash.t)}</div>`:""}<div class="row"><button class="btn">Ingresar</button></div></form>
 </div></main>`;
  $("#f").onsubmit=e=>{e.preventDefault();if($("#pw").value!==CLAVES[$("#u").value]){flash={t:"Contraseña incorrecta. Revisa e intenta de nuevo.",ok:false};return draw()}
   user=$("#u").value;view=USERS[user][2][0];flash=null;draw()};return}
 const mods=USERS[user][2];
 $("#app").innerHTML=`<header><h1>Atención pediátrica · ${esc(USERS[user][0])}</h1><button class="btn alt" style="color:#fff;border-color:#fff" id="out">Cerrar sesión</button></header>
 <nav>${mods.map(m=>`<button class="${m==view?"on":""}" data-v="${m}">${TITULO[m]}</button>`).join("")}</nav>
 <main>${flash?`<div class="msg ${flash.ok?"ok":"err"}">${esc(flash.t)}</div>`:""}${V[view]()}</main>`;
 $("#out").onclick=()=>{user=null;flash=null;draw()};
 document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));
 (B[view]||(()=>{}))();
}
const V={};const B={};
// ---- Pacientes
V.pac=()=>`<h2>Pacientes y apoderados</h2><div class="card"><h3>Registrar paciente</h3><form id="fp"><div class="grid">
 <label>DNI del paciente<input name="dni" maxlength="8" required></label><label>Nombres<input name="nom" required></label><label>Apellidos<input name="ape" required></label>
 <label>Fecha de nacimiento<input type="date" name="nac" max="${hoy()}" required></label><label>Sexo<select name="sexo"><option>F</option><option>M</option></select></label></div>
 <h3 style="margin-top:14px">Apoderado responsable</h3><div class="grid"><label>DNI<input name="adni" maxlength="8" required></label><label>Nombres y apellidos<input name="anom" required></label>
 <label>Parentesco<input name="apar" required></label><label>Teléfono<input name="atel"></label></div><div class="row"><button class="btn">Registrar paciente</button></div></form></div>
 <div class="card"><h3>Buscar</h3><input id="q" placeholder="DNI o apellidos" value="${esc(tmp.q||"")}"><div class="tw" id="lp" style="margin-top:10px"></div></div>`;
B.pac=()=>{
 $("#fp").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
  if(!/^\d{8}$/.test(d.dni)||!/^\d{8}$/.test(d.adni))return say("El DNI debe tener 8 dígitos.",false);
  if(db.pac.some(p=>p.dni==d.dni))return say("Ya existe un paciente con ese DNI.",false);
  db.pac.push({id:db.n.p++,dni:d.dni,nom:d.nom,ape:d.ape,nac:d.nac,sexo:d.sexo,a:{dni:d.adni,nom:d.anom,par:d.apar,tel:d.atel}});save();say("Paciente registrado.")};
 const L=()=>{const q=($("#q").value||"").toLowerCase();tmp.q=$("#q").value;const r=db.pac.filter(p=>p.dni.includes(q)||(p.ape+" "+p.nom).toLowerCase().includes(q));
  $("#lp").innerHTML=r.length?`<table><tr><th>DNI</th><th>Paciente</th><th>Edad</th><th>Apoderado</th><th>Teléfono</th></tr>${r.map(p=>`<tr><td>${p.dni}</td><td>${esc(p.ape+", "+p.nom)}</td><td>${edad(p.nac)}</td><td>${esc(p.a.nom)} (${esc(p.a.par)})</td><td>${esc(p.a.tel)}</td></tr>`).join("")}</table>`:`<p class="mut">Sin resultados. Registra al paciente arriba.</p>`};
 $("#q").oninput=L;L()};
// ---- Citas
V.cit=()=>{const t=tmp;return `<h2>Citas</h2><div class="card"><h3>Programar cita</h3><div class="grid">
 <label>Paciente<select id="cp">${db.pac.map(p=>`<option value="${p.id}" ${t.cp==p.id?"selected":""}>${esc(p.ape+", "+p.nom)} · ${p.dni}</option>`).join("")}</select></label>
 <label>Pediatra<select id="cd">${PED.map(p=>`<option value="${p.id}" ${t.cd==p.id?"selected":""}>${p.n} · ${p.s}</option>`).join("")}</select></label>
 <label>Fecha<input type="date" id="cf" min="${hoy()}" value="${t.cf||hoy()}"></label></div>
 <p class="mut" style="margin:12px 0 0">Elige un horario libre:</p><div class="slots">${HORAS.map(h=>`<button class="slot ${t.ch==h?"sel":""}" data-h="${h}" ${busy(t.cd||1,t.cf||hoy(),h)?"disabled":""}>${h}</button>`).join("")}</div>
 <div class="row"><button class="btn" id="cg">Confirmar cita</button></div></div>
 <div class="card"><h3>Citas registradas</h3><div class="tw">${db.cit.length?`<table><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Pediatra</th><th>Estado</th><th></th></tr>${db.cit.map(c=>`<tr><td>${c.fecha}</td><td>${c.hora}</td><td>${esc(pac(c.pid).ape)}</td><td>${ped(c.ped).n}</td><td><span class="tag">${c.estado}${c.motivo?" · "+esc(c.motivo):""}</span></td>
 <td>${c.estado=="Programada"?`<button class="btn bad" data-x="${c.id}">Cancelar</button>`:""}</td></tr>`).join("")}</table>`:`<p class="mut">Aún no hay citas. Programa la primera arriba.</p>`}</div></div>`};
B.cit=()=>{
 const sync=()=>{tmp.cp=$("#cp").value;tmp.cd=$("#cd").value;tmp.cf=$("#cf").value};
 ["cp","cd","cf"].forEach(i=>$("#"+i).onchange=()=>{sync();tmp.ch=null;draw()});
 document.querySelectorAll(".slot").forEach(b=>b.onclick=()=>{sync();tmp.ch=b.dataset.h;draw()});
 $("#cg").onclick=()=>{sync();if(!tmp.cp)return say("Primero registra un paciente.",false);if(!tmp.ch)return say("Elige un horario libre.",false);
  if(busy(tmp.cd,tmp.cf,tmp.ch))return say("Ese horario ya fue reservado.",false);
  db.cit.push({id:db.n.c++,pid:+tmp.cp,ped:+tmp.cd,fecha:tmp.cf,hora:tmp.ch,estado:"Programada"});save();tmp.ch=null;say("Cita programada.")};
 document.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const m=prompt("Motivo de la cancelación:");if(!m)return;const c=db.cit.find(c=>c.id==b.dataset.x);c.estado="Cancelada";c.motivo=m;save();say("Cita cancelada. El horario quedó libre.")})};
// ---- Triaje
V.tri=()=>{const L=db.cit.filter(c=>c.estado=="Programada");return `<h2>Triaje</h2><div class="card">${L.length?`<form id="ft"><div class="grid"><label>Cita<select name="c">${L.map(c=>`<option value="${c.id}">${c.fecha} ${c.hora} · ${esc(pac(c.pid).ape)}</option>`).join("")}</select></label>
 <label>Peso (kg)<input name="peso" type="number" step="0.01" required></label><label>Talla (cm)<input name="talla" type="number" step="0.1" required></label><label>Temperatura (°C)<input name="temp" type="number" step="0.1"></label></div>
 <div class="row"><button class="btn">Guardar triaje</button></div></form>`:`<p class="mut">No hay citas programadas. Pide a admisión que registre una.</p>`}</div>
 <div class="card"><h3>Triajes registrados</h3>${Object.keys(db.tri).length?`<div class="tw"><table><tr><th>Paciente</th><th>Peso</th><th>Talla</th><th>Temp.</th></tr>${Object.entries(db.tri).map(([k,t])=>{const c=db.cit.find(c=>c.id==k)||{};return `<tr><td>${esc(pac(c.pid).ape)}</td><td>${t.peso} kg</td><td>${t.talla} cm</td><td>${t.temp||"—"}</td></tr>`}).join("")}</table></div>`:`<p class="mut">Sin triajes todavía.</p>`}</div>`};
B.tri=()=>{const f=$("#ft");if(f)f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));
 if(!(+d.peso>0)||!(+d.talla>0))return say("Peso y talla deben ser mayores que cero.",false);
 db.tri[d.c]={peso:+d.peso,talla:+d.talla,temp:d.temp};save();say("Triaje guardado.")}};
// ---- Consulta (pediatra)
V.ate=()=>{const L=db.cit.filter(c=>c.estado=="Programada");const c=db.cit.find(x=>x.id==tmp.ac);
 const rc=tmp.rec||[];
 return `<h2>Consulta</h2><div class="card"><h3>Citas por atender</h3>${L.length?`<div class="tw"><table><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Triaje</th><th></th></tr>${L.map(x=>`<tr><td>${x.fecha}</td><td>${x.hora}</td><td>${esc(pac(x.pid).ape)}</td><td>${db.tri[x.id]?"Listo":"Falta"}</td><td><button class="btn alt" data-a="${x.id}">Abrir</button></td></tr>`).join("")}</table></div>`:`<p class="mut">No hay citas pendientes.</p>`}</div>
 ${c?`<div class="card"><h3>${esc(pac(c.pid).nom+" "+pac(c.pid).ape)} · ${edad(pac(c.pid).nac)}</h3>
 ${db.tri[c.id]?`<p>Peso <b>${db.tri[c.id].peso} kg</b> · Talla <b>${db.tri[c.id].talla} cm</b></p>`:`<div class="msg err">Falta el triaje. Pide a enfermería que lo registre.</div>`}
 <form id="fa"><label>Motivo de consulta<input name="mot" required></label><div class="grid" style="margin-top:10px"><label>Diagnóstico (CIE-10)<select name="dx">${DX.map(d=>`<option value="${d[0]}">${d[0]} – ${d[1]}</option>`).join("")}</select></label><label>Tratamiento<input name="trat"></label></div>
 <label style="margin-top:10px">Observaciones<textarea name="obs" rows="2"></textarea></label>
 <h3 style="margin-top:14px">Receta</h3>${db.tri[c.id]?`<p class="mut">Peso del paciente para la dosis: ${db.tri[c.id].peso} kg. La dosis la define el pediatra.</p>`:""}
 <div class="grid"><label>Medicamento<select id="rm">${MED.map(m=>`<option>${m}</option>`).join("")}</select></label><label>Dosis<input id="rd"></label><label>Frecuencia<input id="rf"></label><label>Duración<input id="ru"></label></div>
 <div class="row"><button type="button" class="btn alt" id="ra">Agregar medicamento</button></div>
 ${rc.length?`<ul>${rc.map(r=>`<li>${esc(r.m)} · ${esc(r.d)} · ${esc(r.f)} · ${esc(r.u)}</li>`).join("")}</ul>`:""}
 <div class="row"><button class="btn">Guardar atención</button></div></form></div>`:""}`};
B.ate=()=>{document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{tmp.ac=b.dataset.a;tmp.rec=[];draw()});
 const ra=$("#ra");if(ra)ra.onclick=()=>{if(!db.tri[tmp.ac])return say("Registra el peso en el triaje antes de recetar.",false);
  const r={m:$("#rm").value,d:$("#rd").value,f:$("#rf").value,u:$("#ru").value};if(!r.d||!r.f||!r.u)return say("Completa dosis, frecuencia y duración.",false);tmp.rec.push(r);draw()};
 const f=$("#fa");if(f)f.onsubmit=e=>{e.preventDefault();if(!db.tri[tmp.ac])return say("Falta el triaje de esta cita.",false);const d=Object.fromEntries(new FormData(f));
  db.ate[tmp.ac]={mot:d.mot,dx:d.dx,trat:d.trat,obs:d.obs,rec:tmp.rec};db.cit.find(c=>c.id==tmp.ac).estado="Atendida";save();tmp.ac=null;tmp.rec=[];say("Atención registrada. La cita quedó como atendida.")}};
// ---- Historial
V.his=()=>{const p=db.pac.find(x=>x.id==tmp.hp);const cs=p?db.cit.filter(c=>c.pid==p.id&&c.estado=="Atendida"):[];
 return `<h2>Historial clínico</h2><div class="card"><label>Paciente<select id="hp"><option value="">Selecciona…</option>${db.pac.map(x=>`<option value="${x.id}" ${p&&p.id==x.id?"selected":""}>${esc(x.ape+", "+x.nom)} · ${x.dni}</option>`).join("")}</select></label></div>
 ${p?`<div class="card"><h3>${esc(p.nom+" "+p.ape)} · ${edad(p.nac)}</h3><p class="mut">Apoderado: ${esc(p.a.nom)} (${esc(p.a.par)}) · ${esc(p.a.tel)}</p>
 ${cs.length?cs.map(c=>{const a=db.ate[c.id]||{rec:[]},t=db.tri[c.id]||{};return `<div style="border-top:1px solid var(--line);padding:10px 0"><b>${c.fecha} ${c.hora}</b> · ${ped(c.ped).n}<br>Peso ${t.peso||"—"} kg · Talla ${t.talla||"—"} cm<br>Motivo: ${esc(a.mot)} · Dx: ${a.dx}<br>Tratamiento: ${esc(a.trat||"—")}${a.rec.length?`<br>Receta: ${a.rec.map(r=>esc(r.m+" "+r.d+" "+r.f+" por "+r.u)).join("; ")}`:""}</div>`}).join(""):`<p class="mut">Este paciente aún no tiene atenciones.</p>`}</div>`:""}`};
B.his=()=>{$("#hp").onchange=e=>{tmp.hp=e.target.value;draw()}};
// ---- Reportes
V.rep=()=>{const at=db.cit.filter(c=>c.estado=="Atendida");const est={};db.cit.forEach(c=>est[c.estado]=(est[c.estado]||0)+1);
 const bp={};at.forEach(c=>bp[ped(c.ped).n]=(bp[ped(c.ped).n]||0)+1);const dx={};Object.values(db.ate).forEach(a=>dx[a.dx]=(dx[a.dx]||0)+1);
 const bars=o=>Object.keys(o).length?Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div style="display:flex;gap:10px;align-items:center;margin:6px 0"><span style="width:190px">${esc(k)}</span><div class="bar" style="width:${v*40}px"></div><b>${v}</b></div>`).join(""):`<p class="mut">Sin datos todavía.</p>`;
 return `<h2>Reportes</h2><div class="card"><h3>Citas por estado</h3>${bars(est)}</div><div class="card"><h3>Atenciones por pediatra</h3>${bars(bp)}</div><div class="card"><h3>Diagnósticos más frecuentes</h3>${bars(dx)}</div>
 <div class="card"><h3>Pacientes atendidos</h3>${at.length?`<div class="tw"><table><tr><th>Fecha</th><th>DNI</th><th>Paciente</th><th>Edad</th><th>Pediatra</th></tr>${at.map(c=>`<tr><td>${c.fecha}</td><td>${pac(c.pid).dni}</td><td>${esc(pac(c.pid).ape+", "+pac(c.pid).nom)}</td><td>${edad(pac(c.pid).nac)}</td><td>${ped(c.ped).n}</td></tr>`).join("")}</table></div>`:`<p class="mut">Sin atenciones registradas.</p>`}
 <div class="row"><button class="btn alt" onclick="window.print()">Imprimir reporte</button></div></div>`};
V.usr=()=>`<h2>Usuarios y roles</h2><div class="card tw"><table><tr><th>Usuario</th><th>Rol</th><th>Módulos</th></tr>${Object.entries(USERS).map(([k,v])=>`<tr><td>${k}</td><td>${v[0]}</td><td>${v[2].map(m=>TITULO[m]).join(", ")}</td></tr>`).join("")}</table></div><p class="mut">En la versión con Spring Boot, aquí se crearán, desactivarán y asignarán roles a los usuarios.</p>`;
draw();
