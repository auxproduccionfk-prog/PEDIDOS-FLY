{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I=(n,f)=>`<span class="ms${f?' fill':''}" aria-hidden="true">${n}</span>`;
const dev=$('#dev'),stage=$('#stage');
const LL='__LL__',LD='__LD__';
const LOGO=(h,dark)=>`<span class="logo${dark?' on-dark':''}"><img class="lgl" src="${LL}" alt="Fly Kitchen S.A. Catering" style="height:${h}px;width:auto"><img class="lgd" src="${LD}" alt="Fly Kitchen S.A. Catering" style="height:${h}px;width:auto"></span>`;
const NOW={d:10,t:'12:40',txt:'jueves 10 de diciembre, 12:40'};
const DN=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const D7=[0,1,2,3,4,5,6];
const MENU=[
 {p:['Bifes a la mediterránea con arroz y perejil','Pollo al curry con arroz','Cerdo al horno con salsa criolla y vegetales asados','Salteado de vegetales y fideos','Ensalada de arroz, zanahoria, choclo, pimientos, aceitunas y queso'],q:['Bizcochuelo glaseado de limón','Fruta de estación']},
 {fer:1,p:['Carne asada con vegetales y puré de calabaza','Strudel de espinaca'],q:['Pionono con dulce de leche','Fruta de estación']},
 {p:['Pata muslo a la provenzal con vegetales doré','Pastel de calabacín y pollo','Sándwich de milanesa','Tarta caprese con ensalada','Ensalada de tomate, hojas verdes, huevo, queso y arvejas'],q:['Tres leches de café','Fruta de estación']},
 {p:['Carne al horno con salsa criollita y papas','Cazuela de pollo con papas','Tarta criolla','Bomba de papa con vegetales cocidos','Ensalada de arroz con semillas, choclo, huevo y queso'],q:['Cheesecake de Oreo','Fruta de estación']},
 {p:['Albóndigas al tomate con arroz parmesano','Hamburguesa de pollo con vegetales salteados','Milanesa de cerdo a la napolitana con puré de batata','Budín de zapallitos con arroz y hierbas','Ensalada de pasta, rúcula, queso, tomate y huevo'],q:['Queso y dulce','Fruta de estación']},
 {p:['Costeleta de cerdo a la riojana con papas rústicas','Milhojas de papa y queso'],q:['Lemon pie','Fruta de estación']},
 {p:['Pollo al horno con papas y batatas','Ravioles de verdura con salsa bolognesa','Ensalada completa con huevo y queso'],q:['Flan casero','Fruta de estación']}];
const SPECIAL={'Patología':'Dieta adaptada a patología','Sin TACC':'Dieta sin TACC (celíacos)'};
const LIB=[...new Set(MENU.flatMap(m=>m.p.concat(m.q)).concat(['Wok de carne y vegetales','Lasaña de verduras','Pollo grillado con ensalada','Ensalada de frutas']))].sort((a,b)=>a.localeCompare(b));
const ORGS=[
 {n:'DEMO - Versión de prueba',corte:'12:00',dia:'ant',dias:[1,1,1,1,1,1,1],postre:true,d1:true,d2:true,activa:true,lim:0,lastLim:60,t2:{on:true,hasta:'15:00',modo:'sorpresa',k:0}},
 {n:'PACKING S.A. - Córdoba',corte:'11:00',dia:'ant',dias:[1,1,1,1,1,0,0],postre:true,d1:true,d2:true,activa:true,lim:0,lastLim:400,t2:{on:false,hasta:'15:00',modo:'sorpresa',k:0}},
 {n:'CORTEVA AGRISCIENCE - Córdoba',corte:'12:00',dia:'ant',dias:[1,1,1,1,1,1,1],postre:true,d1:false,d2:true,activa:true,lim:0,t2:{on:false,hasta:'15:00',modo:'sorpresa',k:0}},
 {n:'ANJOR S.A. - Córdoba',corte:'10:00',dia:'ant',dias:[1,1,1,1,1,1,0],postre:false,d1:true,d2:false,activa:true,lim:0,lastLim:250,t2:{on:false,hasta:'15:00',modo:'sorpresa',k:0}}];
const MENUS=ORGS.map(()=>MENU.map(m=>({p:[...m.p],q:[...m.q],fer:!!m.fer,off:false})));
MENUS[2][4].p[2]='Wok de carne y vegetales';MENUS[1][1].off=true;
const NAMES=[['Laura Gómez','Martín Ríos','Sofía Pereyra','Diego Funes','Carla Medina','Julián Ortiz','Valeria Sosa','Pablo Acosta'],['Lucía Bravo','Andrés Molina','Paula Herrera','Marcos Díaz','Rocío Luna','Gabriel Torres'],['Ramiro Paz','Tomás Gil','Florencia Ruiz','Nicolás Vera','Agustina Rey','Federico Sanz','Camila Ibarra'],['Inés Correa','Nora Vega','Bruno Castro','Lorena Páez']];
let uid=1;const USERS=[];
NAMES.forEach((l,o)=>l.forEach((n,i)=>USERS.push({id:uid++,n,org:o,mail:n.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').replace(' ','.')+'@'+['demo','packing','corteva','anjor'][o]+'.com.ar',dni:String(28000000+uid*137911%9000000),role:i===1?'RRHH':'Usuario',diet:i===3?'Sin TACC':i===5&&o===2?'Patología':'General',lic:o===0&&i===7,act:true,ses:1+(i%3),li:[0,2,1,5,12,3,40,96,7,130][(uid+i)%10],tos:!(o===0&&i===0)})));
[['Equipo Flykitchen',['Reportes','Pedidos','Menús','Organizaciones','Usuarios']],['Ana Ruiz',['Menús']],['Diego Paz',['Pedidos','Reportes']]].forEach(([n,perm])=>USERS.push({id:uid++,n,org:-1,mail:n.split(' ')[0].toLowerCase()+'@flykitchen.com.ar',dni:'',role:'Admin',perm,diet:'General',act:true,ses:2,li:n==='Diego Paz'?34:0,tos:true}));
const ME={usuario:1,rrhh:2,admin:USERS.find(u=>u.n==='Equipo Flykitchen').id};
const U=id=>USERS.find(u=>u.id===id);
const cutDay=(o,d)=>7+d-(ORGS[o].dia==='ant'?1:0);
const t2on=o=>!!(ORGS[o].t2&&ORGS[o].t2.on&&ORGS[o].t2.hasta>ORGS[o].corte);
const endT=o=>t2on(o)?ORGS[o].t2.hasta:ORGS[o].corte;
const phase=(o,d)=>{const c=cutDay(o,d);if(c<NOW.d)return 'cerrado';if(c>NOW.d||NOW.t<ORGS[o].corte)return 'libre';return t2on(o)&&NOW.t<ORGS[o].t2.hasta?'unico':'cerrado'};
const closed=(o,d)=>phase(o,d)==='cerrado';
const SORP='Menú sorpresa';
const t2Lbl=o=>ORGS[o].t2.modo==='sorpresa'?'el menú sorpresa':'la opción '+(ORGS[o].t2.k+1);
const dayP=(o,d)=>phase(o,d)==='unico'?(ORGS[o].t2.modo==='sorpresa'?[SORP]:[MENUS[o][d].p[ORGS[o].t2.k]||MENUS[o][d].p[0]]):MENUS[o][d].p;
const stLbl=(o,d)=>({libre:'Abierto',unico:'Solo 1 menú',cerrado:'Cerrado'})[phase(o,d)];
const dayLbl=(d,w=0)=>`${DN[d]} ${[7,30,23][w]+d>31&&w===1?[7,30,23][w]+d-30:[7,30,23][w]+d}`;
const cutTxt=(o,d)=>{const c=cutDay(o,d);return `${DN[(c-7+7)%7].toLowerCase()} ${c} a las ${endT(o)}`};
const t1Txt=(o,d)=>{const c=cutDay(o,d);return `${DN[(c-7+7)%7].toLowerCase()} ${c} a las ${ORGS[o].corte}`};
const svc=o=>D7.filter(d=>ORGS[o].dias[d]&&!MENUS[o][d].off);
const WEEKS=['Semana del 7 al 13 de diciembre','Semana del 30 nov al 6 dic','Semana del 23 al 29 nov'];
let ORD=[],oid=1;
USERS.filter(u=>u.org>=0&&!u.lic).forEach((u,k)=>{for(const d of D7){const o=u.org,m=MENUS[o][d];if(!ORGS[o].dias[d]||m.off)continue;
 if(u.id===1&&d>3)continue;if(u.id!==1&&(k+d)%4===0)continue;if(d===6&&k%2)continue;
 ORD.push({id:oid++,org:o,uid:u.id,day:d,p:m.p[(k+d)%m.p.length],q:ORGS[o].postre?m.q[k%2]:'No consume'})}});
function weekOrd(o,w){if(!w)return ORD.filter(x=>x.org===o);const r=[];orgUsers(o).forEach((u,k)=>{if(u.lic)return;svc(o).forEach(d=>{if((k*3+d+w)%5===0)return;const m=MENUS[o][d];r.push({uid:u.id,day:d,p:m.p[(k+d+w)%m.p.length]})})});return r}
const DAB=['lun','mar','mié','jue','vie','sáb','dom'];
const when=d=>d<0?`${DAB[(d+7)%7]} ${7+d<1?30+d+0:7+d}`:`${DAB[d]} ${7+d}`;
ORD.forEach((x,k)=>{x.hist=[{e:'Pedido',w:U(x.uid).n,t:`${when(Math.min(x.day,3)-2)} ${9+k%8}:${String(10+k*7%50)}`}];if(k%7===3)x.hist.push({e:'Modificado',w:U(x.uid).n,t:`${when(Math.min(x.day,3)-1)} 11:${String(20+k%30)}`});x.late=k%23===5});
const ost=x=>x.day<3?3:x.day===3?2:x.hist.length>1?1:0;
function trace(x){const st=ost(x),ev=[...x.hist];if(st>=2)ev.push({e:'En producción',w:'Cocina Fly Kitchen',t:`${when(x.day)} 7:30`});if(st>=3)ev.push({e:'Entregado',w:'Reparto',t:`${when(x.day)} ${x.late?'13:20 · con demora':'12:'+String(10+x.day*7)}`});
 const fut=['En producción','Entregado'].filter(e=>!ev.some(v=>v.e===e)).map(e=>({e,fut:1}));return ev.concat(fut)}
const CLAIMS=[];let cid=1;
[[3,1,'Llegó en mal estado o fría','La vianda llegó fría y el puré estaba aguado.','En curso'],[9,2,'Faltó la vianda o el postre','No vino el postre.','Abierto'],[15,0,'Llegó tarde','Llegó 13:20.','Resuelto','Pedimos disculpas: hubo un corte en la ruta. Ya ajustamos el recorrido.']].forEach(([u,d,mot,txt,est,resp])=>{const x=ORD.find(o=>o.uid===u&&o.day===d)||ORD.find(o=>o.uid===u&&o.day<3);if(x)CLAIMS.push({id:cid++,oid:x.id,uid:u,org:x.org,day:x.day,plato:x.p,mot,txt,est,resp,t:['hoy 9:12','ayer 15:40','lun 7 14:05'][cid-2]})});
const PREV={p:[1,0,2,1,2,0,1],q:[1,1,0,1,0,1,0]};
const HIST=[['Semana 30 nov al 6 dic',6,'Entregado'],['Semana 23 al 29 nov',5,'Entregado'],['Semana 16 al 22 nov',4,'Entregado']];
const RATED={};
const MOT=['Llegó tarde','Faltó la vianda o el postre','Plato equivocado','Llegó en mal estado o fría','Otro'];
const COMMENTS=[['Milanesa de cerdo a la napolitana con puré de batata',5,'Muy rica y llegó caliente.',1],['Salteado de vegetales y fideos',3,'Le faltó sal y la porción fue chica.',2],['Pollo al curry con arroz',5,'El mejor de la semana.',0],['Tarta criolla',4,'Buena, la masa un poco seca.',3],['Pollo al curry con arroz',4,'',1]];
const L=(w,k,t,d,h,org=-1,role='Admin')=>({w,k,t,d,h,org,role});
const LOG=[L('Martín Ríos','cambio','cargó 14 pedidos desde Excel','Hoy','9:48',0,'RRHH'),L('Equipo Flykitchen','ingreso','ingresó','Hoy','8:02'),L('Andrés Molina','export','descargó el Excel de la semana del 7 al 13','Hoy','7:55',1,'RRHH'),
 L('Ana Ruiz','cambio','editó el menú del viernes 11 de CORTEVA','Ayer','10:12'),L('Tomás Gil','cambio','autorizó la dieta por patología de Federico Sanz','Ayer','16:05',2,'RRHH'),L('Equipo Flykitchen','cambio','cambió el horario límite de PACKING S.A. a las 11:00','Ayer','17:40'),L('Equipo Flykitchen','permiso','le dio a Ana Ruiz el permiso Menús','Ayer','17:52'),L('Nora Vega','ingreso','ingresó como RRHH','Ayer','8:40',3,'RRHH'),
 L('Diego Paz','cambio','eliminó un pedido de Nora Vega (ANJOR S.A.)','Lunes 7','9:05'),L('Diego Paz','export','descargó el Excel completo de pedidos','Lunes 7','9:20'),L('Martín Ríos','cambio','marcó de licencia a Pablo Acosta','Lunes 7','10:31',0,'RRHH'),L('Ana Ruiz','cambio','programó la apertura de pedidos de la semana del 14 al 20','Lunes 7','8:30'),L('Equipo Flykitchen','cambio','dio de alta la organización ANJOR S.A.','Viernes 4','15:20')];
USERS.find(u=>u.n==='Nora Vega').role='RRHH';
const S={role:'usuario',logged:false,v:null,dlg:null,sheet:false,menu:false,fails:0,cap_ok:false,two:false,showpw:false,photo:{},
 step:0,draft:null,wk:0,a:{mo:0,md:4,po:-1,pd:-1,pq:'',hl:null,oo:0,uo:-1,uq:'',co:-1,ro:-1,rd:-1,lw:'',xo:0},eq:'',xg:{},xerr:[],back:null,cf:'Todos'};
Object.assign(S.a,{rt:'sem',ut:'lista',lk:'todo',lq:-9,im:0,io:-1});
const me=()=>U(ME[S.role]);
const CFG={wa:'+54 9 351 000-0000',waMsg:'Hola, tengo una consulta sobre mi pedido.',waOn:true,waEj:true};
const NAV={
 usuario:[['inicio','Inicio','home'],['pedido','Pedir','restaurant'],['mis','Mis pedidos','receipt_long'],['calificar','Calificar','star'],['perfil','Perfil','person']],
 rrhh:[['equipo','Pedidos','groups'],['empleados','Empleados','badge'],['rreportes','Reportes','bar_chart'],['pedido','Mi pedido','restaurant'],['perfil','Perfil','person']],
 admin:[['reportes','Reportes','bar_chart'],['apedidos','Pedidos','receipt_long'],['reclamos','Reclamos','report'],['menus','Menús','menu_book'],['orgs','Organizaciones','apartment'],['usuarios','Usuarios','manage_accounts'],['actividad','Actividad','history'],['config','Configuración','settings']]};
const TITLES={inicio:'Inicio',pedido:'Nuevo pedido',mis:'Mis pedidos',calificar:'Calificar',perfil:'Mi perfil',equipo:'Pedidos de mi organización',empleados:'Empleados',rreportes:'Reportes',reportes:'Reportes',apedidos:'Pedidos',menus:'Menús por organización',orgs:'Organizaciones',usuarios:'Usuarios',califs:'Calificaciones',actividad:'Registro de actividad',carga:'Cargar pedidos por Excel',reclamos:'Reclamos',ayuda:'Ayuda',config:'Configuración'};
const TC={equipo:'Pedidos',menus:'Menús',actividad:'Actividad',carga:'Cargar por Excel'};
const opts=(arr,sel,val=(x,i)=>i,lab=x=>x)=>arr.map((x,i)=>`<option value="${esc(val(x,i))}" ${String(val(x,i))===String(sel)?'selected':''}>${esc(lab(x,i))}</option>`).join('');
const tf=(id,label,inner,sup)=>`<div class="tf"><label for="${id}">${label}</label>${inner}${sup?`<div class="sup">${sup}</div>`:''}</div>`;
const inp=(id,label,val='',type='text',extra='')=>tf(id,label,`<input id="${id}" type="${type}" value="${esc(val)}" ${extra}>`);
const sel=(id,label,o,extra='')=>tf(id,label,`<select id="${id}" ${extra}>${o}</select>`);
const sw=(k,t,h,on,attr='data-cfg')=>`<label class="sw"><span>${t}${h?`<small>${h}</small>`:''}</span><input type="checkbox" ${attr}="${k}" ${on?'checked':''}></label>`;
const stars=(v,n)=>{return `<span class="st5" role="img" aria-label="${String(v).replace('.',',')} de 5 estrellas"><span class="off">★★★★★</span><span class="on" style="width:${v/5*100}%">★★★★★</span></span>${n!==undefined?` <span class="bs">${String(v).replace('.',',')}${n?` · ${n} votos`:''}</span>`:''}`};
const ini=u=>u.n.split(' ').map(w=>w[0]).join('').slice(0,2);
const AV=(u,s=40)=>S.photo[u.id]?`<img class="av" src="${S.photo[u.id]}" alt="" style="width:${s}px;height:${s}px;object-fit:cover">`:`<span class="av" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.38)}px">${esc(ini(u))}</span>`;
const short=o=>ORGS[o].n.split(' - ')[0];
function snack(t){S.snack=t;clearTimeout(snack.t);snack.t=setTimeout(()=>{S.snack='';draw()},4200);draw()}
function dlg(t,b,a){S.dlg={t,b,a};draw()}
const closeDlg=()=>{S.dlg=null;draw()};
function log(t,k='cambio'){const u=me();LOG.unshift(L(u.n,k,t,'Hoy','recién',u.org,u.role))}
const orgUsers=o=>USERS.filter(u=>u.org===o&&u.act);

/* ---------- Ingreso ---------- */
function login(){const m=me();
 return `<div class="login"><div class="lg-hero">${LOGO(72,1)}
  <div style="position:relative;z-index:1"><h1>Tu vianda de la semana, en un minuto</h1><p class="tm" style="font-weight:400;max-width:28em;margin-top:12px;opacity:.85">Ingresá con el mail de tu organización para hacer, seguir y calificar tus pedidos.</p></div>
  <svg class="ring" viewBox="0 0 200 200" aria-hidden="true"><path d="M40 160A80 80 0 1 1 168 60" fill="none" stroke="#f3f3f3" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="62" r="11" fill="#ce6e26"/></svg>
  <span class="bm" style="color:inherit;opacity:.7;position:relative">Fly Kitchen S.A. · Catering</span></div>
 <form class="lg-form" id="lf" novalidate>
  <div class="hide-x" style="margin-bottom:28px">${LOGO(64)}</div>
  ${S.two?`<h2 class="hl">Verificación en dos pasos</h2><p class="bm" style="margin:8px 0 20px">Las cuentas de administrador piden un código además de la contraseña. Abrí tu app de autenticación y escribí el código de 6 dígitos.</p>
   ${inp('code','Código de 6 dígitos','482913','text','inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
   <button type="submit" class="btn w">Verificar</button><button type="button" class="btn txt w" style="margin-top:8px" data-act="back2">Volver</button>`
  :`<h2 class="hl" style="margin-bottom:20px">Iniciar sesión</h2>
  ${S.err?`<div class="note err" style="margin-bottom:12px">${I('error')}<span>${esc(S.err)}</span></div>`:''}
  ${inp('em','Mail',S.em??m.mail,'email','autocomplete="username"')}
  ${tf('pw','Contraseña',`<input id="pw" type="${S.showpw?'text':'password'}" value="${esc(S.pw??'demo1234')}" autocomplete="current-password" style="padding-right:56px"><button type="button" class="ib eye" data-act="eye" aria-label="${S.showpw?'Ocultar':'Mostrar'} contraseña" aria-pressed="${S.showpw}">${I(S.showpw?'visibility_off':'visibility')}</button>`)}
  ${S.fails>=3?`<label class="captcha"><input type="checkbox" id="cap" ${S.cap_ok?'checked':''}> No soy un robot ${I('verified_user')}</label>`:''}
  <div class="row sb" style="margin:-4px 0 20px"><label class="row bm" style="cursor:pointer;min-height:44px"><input type="checkbox" checked> Recordarme</label><button type="button" class="btn txt" data-act="forgot">¿Olvidaste tu contraseña?</button></div>
  <button class="btn w" type="submit">Ingresar</button>
  <p class="bs" style="margin-top:20px;text-align:center">Maqueta: la contraseña es demo1234. Escribí otra 3 veces para ver el captcha.</p>`}
 </form></div>`}

/* ---------- Usuario ---------- */
const myOrd=u=>ORD.filter(o=>o.uid===u.id);
function initDraft(u){const d={};myOrd(u).forEach(o=>d[o.day]={p:o.p,q:o.q});return d}
const openDays=o=>svc(o).filter(d=>!closed(o,d));
function vInicio(){const u=me(),o=ORGS[u.org],mine=myOrd(u),open=openDays(u.org);
 const pend=mine.filter(x=>x.day<3&&!RATED[x.id]).length;
 return `<h1 class="hl" style="margin:8px 0 4px">Hola ${esc(u.n.split(' ')[0])}</h1><p class="bm">${esc(o.n)}</p><div class="sp"></div>
 <div class="twocol"><div>
 <div class="card pc"><div class="ll">Semana del 7 al 13 de diciembre</div><div class="tl" style="margin:6px 0">${mine.length} viandas pedidas</div>
  <p class="bm" style="margin:0 0 16px">${open.length?`Todavía podés pedir para ${open.map(d=>dayLbl(d)).join(', ').replace(/, ([^,]*)$/,' y $1')}. ${phase(u.org,open[0])==='unico'?`Para el ${dayLbl(open[0]).toLowerCase()} solo queda ${t2Lbl(u.org)}, hasta las ${o.t2.hasta}.`:`El pedido del ${dayLbl(open[0]).toLowerCase()} se cierra el ${cutTxt(u.org,open[0])}.`}`:'Ya cerró el horario límite de todos los días de esta semana.'}</p>
  <div class="row"><button class="btn" data-act="go" data-a="pedido" ${open.length?'':'disabled'}>${I('add')}Nuevo pedido</button><button class="btn out" style="background:var(--bg)" data-act="repeat" ${open.length?'':'disabled'}>${I('replay')}Repetir semana anterior</button></div></div>
 <div class="sec-h"><h2 class="tm">Esta semana</h2><button class="btn txt" data-act="go" data-a="mis">Ver todo</button></div>
 <div class="list">${svc(u.org).map(d=>{const x=mine.find(k=>k.day===d);return `<div class="li">${I(x?'lunch_dining':'remove')}<div class="tx"><div>${dayLbl(d)}</div><div class="bs">${x?esc(x.p):'Sin pedido'}</div></div>${closed(u.org,d)?'<span class="pill">Cerrado</span>':phase(u.org,d)==='unico'?'<span class="pill warn">Solo 1 menú</span>':'<span class="pill ok">Abierto</span>'}</div>`}).join('')}</div>
 </div><div><div class="sp hide-c"></div>
 <div class="cards">
  <button class="card el act" data-act="go" data-a="calificar"><span class="ic">${I('star',1)}</span><span><span class="tm">Calificar</span>${pend?` <span class="pill pri">${pend} pendientes</span>`:''}<br><span class="bs">Puntuá cada plato que recibiste.</span></span></button>
  <button class="card el act" data-act="go" data-a="perfil"><span class="ic">${I('person')}</span><span><span class="tm">Mi perfil</span><br><span class="bs">Tus datos, tu foto y tu contraseña.</span></span></button>
  ${CFG.waOn?`<button class="card el act" data-act="wa"><span class="ic">${I('chat')}</span><span><span class="tm">Atención por WhatsApp</span><br><span class="bs">Consultas sobre tu pedido.</span></span></button>`:''}
 </div></div></div>`}
function vPedido(){const u=me(),o=ORGS[u.org],M=MENUS[u.org];S.draft??=initDraft(u);
 const days=svc(u.org),last=S.step>=days.length,d=days[S.step];
 const tabs=days.map((k,i)=>`<button class="step ${S.draft[k]?.p&&S.draft[k].p!=='No consume'?'done':''} ${closed(u.org,k)?'off':''}" data-act="step" data-a="${i}" ${i===S.step?'aria-current="step"':''}><b>${DN[k].slice(0,3)} ${7+k}</b>${stLbl(u.org,k)}</button>`).join('')+`<button class="step" data-act="step" data-a="${days.length}" ${last?'aria-current="step"':''}><b>Confirmar</b>Resumen</button>`;
 let body;
 if(last){const rows=days.map(k=>`<tr><td>${dayLbl(k)}${closed(u.org,k)?' <span class="pill">Cerrado</span>':''}</td><td>${esc(S.draft[k]?.p||'Sin pedido')}</td>${o.postre?`<td>${esc(S.draft[k]?.p&&S.draft[k].p!=='No consume'?S.draft[k]?.q||'No consume':'—')}</td>`:''}</tr>`).join('');
  body=`<h2 class="tl" style="margin:8px 0 12px">Revisá tu pedido</h2><div class="scroll"><table class="stack"><thead><tr><th>Día</th><th>Principal</th>${o.postre?'<th>Postre</th>':''}</tr></thead><tbody>${rows}</tbody></table></div><div class="sp"></div>
  <div class="note">${I('schedule')}<span>${t2on(u.org)?`Hasta las ${o.corte} del ${o.dia==='ant'?'día anterior':'mismo día'} podés elegir cualquier menú. De ${o.corte} a ${o.t2.hasta} solo queda ${t2Lbl(u.org)}. Después de las ${o.t2.hasta} no se puede pedir ni modificar.`:`Cada día se cierra a las ${o.corte} del ${o.dia==='ant'?'día anterior':'mismo día'}. Después de ese horario no se puede pedir ni modificar.`}</span></div>
  <p class="bm">Te enviaremos tus pedidos a ${esc(u.mail)}.</p>`}
 else{const m=M[d],x=S.draft[d]||{},ph=phase(u.org,d),P=dayP(u.org,d);
  const opt=(name,v,lab,sub,dis)=>`<label class="li"><input type="radio" name="${name}" value="${esc(v)}" ${x[name]===v?'checked':''} ${dis?'disabled':''}><span class="tx"><div>${esc(lab)}</div>${sub?`<div class="bs">${sub}</div>`:''}</span></label>`;
  const specials=Object.entries(SPECIAL).filter(([k])=>(k==='Patología'?o.d1:o.d2)&&u.diet===k).map(([k,v],i)=>opt('p',v,v,`Opción ${k==='Patología'?6:7} · autorizada para vos`)).join('');
  body=closed(u.org,d)?`<h2 class="tl" style="margin:8px 0 12px">${dayLbl(d)} de diciembre</h2><div class="note err">${I('lock_clock')}<span>El pedido de este día cerró el ${cutTxt(u.org,d)}. ${x.p?'Tu pedido: '+esc(x.p)+'.':'No pediste para este día.'}</span></div>`:
  `<div class="row sb" style="margin:8px 0"><h2 class="tl">${m.fer?'Feriado · ':''}${dayLbl(d)} de diciembre</h2>${ph==='unico'?`<span class="pill warn">Solo 1 menú hasta las ${o.t2.hasta}</span>`:`<span class="pill ok">${t2on(u.org)?'Todos los menús hasta el '+t1Txt(u.org,d):'Cierra el '+cutTxt(u.org,d)}</span>`}</div>
  ${ph==='unico'?`<div class="note warn">${I(o.t2.modo==='sorpresa'?'redeem':'hourglass_bottom')}<span>${o.t2.modo==='sorpresa'?`Ya pasó el horario para elegir plato. Hasta las ${o.t2.hasta} podés pedir el <b style="font-weight:500">menú sorpresa</b>: te mandamos uno de los platos que queden ese día y lo vas a conocer cuando llegue.`:`Ya pasó el horario para elegir entre todos los platos. Hasta las ${o.t2.hasta} solo queda esta opción.`}</span></div>`:t2on(u.org)?`<p class="bs" style="margin:0 0 4px">Después de esa hora y hasta las ${o.t2.hasta} solo vas a poder pedir ${t2Lbl(u.org)}.</p>`:''}
  <h3 class="tm" style="margin:12px 0 8px">Principal</h3><div class="list">${opt('p','No consume','No consume')}${x.p&&x.p!=='No consume'&&!P.includes(x.p)&&!Object.values(SPECIAL).includes(x.p)?opt('p',x.p,x.p,'Tu pedido actual · si lo cambiás, solo queda lo de este horario'):''}${P.map((p,i)=>opt('p',p,p,p===SORP?'Uno de los platos que queden del día':ph==='unico'?'Única opción disponible':'Opción '+(i+1))).join('')}${specials}</div>
  ${o.postre&&x.p&&x.p!=='No consume'?`<h3 class="tm" style="margin:20px 0 8px">Postre</h3><div class="list">${opt('q','No consume','No consume')}${m.q.map((p,i)=>opt('q',p,p,'Opción '+(i+1))).join('')}</div>`:''}`}
 return `<p class="bm" style="margin:8px 0">Semana del 7 al 13 de diciembre · ${esc(u.n)}</p>
 <div class="steps">${tabs}</div>${body}
 <div class="row sb" style="margin-top:20px"><button class="btn out" data-act="step" data-a="${Math.max(0,S.step-1)}" ${S.step?'':'style="visibility:hidden"'}>Anterior</button>
 ${last?`<button class="btn" data-act="finish">${I('check')}Finalizar pedido</button>`:`<button class="btn" data-act="step" data-a="${S.step+1}">Siguiente</button>`}</div>`}
function vMis(){const u=me(),mine=myOrd(u).sort((a,b)=>a.day-b.day),open=openDays(u.org).length;
 return `<h2 class="tm" style="margin:8px 0">Semana del 7 al 13 de diciembre</h2>
 <div class="list">${mine.map(x=>{const cl=closed(u.org,x.day),st=ost(x),c=CLAIMS.find(k=>k.oid===x.id);return `<div class="li" style="flex-wrap:wrap"><div class="tx" style="min-width:200px"><div>${dayLbl(x.day)} · ${esc(x.p)}</div><div class="bs">${ORGS[u.org].postre?'Postre: '+esc(x.q)+' · ':''}${['Pedido','Modificado','En producción','Entregado'][st]}${cl?'':' · se puede cambiar hasta el '+cutTxt(u.org,x.day)}</div>${c?`<div style="margin-top:4px"><span class="pill ${c.est==='Resuelto'?'ok':'warn'}">Reclamo: ${c.est}</span></div>`:''}</div>
  <div class="row" style="flex:1 1 auto;justify-content:flex-end;gap:0"><button class="btn txt" data-act="trace" data-a="${x.id}">${I('timeline')}Seguimiento</button>${cl?(st===3&&!c?`<button class="btn txt" data-act="claim" data-a="${x.id}">${I('report')}Reportar problema</button>`:''):`<button class="btn txt" data-act="modify" data-a="${x.day}">Modificar</button><button class="btn txt" style="color:var(--err)" data-act="cancelo" data-a="${x.id}">Cancelar</button>`}</div></div>`}).join('')||'<div class="li">Todavía no pediste nada esta semana.</div>'}</div>
 <div class="sec-h"><h2 class="tm">Semanas anteriores</h2></div>
 <div class="list">${HIST.map((h,i)=>`<div class="li">${I('history')}<div class="tx"><div>${h[0]}</div><div class="bs">${h[1]} viandas · ${h[2]}</div></div>${i===0&&open?`<button class="btn ton" data-act="repeat">${I('replay')}Repetir</button>`:''}</div>`).join('')}</div>`}
function vCalif(){const u=me(),mine=myOrd(u).filter(x=>x.day<3);
 return `<p class="bm" style="margin:8px 0 16px">Calificá cada plato por separado. Tu opinión llega directo a la cocina.</p>
 <div class="cards">${mine.map(x=>{const r=RATED[x.id];return `<div class="card el"><div class="ll">${dayLbl(x.day)}</div><div class="tm" style="margin:4px 0 8px">${esc(x.p)}</div>
 ${r?`<span class="pill ok">${I('check')}Calificado con ${r} estrellas</span>`:`<div class="stars">${[1,2,3,4,5].map(n=>`<button data-act="star" data-a="${x.id}:${n}" aria-label="${n} estrellas" class="${(S.st?.[x.id]||0)>=n?'on':''}">${I('star')}</button>`).join('')}</div>
 ${tf('cm'+x.id,'Comentario (opcional)',`<textarea id="cm${x.id}"></textarea>`)}<button class="btn ton" data-act="rate" data-a="${x.id}">Enviar</button>`}</div>`}).join('')||'<p>No tenés platos para calificar.</p>'}</div>`}
function vPerfil(){const u=me(),org=u.org>=0?ORGS[u.org].n:'Administración Fly Kitchen',adm=u.role==='Admin';
 return `<div class="twocol"><div>
 <div class="card el row" style="gap:16px;margin-bottom:16px">${AV(u,72)}<div style="flex:1 1 140px"><div class="tl">${esc(u.n)}</div><div class="bs">${esc(u.role)}</div></div>
  <label class="btn ton" for="ph" style="cursor:pointer">${I('add_a_photo')}${S.photo[u.id]?'Cambiar foto':'Agregar foto'}</label><input type="file" id="ph" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0">
  ${S.photo[u.id]?`<button class="btn txt" data-act="nophoto">Quitar</button>`:''}</div>
 <div class="list">${[['mail','Mail',u.mail],['apartment','Organización',org],['badge','D.N.I.',u.dni||'—'],['nutrition','Dieta autorizada',u.diet]].map(([i,k,v])=>`<div class="li">${I(i)}<div class="tx"><div class="bs">${k}</div><div>${esc(v)}</div></div></div>`).join('')}</div></div>
 <div><div class="card el"><h2 class="tm">Seguridad</h2>
  <div class="list" style="background:none;margin:8px -16px 0">
   <div class="li">${I('password')}<div class="tx"><div>Contraseña</div><div class="bs">Cambiada hace 2 meses</div></div><button class="btn txt" data-act="chpw">Cambiar</button></div>
   ${adm?`<div class="li">${I('devices')}<div class="tx"><div>Sesiones abiertas</div><div class="bs">${u.ses} dispositivos</div></div></div>`:''}
  </div>${adm?`<button class="btn out w" style="margin-top:8px" data-act="logoutall" data-a="${u.id}">${I('logout')}Cerrar sesión en todos los dispositivos</button>`:''}</div>
 <div class="card el" style="margin-top:12px"><h2 class="tm">Tus datos y privacidad</h2><p class="bs">Aceptaste los términos y la política de privacidad${u.tosAt?' el '+u.tosAt:''}.</p>
  <div class="list" style="background:none;margin:4px -16px 0">
   <div class="li">${I('description')}<div class="tx"><div>Términos y privacidad</div><div class="bs">Qué datos guardamos y para qué</div></div><button class="btn txt" data-act="terms">Ver</button></div>
   <div class="li">${I('download')}<div class="tx"><div>Descargar mis datos</div><div class="bs">Tus datos y todos tus pedidos en un archivo</div></div><button class="btn txt" data-act="mydata">Descargar</button></div>
   <div class="li">${I('delete')}<div class="tx"><div>Pedir que borren mis datos</div><div class="bs">${u.delReq?'Solicitud enviada: Fly Kitchen te responde por mail':'Se dan de baja tu cuenta y tus datos personales'}</div></div>${u.delReq?'<span class="pill warn">Enviada</span>':'<button class="btn txt" style="color:var(--err)" data-act="deldata">Pedir</button>'}</div></div></div></div></div>`}

/* ---------- RRHH ---------- */
function vEquipo(){const u=me(),o=u.org,w=S.wk,days=svc(o),people=orgUsers(o);
 const ords=weekOrd(o,w),who=new Set(ords.map(x=>x.uid)),lic=people.filter(p=>p.lic).length,fo=w?-1:days.findIndex(d=>!closed(o,d));
 const miss=fo<0?0:people.filter(p=>!p.lic&&!ords.some(x=>x.uid===p.id&&x.day===days[fo])).length;
 return `<div class="fields" style="margin-top:8px">${sel('wk','Semana',opts(WEEKS,w),'data-wk="1"')}
  <div class="tf btns"><button class="btn" data-act="xls" data-a="rrhh">${I('download')}Descargar Excel</button>${w?'':`<button class="btn out" data-act="go" data-a="carga">${I('upload_file')}Cargar por Excel</button>`}</div></div>
 ${w?`<div class="note" style="margin-bottom:12px">${I('lock')}<span>Semana cerrada: se puede ver y descargar, pero no modificar.</span></div>`:`<p class="bm" style="margin:0 0 12px">Tocá una celda de un día abierto para pedir o anular por un empleado.</p>`}
 <div class="kpis">${[[people.length,'empleados'+(lic?` · ${lic} de licencia`:'')],[who.size,'hicieron pedido'],[ords.length,'viandas'],[w?'—':miss,w?'semana cerrada':fo<0?'sin días abiertos':'sin pedido para el '+dayLbl(days[fo]).toLowerCase()]].map(([b,s])=>`<div class="card fl kpi"><b>${b}</b><span class="bs">${s}</span></div>`).join('')}</div><div class="sp"></div>
 <div class="card el" style="padding:0"><div class="scroll"><table class="grid-t"><thead><tr><th>Empleado</th>${days.map(d=>`<th>${DN[d].slice(0,3)} ${dayLbl(d,w).split(' ')[1]}${!w&&!closed(o,d)?(phase(o,d)==='unico'?' · 1 menú':' · abierto'):''}</th>`).join('')}</tr></thead><tbody>
 ${people.map(p=>`<tr><td style="font-weight:500;white-space:nowrap">${esc(p.n)}</td>${days.map(d=>{const x=ords.find(k=>k.uid===p.id&&k.day===d),txt=x?esc(x.p):'<span class="pill">Sin pedido</span>';return `<td>${p.lic&&!w?'<span class="pill warn">Licencia</span>':!w&&!closed(o,d)?`<button class="cellb" data-act="cell" data-a="${p.id}:${d}">${txt}</button>`:txt}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>`}
function vEmpleados(){const u=me(),q=S.eq.toLowerCase(),list=orgUsers(u.org).filter(p=>!q||p.n.toLowerCase().includes(q)||p.mail.includes(q));
 return `<div class="fields" style="margin-top:8px">${inp('eq','Buscar por nombre o mail',S.eq,'search','data-in="eq"')}<div class="tf" style="flex:none"><button class="btn" data-act="addemp">${I('person_add')}Agregar empleado</button></div></div>
 <div class="list">${list.map(p=>`<div class="li" style="flex-wrap:wrap">${AV(p)}<div class="tx" style="min-width:180px"><div>${esc(p.n)} ${p.role==='RRHH'?'<span class="pill pri">RRHH</span>':''}</div><div class="bs">${esc(p.mail)}</div></div>
 <div class="row"><select class="tsel" data-diet="${p.id}" aria-label="Dieta autorizada de ${esc(p.n)}">${opts(['General','Sin TACC','Patología'],p.diet,x=>x,x=>x==='General'?'Dieta general':'Dieta '+x)}</select>
 <label class="row bm" style="cursor:pointer;min-height:44px"><input type="checkbox" data-lic="${p.id}" ${p.lic?'checked':''}> De licencia</label>
 <button class="ib" data-act="baja" data-a="${p.id}" aria-label="Dar de baja a ${esc(p.n)}">${I('person_remove')}</button></div></div>`).join('')}</div>`}
function vRReportes(){return repBody([me().org])}

/* ---------- Carga por Excel (RRHH y admin) ---------- */
function xOrg(){return S.role==='admin'?S.a.xo:me().org}
function xCols(o){const c=[];openDays(o).forEach(d=>{c.push([d,'p']);if(ORGS[o].postre)c.push([d,'q'])});return c}
function xPeople(o){return orgUsers(o).filter(p=>!p.lic)}
function validate(){const o=xOrg(),cols=xCols(o),err=[];let ok=0;
 xPeople(o).forEach(p=>{cols.forEach(([d,k])=>{const key=p.id+':'+d+k,v=(S.xg[key]??'').trim();if(v==='')return;const m=MENUS[o][d],n=+v;
  let e='';if(!/^\d+$/.test(v))e='escribí un número';
  else if(k==='p'){if(n>dayP(o,d).length&&!(n===6&&ORGS[o].d1)&&!(n===7&&ORGS[o].d2))e=`${v} no es una opción`;else if(n===6&&p.diet!=='Patología')e='no tiene autorizada la dieta por patología';else if(n===7&&p.diet!=='Sin TACC')e='no tiene autorizada la dieta sin TACC';else if(n>0)ok++}
  else{if(n>m.q.length)e=`${v} no es una opción de postre`;else if(n>0&&!(+(S.xg[p.id+':'+d+'p']||0)>0))e='postre sin principal'}
  if(e)err.push({key,txt:`${p.n} · ${dayLbl(d)} ${k==='p'?'principal':'postre'}: ${e}`})})});
 (S.xunk||[]).reverse().forEach(n=>err.unshift({key:'',txt:`"${n}" no está en la lista de empleados de ${short(o)}: revisá cómo está escrito el nombre`}));
 S.xerr=err;S.xok=ok}
function vCarga(){const o=xOrg(),cols=xCols(o),people=xPeople(o),bad=new Set(S.xerr.map(e=>e.key));validate();const bad2=new Set(S.xerr.map(e=>e.key));
 const ref=openDays(o);
 return `${S.role==='admin'?`<div class="fields" style="margin-top:8px">${sel('xo','Organización',opts(ORGS,o,(x,i)=>i,x=>x.n),'data-xo="1"')}</div>`:''}
 <div class="cards cards3" style="margin-top:8px">${[['content_copy','1. Copiá la plantilla','Ya viene con los empleados y los días abiertos. Pegala en un Excel vacío.'],['edit_note','2. Completá con números','Principal: 0 no consume, 1 a 5 el plato, 6 patología, 7 sin TACC. Postre: 0, 1 o 2. Vacío: sin pedido.'],['content_paste','3. Pegá acá','Copiá el bloque desde la columna Nombre, hacé clic en cualquier celda de abajo y pegá. Las celdas con error se marcan en rojo.']].map(([i,t,d])=>`<div class="card fl"><div class="row" style="gap:12px;margin-bottom:6px">${I(i)}<span class="tm">${t}</span></div><p class="bs" style="margin:0">${d}</p></div>`).join('')}</div>
 <div class="row" style="margin:16px 0"><button class="btn" data-act="xtpl">${I('content_copy')}Copiar plantilla</button><button class="btn ton" data-act="xsample">${I('science')}Probar con un ejemplo</button><button class="btn txt" data-act="xclear">Vaciar</button></div>
 ${cols.length?`<div class="card el" style="padding:0"><div class="scroll"><table class="xg"><thead><tr><th rowspan="2">Nombre</th>${ref.map(d=>`<th colspan="${ORGS[o].postre?2:1}">${dayLbl(d)}</th>`).join('')}</tr><tr>${cols.map(([d,k])=>`<th>${k==='p'?'Princ.':'Postre'}</th>`).join('')}</tr></thead><tbody>
 ${people.map((p,r)=>`<tr><td>${esc(p.n)}${p.diet!=='General'?` <span class="pill" style="height:20px">${esc(p.diet)}</span>`:''}</td>${cols.map(([d,k],c)=>{const key=p.id+':'+d+k,v=S.xg[key]??'';return `<td class="${bad2.has(key)?'bad':v!==''?'okc':''}"><input data-x="${key}" data-r="${r}" data-c="${c}" value="${esc(v)}" inputmode="numeric" aria-label="${esc(p.n)} ${dayLbl(d)} ${k==='p'?'principal':'postre'}" maxlength="2"></td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>
 <div class="row sb" style="margin:12px 0"><span>${S.xerr.length?`<span class="pill err">${S.xerr.length} ${S.xerr.length===1?'error':'errores'}</span> `:''}<span class="pill ok">${S.xok} viandas listas</span></span><button class="btn" data-act="xload" ${S.xok&&!S.xerr.length?'':'disabled'}>${I('upload')}Cargar ${S.xok} pedidos</button></div>
 ${S.xerr.length?`<div class="note err">${I('error')}<div><b style="font-weight:500">Corregí las celdas en rojo para poder cargar:</b><ul style="margin:6px 0 0;padding-left:18px">${S.xerr.slice(0,8).map(e=>`<li>${esc(e.txt)}</li>`).join('')}</ul></div></div>`:''}
 <div class="sec-h"><h2 class="tm">Opciones del menú de esta semana</h2></div>
 <div class="card el" style="padding:0"><div class="scroll"><table><thead><tr><th>N.º</th>${ref.map(d=>`<th>${dayLbl(d)}</th>`).join('')}</tr></thead><tbody>
 ${[1,2,3,4,5].map(n=>`<tr><td><b>${n}</b></td>${ref.map(d=>`<td>${esc(dayP(o,d)[n-1]||'—')}</td>`).join('')}</tr>`).join('')}
 ${ORGS[o].d1?`<tr><td><b>6</b></td><td colspan="${ref.length}">Dieta adaptada a patología (solo autorizados)</td></tr>`:''}${ORGS[o].d2?`<tr><td><b>7</b></td><td colspan="${ref.length}">Dieta sin TACC (solo autorizados)</td></tr>`:''}
 ${ORGS[o].postre?`<tr><td><b>Postre</b></td>${ref.map(d=>`<td>${MENUS[o][d].q.map((q,i)=>`${i+1}: ${esc(q)}`).join('<br>')}</td>`).join('')}</tr>`:''}</tbody></table></div></div>
 <p class="bs">En la app real la plantilla se descarga como .xlsx y cada celda tiene una lista desplegable con las opciones válidas, así no se puede escribir un número que no existe.</p>`
 :`<div class="note">${I('event_busy')}<span>No hay días abiertos para cargar esta semana.</span></div>`}`}

/* ---------- Admin ---------- */
function repBody(orgs){const A=S.a,admin=S.role==='admin';
 const fo=admin&&A.ro>=0?[A.ro]:orgs,f=ORD.filter(x=>fo.includes(x.org)&&(A.rd<0||x.day===A.rd));
 const cnt={};f.forEach(x=>cnt[x.p]=(cnt[x.p]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=top[0]?.[1]||1;
 return `<div class="fields" style="margin-top:8px">${admin?sel('ro','Organización',`<option value="-1">Todas</option>`+opts(ORGS,A.ro,(x,i)=>i,x=>x.n),'data-a="ro"'):''}
 ${sel('rw','Semana',opts(WEEKS,0))}${sel('rd','Día',`<option value="-1">Todos</option>`+opts(D7,A.rd,(x,i)=>i,(x,i)=>dayLbl(i)),'data-a="rd"')}
 <div class="tf" style="flex:none"><button class="btn" data-act="xls" data-a="${admin?'admin':'rrhh'}">${I('download')}Descargar Excel</button></div></div>
 <div class="kpis">${[[f.length,'viandas'],[new Set(f.map(x=>x.uid)).size,'usuarios que pidieron'],[Object.keys(cnt).length,'platos distintos']].map(([b,s])=>`<div class="card fl kpi"><b>${b}</b><span class="bs">${s}</span></div>`).join('')}<div class="card fl kpi"><b style="font-size:26px">${stars(4.5)}</b><span class="bs">calificación promedio · 4,5</span></div></div>
 <div class="twocol" style="margin-top:16px">
 ${admin?`<div class="card el"><h2 class="tm" style="margin-bottom:8px">Por organización</h2><div class="scroll"><table class="stack"><thead><tr><th>Organización</th><th class="n">Viandas</th><th>Límite semanal</th></tr></thead><tbody>
  ${fo.map(i=>{const n=f.filter(x=>x.org===i).length,o=ORGS[i];return `<tr><td>${esc(o.n)}</td><td class="n">${n}</td><td>${o.lim?`<div class="bar"><i style="width:${Math.min(100,n/o.lim*100)}%"></i></div><span class="bs">${n} de ${o.lim}</span>`:'<span class="bs">Sin límite</span>'}</td></tr>`}).join('')}</tbody></table></div></div>`:''}
 <div class="card el"><h2 class="tm" style="margin-bottom:8px">Platos más pedidos</h2>${top.map(([p,n])=>`<div style="margin:10px 0"><div class="row sb bm"><span style="color:var(--ink)">${esc(p)}</span><span>${n}</span></div><div class="bar"><i style="width:${n/mx*100}%"></i></div></div>`).join('')||'<p class="bm">Sin pedidos con esos filtros.</p>'}</div></div>`}
const TABS=(k,list)=>`<div class="tabs" role="tablist">${list.map(([id,l])=>`<button role="tab" data-act="tab" data-a="${k}:${id}" aria-selected="${S.a[k]===id}">${l}</button>`).join('')}</div>`;
function vReportes(){const t=S.a.rt;return TABS('rt',[['sem','Semana'],['ind','Indicadores del mes'],['cal','Calificaciones']])+(t==='sem'?repBody(ORGS.map((x,i)=>i)):t==='ind'?vIndic():vCalifs())}
const MONTHS=['Diciembre 2026 (hasta hoy)','Noviembre 2026','Octubre 2026'];
function vIndic(){const A=S.a,m=A.im,orgs=A.io>=0?[A.io]:ORGS.map((x,i)=>i);
 const del=ORD.filter(x=>orgs.includes(x.org)&&ost(x)===3),late=del.filter(x=>x.late).length;
 const base=[null,{v:1140,t:97.8,r:6,rr:6,res:1.2,cal:4.4},{v:1065,t:96.1,r:9,rr:9,res:2.1,cal:4.3}][m];
 const tot=m?base.v:del.length,pct=m?base.t:del.length?Math.round((1-late/del.length)*1000)/10:100;
 const cl=m?{n:base.r,ok:base.rr}:{n:CLAIMS.filter(c=>orgs.includes(c.org)).length,ok:CLAIMS.filter(c=>orgs.includes(c.org)&&c.est==='Resuelto').length};
 const by=orgs.map(i=>[short(i),m?Math.round(base.v*[.05,.3,.45,.2][i%4]):ORD.filter(x=>x.org===i).length]),mx=Math.max(1,...by.map(b=>b[1]));
 const wk=m?[[1,98],[2,97],[3,99],[4,96]]:[[1,99],[2,pct]];
 return `<div class="fields">${sel('im','Mes',opts(MONTHS,m),'data-a="im"')}${sel('io','Organización',`<option value="-1">Todas</option>`+opts(ORGS,A.io,(x,i)=>i,x=>x.n),'data-a="io"')}<div class="tf" style="flex:none"><button class="btn" data-act="xls" data-a="ind">${I('download')}Descargar Excel</button></div></div>
 <div class="kpis"><div class="card fl kpi"><b>${String(pct).replace('.',',')}%</b><span class="bs">entregas a tiempo · ${tot} viandas</span></div><div class="card fl kpi"><b>${cl.n}</b><span class="bs">reclamos · ${cl.ok} resueltos</span></div><div class="card fl kpi"><b>${m?String(base.res).replace('.',','):'1,5'} días</b><span class="bs">tiempo medio de resolución</span></div><div class="card fl kpi"><b style="font-size:26px">${stars(m?base.cal:4.5)}</b><span class="bs">calificación promedio · ${String(m?base.cal:4.5).replace('.',',')}</span></div></div>
 <div class="twocol" style="margin-top:16px"><div class="card el"><h2 class="tm" style="margin-bottom:8px">Pedidos por organización</h2>${by.map(([n,v])=>`<div style="margin:10px 0"><div class="row sb bm"><span style="color:var(--ink)">${esc(n)}</span><span>${v}</span></div><div class="bar"><i style="width:${v/mx*100}%"></i></div></div>`).join('')}</div>
 <div class="card el"><h2 class="tm" style="margin-bottom:8px">Entregas a tiempo por semana</h2>${wk.map(([w,v])=>`<div style="margin:10px 0"><div class="row sb bm"><span style="color:var(--ink)">Semana ${w}</span><span>${String(v).replace('.',',')}%</span></div><div class="bar"><i style="width:${v}%"></i></div></div>`).join('')}<p class="bs">Meta: 95% de entregas a tiempo.</p></div></div>`}
function vReclamos(){const f=CLAIMS.filter(c=>S.cf==='Todos'||c.est===S.cf);
 return `<div class="chips" style="margin:8px 0 12px">${['Todos','Abierto','En curso','Resuelto'].map(e=>`<button class="chip" data-act="cf" data-a="${e}" aria-pressed="${S.cf===e}">${e} <small>${e==='Todos'?CLAIMS.length:CLAIMS.filter(c=>c.est===e).length}</small></button>`).join('')}</div>
 <div class="cards">${f.map(c=>{const u=U(c.uid);return `<div class="card el"><div class="row sb"><span class="pill ${c.est==='Resuelto'?'ok':c.est==='En curso'?'pri':'warn'}">${c.est}</span><span class="bs">${esc(c.t)}</span></div>
  <div class="tm" style="margin:8px 0 2px">${esc(c.mot)}</div><div class="bs">${esc(u.n)} · ${esc(short(c.org))} · ${dayLbl(c.day)} · ${esc(c.plato)}</div>
  ${c.txt?`<p class="bm" style="color:var(--ink)">“${esc(c.txt)}”</p>`:''}${c.foto?`<img src="${c.foto}" alt="Foto del reclamo" style="max-width:100%;max-height:140px;border-radius:8px;margin:4px 0">`:''}
  ${c.resp?`<div class="note ok" style="margin-top:8px">${I('mark_email_read')}<span>Respuesta enviada: ${esc(c.resp)}</span></div>`:`<div class="row" style="margin-top:8px">${c.est==='Abierto'?`<button class="btn ton" data-act="cl1" data-a="${c.id}">Tomar</button>`:''}<button class="btn" data-act="cl2" data-a="${c.id}">Resolver</button></div>`}</div>`}).join('')||'<p class="bm">No hay reclamos en este estado.</p>'}</div>`}
function vAccesos(){const r=['Admin','RRHH','Usuario'],list=USERS.filter(u=>u.act).sort((a,b)=>r.indexOf(a.role)-r.indexOf(b.role)||b.li-a.li),old=list.filter(u=>u.li>=90),dr=USERS.filter(u=>u.delReq&&!u.delDone);
 const ago=d=>d===0?'hoy':d===1?'ayer':`hace ${d} días`;
 return `<div class="note" style="margin:8px 0 12px">${I('event_repeat')}<span>Revisión trimestral de accesos. Última: ${S.revDone||'1 de octubre de 2026'}. Próxima: 1 de enero de 2027, se avisa por mail a los admins.</span></div>
 <div class="kpis">${r.map(x=>`<div class="card fl kpi"><b>${list.filter(u=>u.role===x).length}</b><span class="bs">${x==='Usuario'?'usuarios':x==='RRHH'?'RRHH':'admins'}</span></div>`).join('')}<div class="card fl kpi"><b>${old.length}</b><span class="bs">sin ingresar hace 90 días o más</span></div></div><div class="sp"></div>
 ${dr.length?`<div class="card el" style="margin-bottom:12px"><h2 class="tm">Pedidos de borrado de datos</h2>${dr.map(u=>`<div class="li" style="padding:8px 0">${I('person_off')}<div class="tx"><div>${esc(u.n)}</div><div class="bs">${esc(u.mail)} · pedido hoy</div></div><button class="btn ton" data-act="deldone" data-a="${u.id}">Marcar atendido</button></div>`).join('')}</div>`:''}
 <div class="card el" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>Nombre</th><th>Perfil</th><th>Organización</th><th>Último ingreso</th><th></th></tr></thead><tbody>
 ${list.map(u=>`<tr><td style="font-weight:500">${esc(u.n)}</td><td><span class="pill ${u.role==='Admin'?'pri':''}">${u.role}</span></td><td>${u.org<0?'Fly Kitchen':esc(short(u.org))}</td><td>${u.li>=90?`<span class="pill warn">${ago(u.li)}</span>`:ago(u.li)}</td><td>${u.li>=90?`<button class="btn txt" data-act="baja" data-a="${u.id}">Dar de baja</button>`:''}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-act="revdone">${I('task_alt')}Marcar revisión como hecha</button></div>`}
function vAyuda(){const G={usuario:[['restaurant','Hacer el pedido','Tocá Pedir, elegí principal y postre para cada día abierto y al final tocá Finalizar pedido.'],['schedule','Horario límite','Cada día se cierra a la hora que fijó tu empresa. Después no se puede pedir ni cambiar.'],['edit','Cambiar o cancelar','En Mis pedidos, mientras el día siga abierto.'],['timeline','Seguimiento','En Mis pedidos ves si tu pedido está en producción o entregado.'],['report','Reportar un problema','En un pedido entregado, tocá Reportar problema. Te avisamos cuando se resuelva.'],['star','Calificar','Puntuá cada plato: nos ayuda a mejorar el menú.']],
 rrhh:[['groups','Ver los pedidos','En Pedidos ves la semana actual y las anteriores. Tocá una celda abierta para pedir o anular por alguien.'],['upload_file','Cargar por Excel','Copiá la plantilla, completala con números y pegala. Si hay errores se marcan en rojo.'],['badge','Empleados','Altas, bajas, licencias y dietas autorizadas.'],['download','Descargar','El Excel de tu organización no incluye DNI ni mails.']],
 admin:[['menu_book','Menús','Cada organización tiene su menú. Programá cuándo se publica y cuándo se abren los pedidos.'],['apartment','Organizaciones','Horario límite, días, dietas y límite de viandas de cada empresa.'],['report','Reclamos','Tomá el reclamo, resolvelo y escribí la respuesta: al usuario le llega por mail.'],['bar_chart','Indicadores','En Reportes, la pestaña Indicadores del mes muestra entregas a tiempo, reclamos y calificación.'],['manage_accounts','Revisión de accesos','Cada trimestre revisá quién tiene cada perfil y dá de baja a quien ya no lo necesita.'],['history','Actividad','Todo lo que hacen admins y RRHH queda registrado y no se puede borrar.'],['settings','Configuración','Datos generales de la app, como el número de WhatsApp de atención.']]}[S.role];
 return `<p class="bm" style="margin:8px 0 16px">Guía rápida para el perfil ${me().role}.</p><div class="cards">${G.map(([i,t,d])=>`<div class="card el"><div class="row" style="gap:12px;margin-bottom:6px"><span class="ic" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--sec-c);color:var(--on-sec-c)">${I(i)}</span><span class="tm">${t}</span></div><p class="bm" style="margin:0">${d}</p></div>`).join('')}</div>
 ${CFG.waOn&&S.role!=='admin'?`<div class="card fl" style="margin-top:16px"><div class="row sb"><span class="tm">¿Necesitás más ayuda?</span><button class="btn ton" data-act="wa">${I('chat')}Escribinos por WhatsApp</button></div></div>`:''}`}
function vAPedidos(){const A=S.a,f=ORD.filter(x=>(A.po<0||x.org===A.po)&&(A.pd<0||x.day===A.pd)&&(!A.pq||U(x.uid).n.toLowerCase().includes(A.pq.toLowerCase())));
 return `<div class="fields" style="margin-top:8px">${sel('po','Organización',`<option value="-1">Todas</option>`+opts(ORGS,A.po,(x,i)=>i,x=>x.n),'data-a="po"')}${sel('pd','Día',`<option value="-1">Todos</option>`+opts(D7,A.pd,(x,i)=>i,(x,i)=>dayLbl(i)),'data-a="pd"')}${inp('pq','Buscar usuario',A.pq,'search','data-in="pq"')}
 <div class="tf btns"><button class="btn out" data-act="go" data-a="carga">${I('upload_file')}Cargar por Excel</button><button class="btn hide-c" data-act="neword">${I('add')}Agregar pedido</button></div></div>
 <p class="bm" style="margin:0 0 12px">${f.length} pedidos</p>
 <div class="card el" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>Usuario</th><th>Organización</th><th>Día</th><th>Principal</th><th>Postre</th><th></th></tr></thead><tbody>
 ${f.slice(0,60).map(x=>`<tr class="${x.id===A.hl?'hl':''}"><td style="font-weight:500">${esc(U(x.uid).n)}</td><td>${esc(short(x.org))}</td><td style="white-space:nowrap">${dayLbl(x.day)}</td><td>${esc(x.p)}</td><td>${esc(x.q)}</td>
 <td style="white-space:nowrap"><button class="ib" data-act="trace" data-a="${x.id}" aria-label="Seguimiento">${I('timeline')}</button><button class="ib" data-act="editord" data-a="${x.id}" aria-label="Editar">${I('edit')}</button><button class="ib" data-act="delord" data-a="${x.id}" aria-label="Eliminar">${I('delete')}</button></td></tr>`).join('')||'<tr><td colspan="6">No hay pedidos con esos filtros.</td></tr>'}</tbody></table></div></div>
 ${f.length>60?`<p class="bs">Mostrando 60 de ${f.length}. Usá los filtros para acotar.</p>`:''}
 <button class="fab fabx hide-x" data-act="neword" aria-label="Agregar pedido">${I('add')}Pedido</button>`}
function vMenus(){const A=S.a,M=MENUS[A.mo],o=ORGS[A.mo];if(!o.dias[A.md])A.md=D7.find(i=>o.dias[i])??0;const d=M[A.md];
 const list=(k,t)=>`<h3 class="tm" style="margin:16px 0 4px">${t}</h3>${d[k].map((p,j)=>`<div class="mrow">${tf('mi'+k+j,(k==='p'?'Opción ':'Postre ')+(j+1),`<input id="mi${k}${j}" list="lib" value="${esc(p)}" data-mi="${k}:${j}">`)}<button class="ib" data-act="delmi" data-a="${k}:${j}" aria-label="Quitar">${I('close')}</button></div>`).join('')}
  <button class="btn txt" data-act="addmi" data-a="${k}">${I('add')}Agregar ${k==='p'?'principal':'postre'}</button>`;
 return `<p class="bm" style="margin:8px 0">Cada organización tiene su propio menú. Lo que cambies acá lo ven solo sus usuarios.</p>
 <div class="fields">${sel('mo','Organización',opts(ORGS,A.mo,(x,i)=>i,x=>x.n),'data-a="mo"')}${sel('mw','Semana',opts(['7 al 13 dic · publicada','14 al 20 dic · programada'],0))}</div>
 <div class="chips">${D7.filter(i=>o.dias[i]).map(i=>`<button class="chip" data-act="md" data-a="${i}" aria-pressed="${i===A.md}">${DN[i].slice(0,3)} ${7+i} <small>${M[i].off?'sin servicio':M[i].fer?'feriado':M[i].p.length+' platos'}</small></button>`).join('')}</div>
 <div class="twocol" style="margin-top:12px"><div class="card el">
  <h2 class="tl">${DN[A.md]} ${7+A.md}</h2>
  ${sw('off','Hay servicio este día','',!d.off,'data-dt')}${sw('fer','Es feriado','Se muestra el aviso al usuario',d.fer,'data-dt')}
  ${d.off?`<div class="note" style="margin-top:12px">${I('event_busy')}<span>Este día no hay servicio: sus usuarios no lo ven en el pedido.</span></div>`:list('p','Principales')+(o.postre?list('q','Postres'):'<p class="bs">Esta organización no tiene postre.</p>')}
  <datalist id="lib">${LIB.map(p=>`<option value="${esc(p)}">`).join('')}</datalist></div>
 <div><div class="card fl"><h2 class="tm">${I('event_upcoming')} Programar la semana del 14 al 20</h2><p class="bs">El menú se publica y los pedidos se abren solos en la fecha y hora que elijas. Cada día se cierra según el horario límite de la organización.</p>
  <div class="fields">${inp('pmd','Publicar menú el','2026-12-11','date')}${inp('pmh','Hora','09:00','time')}</div>
  <div class="fields">${inp('pod','Abrir pedidos el','2026-12-11','date')}${inp('poh','Hora','12:00','time')}</div>
  <button class="btn ton" data-act="prog">${I('schedule_send')}Programar</button></div>
  <div class="card fl" style="margin-top:12px"><h2 class="tm">Biblioteca de platos</h2><p class="bs">Al escribir un plato te sugiere los que ya usaste. También podés elegirlo de la lista.</p>
  <div class="fields">${sel('libp','Plato',opts(LIB,'',x=>x))}<div class="tf" style="flex:none"><button class="btn ton" data-act="fromlib">${I('playlist_add')}Agregar</button></div></div></div>
  <div class="card fl" style="margin-top:12px"><h2 class="tm">Copiar menú de otra organización</h2><div class="fields">${sel('mc','Desde',opts(ORGS.map((x,i)=>[x,i]).filter(x=>x[1]!==A.mo),'',x=>x[1],x=>x[0].n))}<div class="tf" style="flex:none"><button class="btn ton" data-act="copym">${I('content_copy')}Copiar</button></div></div></div></div></div>
 <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn out" data-act="savem">Guardar borrador</button><button class="btn" data-act="pubm">${I('publish')}Publicar ahora</button></div>`}
function vOrgs(){const A=S.a,c=ORGS[A.oo],DAY=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
 const ej=D7.find(d=>c.dias[d]&&d>=4)??D7.find(d=>c.dias[d])??0;
 return `<div class="fields" style="margin-top:8px">${sel('oo','Organización',opts(ORGS,A.oo,(x,i)=>i,x=>x.n),'data-a="oo"')}<div class="tf" style="flex:none"><button class="btn out" data-act="neworg">${I('add_business')}Nueva organización</button></div></div>
 <div class="cards cards3">
 <div class="card el"><h2 class="tm">${I('schedule')} Horario límite</h2><p class="bs">Propio de esta empresa: cada organización puede tener otro. Después del último horario no se puede pedir.</p>
  <h3 class="ts" style="margin:12px 0 4px">Todos los menús hasta</h3>
  <div class="fields">${inp('cc','Hora',c.corte,'time','data-cfgv="corte"')}${sel('cd','Del',opts([['ant','día anterior'],['mismo','mismo día']],c.dia,x=>x[0],x=>x[1]),'data-cfgv="dia"')}</div>
  ${sw('t2','Después, un rato más con un solo menú','Ej.: de 12 a 15 solo un plato o el menú sorpresa',c.t2.on,'data-t2')}
  ${c.t2.on?`<div class="fields" style="margin-top:8px">${inp('c2h','Hasta',c.t2.hasta,'time','data-t2v="hasta"')}${sel('c2m','Menú de ese horario',opts([['sorpresa','Sorpresa (lo que sobre)'],...[0,1,2,3,4].map(i=>[String(i),'Opción '+(i+1)+' del día'])],c.t2.modo==='sorpresa'?'sorpresa':String(c.t2.k),x=>x[0],x=>x[1]),'data-t2v="modo"')}</div>
  ${c.t2.hasta<=c.corte?`<div class="note err" style="margin-top:-4px">${I('error')}<span>La hora tiene que ser posterior a las ${c.corte}.</span></div>`:''}`:''}
  <div class="tramos">${[['ok','Hasta las '+c.corte,'Todos los menús'],...(t2on(A.oo)?[['warn','De '+c.corte+' a '+c.t2.hasta,c.t2.modo==='sorpresa'?'Solo menú sorpresa: el usuario no sabe qué plato le toca':'Solo la opción '+(c.t2.k+1)+(MENUS[A.oo][ej].p[c.t2.k]?' (el '+DN[ej].toLowerCase()+': '+MENUS[A.oo][ej].p[c.t2.k]+')':'')]]:[]),['off','Desde las '+endT(A.oo),'Cerrado: no se puede pedir']].map(([k,h,t])=>`<div class="tr ${k}"><span class="dot"></span><div><b>${esc(h)}</b><div class="bs">${esc(t)}</div></div></div>`).join('')}</div>
  <div class="note ok" style="margin-top:8px">${I('info')}<span>Ej.: para el ${dayLbl(ej).toLowerCase()}, ${t2on(A.oo)?`todos los menús hasta el ${t1Txt(A.oo,ej)} y ${t2Lbl(A.oo)} hasta las ${c.t2.hasta}.`:`se cierra el ${cutTxt(A.oo,ej)}.`}</span></div></div>
 <div class="card el"><h2 class="tm">${I('calendar_month')} Días de servicio</h2><div class="chips" style="flex-wrap:wrap;margin-top:12px">${DAY.map((d,i)=>`<button class="chip" data-act="sday" data-a="${i}" aria-pressed="${!!c.dias[i]}">${d}</button>`).join('')}</div>
  <h2 class="tm" style="margin-top:16px">${I('restaurant_menu')} Menú</h2>${sw('postre','Incluye postre','',c.postre)}${sw('d1','Dieta adaptada a patología','Solo usuarios autorizados',c.d1)}${sw('d2','Dieta sin TACC','Con certificado médico',c.d2)}</div>
 <div class="card el"><h2 class="tm">${I('production_quantity_limits')} Límite de viandas</h2>
  ${sw('sinlim','Sin límite','La organización puede pedir todas las viandas que quiera',!c.lim,'data-lim')}
  ${c.lim?`<div class="fields" style="margin-top:8px">${inp('cl','Máximo por semana',c.lim,'number','data-cfgv="lim" min="1" inputmode="numeric"')}</div>`:''}
  ${sw('activa','Organización activa','Si se desactiva, sus usuarios no pueden pedir',c.activa)}</div></div>
 <div class="row sb" style="margin-top:16px"><span class="bs">${(()=>{const l=LOG.find(l=>l.t.includes(c.n.split(' ')[0]));return l?esc(`Último cambio: ${l.w}, ${l.d.toLowerCase()} ${l.h}`):''})()}</span><button class="btn" data-act="saveorg">Guardar cambios</button></div>`}
function vConfig(){return `<p class="bm" style="margin:8px 0 16px">Datos generales de la app. Valen para todas las organizaciones.</p>
 <div class="twocol"><div class="card el"><h2 class="tm">${I('chat')} Atención por WhatsApp</h2><p class="bs">Es el número al que escriben los usuarios desde Inicio y desde Ayuda.</p>
  ${S.cerr?`<div class="note err" style="margin:8px 0">${I('error')}<span>${esc(S.cerr)}</span></div>`:''}
  <div class="fields" style="margin-top:8px">${inp('cwa','Número de WhatsApp',CFG.wa,'tel','placeholder="+54 9 351 123-4567" inputmode="tel"')}</div>
  ${CFG.waEj?`<div class="note" style="margin:-4px 0 12px">${I('info')}<span>Número de ejemplo: reemplazalo por el real cuando lo tengas.</span></div>`:''}
  <div class="fields">${inp('cwm','Mensaje que se escribe solo',CFG.waMsg)}</div>
  ${sw('waOn','Mostrar el botón a los usuarios','Si lo apagás, no aparece en Inicio ni en Ayuda',CFG.waOn,'data-gcfg')}
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="savecfg">Guardar cambios</button></div></div>
 <div class="card fl"><h2 class="tm">Así lo ve el usuario</h2><div class="sp"></div>${CFG.waOn?`<div class="card el" style="display:flex;gap:16px;align-items:center"><span class="ic">${I('chat')}</span><span><span class="tm">Atención por WhatsApp</span><br><span class="bs">Consultas sobre tu pedido · ${esc(CFG.wa)}</span></span></div>`:`<div class="note">${I('visibility_off')}<span>El botón está oculto para los usuarios.</span></div>`}</div></div>`}
function vUsuarios(){return TABS('ut',[['lista','Usuarios'],['accesos','Revisión de accesos']])+(S.a.ut==='lista'?vUsuLista():vAccesos())}
function vUsuLista(){const A=S.a,q=A.uq.toLowerCase(),list=USERS.filter(u=>u.act&&(A.uo===-2?u.org===-1:A.uo<0||u.org===A.uo)&&(!q||u.n.toLowerCase().includes(q)));
 const P=['Reportes','Pedidos','Menús','Organizaciones','Usuarios'];
 return `<div class="fields" style="margin-top:8px">${sel('uo','Organización',`<option value="-1">Todas</option><option value="-2" ${A.uo===-2?'selected':''}>Admins de Fly Kitchen</option>`+opts(ORGS,A.uo,(x,i)=>i,x=>x.n),'data-a="uo"')}${inp('uq','Buscar',A.uq,'search','data-in="uq"')}
 <div class="tf btns"><button class="btn out" data-act="impu">${I('upload_file')}Importar</button><button class="btn" data-act="newuser">${I('person_add')}Usuario</button></div></div>
 <div class="card el" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>Nombre</th><th>Organización</th><th>Perfil</th><th>Permisos o dieta</th><th>Sesiones</th><th></th></tr></thead><tbody>
 ${list.map(u=>`<tr><td><div style="font-weight:500">${esc(u.n)}</div><div class="bs">${esc(u.mail)}</div></td><td>${u.org<0?'Fly Kitchen':esc(short(u.org))}</td>
 <td><select class="tsel" data-role="${u.id}" aria-label="Perfil de ${esc(u.n)}">${opts(['Usuario','RRHH','Admin'],u.role,x=>x)}</select></td>
 <td>${u.role==='Admin'?`<div class="chips" style="flex-wrap:wrap">${P.map(p=>`<button class="chip" style="height:28px;padding:0 10px" data-act="perm" data-a="${u.id}:${p}" aria-pressed="${(u.perm||[]).includes(p)}">${p}</button>`).join('')}</div>`:`<span class="bs">${esc(u.diet)}</span>`}</td>
 <td>${u.ses?`${u.ses} <button class="btn txt" data-act="logoutall" data-a="${u.id}">Cerrar</button>`:'<span class="bs">Ninguna</span>'}</td>
 <td><button class="ib" data-act="baja" data-a="${u.id}" aria-label="Dar de baja a ${esc(u.n)}">${I('person_remove')}</button></td></tr>`).join('')}</tbody></table></div></div>`}
function vCalifs(){const A=S.a,f=COMMENTS.filter(c=>A.co<0||c[3]===A.co);const avg=[['Milanesa de cerdo a la napolitana',4.8,52],['Pollo al curry con arroz',4.6,41],['Tarta criolla',4.1,23],['Salteado de vegetales y fideos',3.7,18]];
 return `<div class="twocol" style="margin-top:8px"><div class="card el"><h2 class="tm" style="margin-bottom:8px">Promedio por plato · últimas 4 semanas</h2>${avg.map(([p,v,n])=>`<div class="li" style="padding:12px 0"><div class="tx"><div>${p}</div><div>${stars(v,n)}</div></div></div>`).join('')}</div>
 <div><div class="fields">${sel('co','Comentarios de',`<option value="-1">Todas las organizaciones</option>`+opts(ORGS,A.co,(x,i)=>i,x=>x.n),'data-a="co"')}</div>
 <div class="list">${f.map(c=>`<div class="li"><div class="tx"><div>${stars(c[1])} ${esc(c[0])}</div><div class="bs">${c[2]?esc(c[2]):'Sin comentario'} · ${esc(short(c[3]))}</div></div></div>`).join('')||'<div class="li">Sin comentarios.</div>'}</div></div></div>`}
function vActividad(){const u=me(),A=S.a,K={todo:'Todo',cambio:'Cambios',ingreso:'Ingresos',export:'Exportaciones',permiso:'Permisos'},IC={cambio:'edit',ingreso:'login',export:'download',permiso:'admin_panel_settings'};
 const f=LOG.filter(l=>(A.lk==='todo'||l.k===A.lk)&&(A.lq===-9||(A.lq===-1?l.role==='Admin':A.lq===-2?l.role==='Usuario':l.role==='RRHH'&&l.org===A.lq)));let lastD='';
 return `<div class="twocol" style="margin-top:8px"><div class="card el"><div class="row sb"><h2 class="tm">Línea de tiempo</h2><span class="bs row" style="gap:4px">${I('lock')}No se puede editar ni borrar</span></div>
 <div class="fields" style="margin-top:12px">${sel('lq','Quién',`<option value="-9">Todos</option><option value="-1" ${A.lq===-1?'selected':''}>Admins de Fly Kitchen</option><option value="-2" ${A.lq===-2?'selected':''}>Usuarios (ingresos y privacidad)</option>`+ORGS.map((o,i)=>`<option value="${i}" ${A.lq===i?'selected':''}>RRHH de ${esc(short(i))}</option>`).join(''),'data-a="lq"')}</div>
 <div class="chips" style="margin:0 0 4px">${Object.entries(K).map(([k,l])=>`<button class="chip" data-act="lk" data-a="${k}" aria-pressed="${A.lk===k}">${l}</button>`).join('')}</div>
 <div class="tl-wrap">${f.map(l=>{const hd=l.d!==lastD?`<div class="tl-day">${esc(l.d)}</div>`:'';lastD=l.d;const au=USERS.find(x=>x.n===l.w)||{n:l.w,id:0};return `${hd}<div class="tl-it"><div class="who">${AV(au,24)}${esc(l.w)} ${l.role!=='Admin'?`<span class="pill" style="height:20px">${l.role} · ${esc(short(l.org))}</span>`:''}<span class="bs" style="font-weight:400">· ${esc(l.h)}</span></div><p class="row" style="gap:6px">${I(IC[l.k])}${esc(l.t)}</p></div>`}).join('')||'<p class="bm">No hay actividad con esos filtros.</p>'}</div></div>
 <div><div class="card el"><h2 class="tm">Cerrar sesiones</h2><p class="bs">Cierra todas las sesiones abiertas de una persona en todos sus dispositivos.</p>
 <div class="fields">${sel('lu','Usuario',opts(USERS.filter(x=>x.act),u.id,x=>x.id,x=>x.n+(x.org<0?' (admin)':' · '+short(x.org))))}<div class="tf" style="flex:none"><button class="btn dan" data-act="logoutsel">${I('logout')}Cerrar</button></div></div></div>
 <div class="card el" style="margin-top:12px"><h2 class="tm">Ingresos bloqueados</h2><div class="list" style="background:none;margin:8px -16px 0">${[['nora.vega@anjor.com.ar','3 intentos fallidos, se pidió captcha','hoy 8:14'],['desconocido@gmail.com','5 intentos, captcha no resuelto','ayer 23:02']].map(r=>`<div class="li">${I('gpp_maybe')}<div class="tx"><div>${r[0]}</div><div class="bs">${r[1]} · ${r[2]}</div></div></div>`).join('')}</div></div></div></div>`}
const V={inicio:vInicio,pedido:vPedido,mis:vMis,calificar:vCalif,perfil:vPerfil,equipo:vEquipo,empleados:vEmpleados,rreportes:vRReportes,reportes:vReportes,apedidos:vAPedidos,menus:vMenus,orgs:vOrgs,usuarios:vUsuarios,califs:vCalifs,actividad:vActividad,carga:vCarga,reclamos:vReclamos,ayuda:vAyuda,config:vConfig};

/* ---------- Estructura ---------- */
function shell(){const u=me(),nav=NAV[S.role],cur=S.v,compact=dev.clientWidth<840,navCur=cur==='carga'?S.back:cur;
 const pend=S.role==='usuario'?myOrd(u).filter(x=>x.day<3&&!RATED[x.id]).length:0,openC=CLAIMS.filter(c=>c.est==='Abierto').length;
 const item=([id,l,ic])=>`<button data-act="go" data-a="${id}" ${id===navCur?'aria-current="page"':''}><i>${I(ic)}${id==='calificar'&&pend?`<span class="dot">${pend}</span>`:''}${id==='reclamos'&&openC?`<span class="dot">${openC}</span>`:''}</i>${l}</button>`;
 const bottom=nav.length>5?nav.slice(0,4).map(item).join('')+`<button data-act="more" ${nav.slice(4).some(n=>n[0]===navCur)?'aria-current="page"':''}><i>${I('more_horiz')}</i>Más</button>`:nav.map(item).join('');
 const fab=S.role==='usuario'?`<button class="fab" data-act="go" data-a="pedido" aria-label="Nuevo pedido">${I('edit_square')}</button>`:'';
 return `<div class="shell"><nav class="rail" aria-label="Secciones">${fab}${nav.map(item).join('')}</nav>
 <header class="top">${cur==='carga'?`<button class="ib" data-act="go" data-a="${S.back}" aria-label="Volver">${I('arrow_back')}</button>`:compact&&cur===nav[0][0]?LOGO(40):''}<h1 class="ttl">${cur==='inicio'?'':compact?TC[cur]||TITLES[cur]:TITLES[cur]}</h1>
  <button class="ib" data-act="umenu" aria-label="Cuenta" aria-expanded="${S.menu}">${AV(u,32)}</button></header>
 <main class="main" id="main">${V[cur]()}<p class="foot">Maqueta con datos de ejemplo · hoy es ${NOW.txt}</p></main>
 <nav class="nav" aria-label="Secciones">${bottom}</nav></div>
 ${S.menu?`<div class="menu" role="menu"><div class="li" style="border:0">${AV(u)}<div class="tx"><div>${esc(u.n)}</div><div class="bs">${esc(u.mail)}</div></div></div><hr>
  <button data-act="go" data-a="perfil" role="menuitem">${I('person')}Mi perfil</button><button data-act="go" data-a="ayuda" role="menuitem">${I('help')}Ayuda</button><button data-act="logout" role="menuitem">${I('logout')}Cerrar sesión</button>${u.role==='Admin'?`<button data-act="logoutall" data-a="${u.id}" role="menuitem">${I('devices')}Cerrar sesión en todos los dispositivos</button>`:''}</div>`:''}
 ${S.sheet?`<div class="scrim" data-act="closesheet" style="place-items:end stretch;padding:0"></div><div class="sheet" role="dialog" aria-label="Más secciones"><div class="hd"></div>${nav.slice(4).map(([id,l,ic])=>`<button data-act="go" data-a="${id}">${I(ic)}${l}</button>`).join('')}</div>`:''}`}
function draw(){
 const sc=$('#main')?.scrollTop||0,keep=S.keep;S.keep=0;
 const ae=document.activeElement,focus=ae?.id||(ae?.dataset?.x?'[data-x="'+ae.dataset.x+'"]':null);
 dev.innerHTML=(S.logged?shell():login())+(S.dlg?`<div class="scrim"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dt"><h2 id="dt">${S.dlg.t}</h2>${S.dlg.b}<div class="acts">${S.dlg.a.map(([l,c,act,arg])=>`<button class="btn ${c}" data-act="${act}" data-a="${esc(arg??'')}">${l}</button>`).join('')}</div></div></div>`:'')+(S.snack?`<div class="snack" role="status">${esc(S.snack)}</div>`:'');
 if(keep&&$('#main'))$('#main').scrollTop=sc;
 if(focus&&S.refocus){const e=focus.startsWith('[')?dev.querySelector(focus):document.getElementById(focus);if(e){e.focus();if(e.setSelectionRange&&!['number','time','date','email'].includes(e.type))e.setSelectionRange(e.value.length,e.value.length)}}S.refocus=0;
 if(S.dlg&&!dev.querySelector('.dlg').contains(document.activeElement))dev.querySelector('.dlg input,.dlg select,.dlg textarea,.dlg button')?.focus();
}
function go(v){if(v==='carga'){S.back=S.v==='carga'?S.back:S.v;S.xg={};S.xunk=[];if(S.role==='admin')S.a.xo=S.a.po>=0?S.a.po:0}
 S.v=v;S.menu=false;S.sheet=false;
 if(v==='pedido'&&S.vprev!=='pedido'&&!S.keepStep){const u=me(),days=svc(u.org),f=days.findIndex(d=>!closed(u.org,d));S.step=f<0?days.length:f}
 S.keepStep=0;S.vprev=v;draw();$('#main')&&($('#main').scrollTop=0)}
function setRole(r){S.role=r;S.snack='';S.em=undefined;S.pw=undefined;S.draft=null;S.step=0;S.two=false;S.err='';S.menu=false;S.dlg=null;$$('#rl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===r));if(S.logged){S.v=NAV[r][0][0];S.vprev=null;afterIn();return}draw()}
function setView(v){stage.className='stage '+v;$$('#vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));draw()}

/* ---------- Acciones ---------- */
const dayOpts=(o,sel,adm)=>svc(o).filter(d=>adm||!closed(o,d)).map(d=>`<option value="${d}" ${d===sel?'selected':''}>${dayLbl(d)}${closed(o,d)?' (cerrado)':''}</option>`).join('');
const formP=(o,d)=>{const m=MENUS[o][d]||MENUS[o][0];return S.role==='admin'?[...m.p,...(t2on(o)&&ORGS[o].t2.modo==='sorpresa'?[SORP]:[])]:dayP(o,d)};
function ordForm(o,day,p,q,uidSel){const m=MENUS[o][day]||MENUS[o][0],adm=S.role==='admin';
 return `${adm?`<p class="bs" style="margin-top:0">Como admin podés cargar pedidos aunque el día ya esté cerrado.</p>`:''}<div class="fields">${uidSel!==undefined?sel('fo','Organización',opts(ORGS,o,(x,i)=>i,x=>x.n),'data-fo="1"')+sel('fu','Usuario',opts(orgUsers(o),uidSel,x=>x.id,x=>x.n)):''}${sel('fd','Día',dayOpts(o,day,adm),'data-fo="1"')}</div>
 <div class="fields">${sel('fp','Principal',opts(['No consume',...formP(o,day)],p,x=>x))}${ORGS[o].postre?sel('fq','Postre',opts(['No consume',...m.q],q,x=>x)):''}</div>`}
function tsv(o){const cols=xCols(o);const h=['Nombre',...cols.map(([d,k])=>`${DN[d].slice(0,3)} ${7+d} ${k==='p'?'principal':'postre'}`)];return [h,...xPeople(o).map(p=>[p.n,...cols.map(()=>'')])].map(r=>r.join('\t')).join('\n')+'\n'}
const ACT={
 go:a=>go(a),
 step:a=>{S.step=+a;draw();$('#main').scrollTop=0},
 more:()=>{S.sheet=true;draw()},closesheet:()=>{S.sheet=false;draw()},
 umenu:()=>{S.menu=!S.menu;draw()},
 eye:()=>{S.em=$('#em').value;S.pw=$('#pw').value;S.showpw=!S.showpw;draw();$('#pw').focus()},
 wa:()=>snack('Abre WhatsApp con el '+CFG.wa+' y el mensaje: "'+CFG.waMsg+'"'),
 savecfg:()=>{const n=$('#cwa').value.trim(),m=$('#cwm').value.trim();if(!/^\+?[\d\s-]{8,}$/.test(n)){S.cerr='Escribí un número válido, con código de país y de área. Ej.: +54 9 351 123-4567';S.keep=1;draw();return}S.cerr='';if(n!==CFG.wa){log('cambió el número de WhatsApp de atención a '+n);CFG.waEj=false}CFG.wa=n;CFG.waMsg=m||CFG.waMsg;S.keep=1;snack('Configuración guardada.')},
 forgot:()=>dlg('Recuperar contraseña',`<p class="bm">Te mandamos un link para crear una contraseña nueva. Nunca te vamos a pedir tu contraseña actual por mail.</p>${inp('fm','Mail',$('#em')?.value||me().mail,'email')}`,[['Cancelar','txt','close'],['Enviar link','','forgot2']]),
 forgot2:()=>{S.dlg=null;snack('Si el mail está registrado, te llega el link en unos minutos.')},
 close:closeDlg,
 back2:()=>{S.two=false;draw()},
 logout:()=>{S.logged=false;S.menu=false;S.dlg=null;S.err='';S.showpw=false;draw()},
 logoutall:a=>{const u=U(+a),self=u.id===me().id;S.menu=false;dlg('¿Cerrar sesión en todos los dispositivos?',`<p class="bm">${self?'Se cierran tus':'Se cierran las'} ${u.ses||0} sesiones abiertas${self?'':' de '+esc(u.n)}, en todos los dispositivos. ${self?'Vas a tener que volver a ingresar.':'Va a tener que volver a ingresar.'}</p>`,[['Cancelar','txt','close'],['Cerrar sesiones','dan','logoutall2',a]])},
 logoutsel:()=>ACT.logoutall($('#lu').value),
 logoutall2:a=>{const u=U(+a);S.dlg=null;if(u.id===me().id){S.logged=false;S.err='';snack('Cerraste sesión en todos tus dispositivos.')}else{u.ses=0;log('cerró todas las sesiones de '+u.n);S.keep=1;snack('Se cerraron las sesiones de '+u.n+'.')}},
 chpw:()=>dlg('Cambiar contraseña',`${inp('p1','Contraseña actual','','password')}${inp('p2','Contraseña nueva','','password')}<p class="bs">Mínimo 8 caracteres.</p>`,[['Cancelar','txt','close'],['Guardar','','chpw2']]),
 chpw2:()=>{S.dlg=null;snack('Contraseña actualizada.')},
 nophoto:()=>{delete S.photo[me().id];draw()},
 repeat:()=>{const u=me(),M=MENUS[u.org];S.draft=initDraft(u);openDays(u.org).forEach(d=>{S.draft[d]={p:M[d].p[PREV.p[d]%M[d].p.length]||'No consume',q:ORGS[u.org].postre?M[d].q[PREV.q[d]%Math.max(1,M[d].q.length)]:'No consume'}});S.step=svc(u.org).length;S.keepStep=1;go('pedido');snack('Cargamos lo que pediste la semana pasada en los días abiertos. Revisalo y confirmá.')},
 modify:a=>{const u=me();S.draft=initDraft(u);S.step=svc(u.org).indexOf(+a);S.keepStep=1;go('pedido')},
 cancelo:a=>{const x=ORD.find(o=>o.id===+a);dlg('¿Cancelar este pedido?',`<p class="bm">${dayLbl(x.day)} · ${esc(x.p)}</p>`,[['Volver','txt','close'],['Cancelar pedido','dan','cancelo2',a]])},
 cancelo2:a=>{ORD=ORD.filter(o=>o.id!==+a);S.draft=null;S.dlg=null;snack('Pedido cancelado.')},
 finish:()=>{const u=me();let n=0;Object.entries(S.draft).forEach(([d,v])=>{d=+d;if(!v.p||closed(u.org,d))return;const ex=ORD.find(o=>o.uid===u.id&&o.day===d);
   if(v.p==='No consume'){if(ex)ORD=ORD.filter(o=>o!==ex);return}
   if(ex){if(ex.p!==v.p||ex.q!==(v.q||'No consume'))(ex.hist??=[]).push({e:'Modificado',w:u.n,t:'hoy '+NOW.t});ex.p=v.p;ex.q=v.q||'No consume'}else ORD.push({id:oid++,org:u.org,uid:u.id,day:d,p:v.p,q:v.q||'No consume',hist:[{e:'Pedido',w:u.n,t:'hoy '+NOW.t}]});n++});
   if(!n){snack('Elegí al menos un principal en un día abierto antes de finalizar.');return}S.draft=null;S.step=0;go(S.role==='usuario'?'mis':'pedido');snack(`Pedido confirmado. Te enviaremos tus pedidos a ${u.mail}.`)},
 star:a=>{const [o,n]=a.split(':');(S.st??={})[o]=+n;S.keep=1;draw()},
 rate:a=>{const n=S.st?.[a];if(!n){snack('Elegí de 1 a 5 estrellas.');return}RATED[a]=n;S.keep=1;snack('¡Gracias! Registramos tu calificación.')},
 cell:a=>{const [id,d]=a.split(':').map(Number),p=U(id),x=ORD.find(o=>o.uid===id&&o.day===d);
  dlg(`${esc(p.n)} · ${dayLbl(d)}`,ordForm(p.org,d,x?.p||'No consume',x?.q||'No consume'),[x?['Anular pedido','txt','cell3',x.id]:null,['Cancelar','txt','close'],['Guardar','','cell2',id]].filter(Boolean))},
 cell2:a=>{const p=U(+a),d=+$('#fd').value,pp=$('#fp').value,qq=$('#fq')?.value||'No consume';let x=ORD.find(o=>o.uid===p.id&&o.day===d);
  if(pp==='No consume'){if(x)ORD=ORD.filter(o=>o!==x)}else if(x){x.p=pp;x.q=qq}else ORD.push({id:oid++,org:p.org,uid:p.id,day:d,p:pp,q:qq,hist:[{e:'Pedido',w:me().n+' (RRHH)',t:'hoy '+NOW.t}]});x=ORD.find(o=>o.uid===p.id&&o.day===d);if(x){x.hist??=[{e:'Pedido',w:me().n,t:'hoy '+NOW.t}];if(x.hist[0].w!==me().n||x.hist.length>1)x.hist.push({e:'Modificado',w:me().n,t:'hoy '+NOW.t})}log('cargó el pedido de '+p.n+' para el '+dayLbl(d).toLowerCase());S.dlg=null;S.keep=1;snack('Pedido de '+p.n+' guardado.')},
 cell3:a=>{const x=ORD.find(o=>o.id===+a);ORD=ORD.filter(o=>o.id!==+a);log('anuló el pedido de '+U(x.uid).n+' del '+dayLbl(x.day).toLowerCase());S.dlg=null;S.keep=1;snack('Se anuló el pedido de '+U(x.uid).n+'.')},
 xls:a=>(log(a==='rrhh'?'descargó el Excel de '+WEEKS[S.wk].toLowerCase():'descargó un Excel de reportes','export'),snack(a==='rrhh'?`Descarga el Excel de ${WEEKS[S.wk].toLowerCase()}: nombre, día y platos, sin DNI ni mails.`:'Descarga el Excel completo de lo filtrado (solo admins).')),
 addemp:()=>dlg('Agregar empleado',`${S.role==='admin'?sel('no','Organización',opts(ORGS,S.a.uo>=0?S.a.uo:0,(x,i)=>i,x=>x.n)):''}${inp('nn','Nombre y apellido')}${inp('nm','Mail','','email')}${inp('nd','D.N.I.','','text','inputmode="numeric"')}<p class="bs">Le llega un mail para crear su contraseña.</p>`,[['Cancelar','txt','close'],['Agregar','','addemp2']]),
 addemp2:()=>{const n=$('#nn').value.trim();if(!n){$('#nn').focus();return}const o=S.role==='admin'?+$('#no').value:me().org;USERS.push({id:uid++,n,org:o,mail:$('#nm').value||'sin-mail',dni:$('#nd').value,role:'Usuario',diet:'General',act:true,ses:0});log('dio de alta a '+n);S.dlg=null;S.keep=1;snack(n+' agregado.')},
 newuser:()=>ACT.addemp(),
 impu:()=>snack('En la app real sube un Excel con Nombre, Mail, DNI, Organización y Perfil, con la misma revisión de errores que la carga de pedidos.'),
 baja:a=>{const u=U(+a);dlg('¿Dar de baja a '+esc(u.n)+'?',`<p class="bm">No va a poder ingresar ni pedir. Sus pedidos anteriores quedan en los reportes.</p>`,[['Cancelar','txt','close'],['Dar de baja','dan','baja2',a]])},
 baja2:a=>{const u=U(+a);u.act=false;u.ses=0;S.dlg=null;S.keep=1;log('dio de baja a '+u.n);snack(u.n+' fue dado de baja.')},
 neword:()=>{const o=S.a.po>=0?S.a.po:0,d=svc(o)[0];dlg('Agregar pedido',ordForm(o,d,MENUS[o][d].p[0],'No consume',orgUsers(o)[0].id),[['Cancelar','txt','close'],['Guardar','','neword2']])},
 neword2:()=>{const o=+$('#fo').value,u=+$('#fu').value,d=+$('#fd').value;const ex=ORD.find(x=>x.uid===u&&x.day===d);if(ex)ORD=ORD.filter(x=>x!==ex);const x={id:oid++,org:o,uid:u,day:d,p:$('#fp').value,q:$('#fq')?.value||'No consume',hist:[{e:'Pedido',w:me().n+' (admin)',t:'hoy '+NOW.t}]};ORD.unshift(x);S.a.hl=x.id;S.a.po=-1;S.a.pd=-1;S.a.pq='';log('agregó un pedido para '+U(u).n);S.dlg=null;snack(ex?'Ya tenía pedido ese día: lo reemplazamos.':'Pedido agregado para '+U(u).n+'.')},
 editord:a=>{const x=ORD.find(o=>o.id===+a);S.edit=x.id;dlg('Editar pedido de '+esc(U(x.uid).n),ordForm(x.org,x.day,x.p,x.q),[['Cancelar','txt','close'],['Guardar','','editord2',a]])},
 editord2:a=>{const x=ORD.find(o=>o.id===+a);x.day=+$('#fd').value;x.p=$('#fp').value;x.q=$('#fq')?.value||'No consume';(x.hist??=[]).push({e:'Modificado',w:me().n+' (admin)',t:'hoy '+NOW.t});S.a.hl=x.id;log('editó el pedido de '+U(x.uid).n);S.dlg=null;S.keep=1;snack('Pedido actualizado.')},
 delord:a=>{const x=ORD.find(o=>o.id===+a);dlg('¿Eliminar este pedido?',`<p class="bm">${esc(U(x.uid).n)} · ${dayLbl(x.day)} · ${esc(x.p)}</p>`,[['Cancelar','txt','close'],['Eliminar','dan','delord2',a]])},
 delord2:a=>{const x=ORD.find(o=>o.id===+a);ORD=ORD.filter(o=>o.id!==+a);log('eliminó un pedido de '+U(x.uid).n);S.dlg=null;S.keep=1;snack('Pedido eliminado.')},
 xtpl:()=>{const t=tsv(xOrg());(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>snack('Plantilla copiada. Pegala en la celda A1 de un Excel vacío.'),()=>dlg('Plantilla',`<p class="bm">Copiá este texto y pegalo en la celda A1 de un Excel vacío.</p>${tf('tpl','Plantilla',`<textarea id="tpl" readonly style="min-height:160px;font-size:13px">${esc(t)}</textarea>`)}`,[['Listo','','close']]))},
 xsample:()=>{const o=xOrg(),cols=xCols(o);S.xg={};S.xunk=[];xPeople(o).forEach((p,r)=>cols.forEach(([d,k],c)=>{if(k==='q')return;if((r+c)%5===4)return;const m=MENUS[o][d];S.xg[p.id+':'+d+'p']=String((r+c)%m.p.length+1);if(ORGS[o].postre)S.xg[p.id+':'+d+'q']=String(r%m.q.length+1)}));const p0=xPeople(o)[2];if(p0&&cols[0])S.xg[p0.id+':'+cols[0][0]+'p']='9';S.keep=1;draw()},
 xclear:()=>{S.xg={};S.xunk=[];S.keep=1;draw()},
 xload:()=>{const o=xOrg();let n=0;xPeople(o).forEach(p=>openDays(o).forEach(d=>{const v=(S.xg[p.id+':'+d+'p']??'').trim();if(v==='')return;const k=+v,m=MENUS[o][d],ex=ORD.find(x=>x.uid===p.id&&x.day===d);if(ex)ORD=ORD.filter(x=>x!==ex);if(!k)return;
  const pp=k===6?SPECIAL['Patología']:k===7?SPECIAL['Sin TACC']:dayP(o,d)[k-1],qv=+(S.xg[p.id+':'+d+'q']||0);ORD.push({id:oid++,org:o,uid:p.id,day:d,p:pp,q:qv?m.q[qv-1]:'No consume',hist:[{e:'Pedido',w:me().n+' (Excel)',t:'hoy '+NOW.t}]});n++}));
  log('cargó '+n+' pedidos de '+short(o)+' desde Excel');S.xg={};const b=S.back;go(b);snack(n+' pedidos cargados.')},
 md:a=>{S.a.md=+a;S.keep=1;draw()},
 delmi:a=>{const [k,j]=a.split(':');MENUS[S.a.mo][S.a.md][k].splice(+j,1);S.keep=1;draw()},
 addmi:a=>{MENUS[S.a.mo][S.a.md][a].push('');S.keep=1;draw();const l=$$(`[data-mi^="${a}:"]`).pop();l?.focus()},
 fromlib:()=>{const p=$('#libp').value,d=MENUS[S.a.mo][S.a.md],k=MENU.some(m=>m.q.includes(p))||/flan|ensalada de frutas/i.test(p)?'q':'p';if(k==='q'&&!ORGS[S.a.mo].postre){snack('Esta organización no tiene postre.');return}d[k].push(p);S.keep=1;draw();snack(`Agregado a ${k==='p'?'principales':'postres'}.`)},
 copym:()=>{const src=+$('#mc').value;MENUS[S.a.mo]=MENUS[src].map(m=>({...m,p:[...m.p],q:[...m.q]}));log('copió el menú de '+short(src)+' a '+short(S.a.mo));S.keep=1;snack('Menú copiado. Revisalo y publicalo.')},
 savem:()=>{log('guardó un borrador del menú de '+short(S.a.mo));S.keep=1;snack('Borrador guardado. Los usuarios todavía no lo ven.')},
 pubm:()=>{log('publicó el menú de '+short(S.a.mo));S.keep=1;snack('Menú de '+short(S.a.mo)+' publicado.')},
 prog:()=>{const f=x=>x.split('-').reverse().join('/');log(`programó la semana del 14 al 20 de ${short(S.a.mo)}: menú el ${f($('#pmd').value)} ${$('#pmh').value}, pedidos el ${f($('#pod').value)} ${$('#poh').value}`);S.keep=1;snack(`Programado: los pedidos se abren el ${f($('#pod').value)} a las ${$('#poh').value}.`)},
 sday:a=>{const c=ORGS[S.a.oo];c.dias[+a]=c.dias[+a]?0:1;S.keep=1;draw()},
 saveorg:()=>{log('guardó la configuración de '+short(S.a.oo));S.keep=1;snack('Cambios guardados.')},
 neworg:()=>dlg('Nueva organización',`${inp('on','Nombre')}${inp('oc','Horario límite','12:00','time')}<p class="bs">Arranca con el menú y las reglas de DEMO. Después las ajustás.</p>`,[['Cancelar','txt','close'],['Crear','','neworg2']]),
 neworg2:()=>{const n=$('#on').value.trim();if(!n){$('#on').focus();return}ORGS.push({...ORGS[0],dias:[...ORGS[0].dias],t2:{...ORGS[0].t2,on:false},lim:0,n,corte:$('#oc').value||'12:00'});MENUS.push(MENUS[0].map(m=>({...m,p:[...m.p],q:[...m.q]})));S.a.oo=ORGS.length-1;log('creó la organización '+n);S.dlg=null;snack('Organización creada.')},
 perm:a=>{const [id,p]=a.split(':'),u=U(+id);u.perm=u.perm||[];const had=u.perm.includes(p);u.perm=had?u.perm.filter(x=>x!==p):[...u.perm,p];log((had?'le quitó a ':'le dio a ')+u.n+' el permiso '+p,'permiso');S.keep=1;draw()},
 lk:a=>{S.a.lk=a;S.keep=1;draw()},
 tab:a=>{const [k,v]=a.split(':');S.a[k]=v;draw()},
 cf:a=>{S.cf=a;S.keep=1;draw()},
 tosok:()=>{if(!$('#tosck').checked){snack('Marcá la casilla para aceptar.');return}const u=me();u.tos=true;u.tosAt='13/12/2026';S.dlg=null;log('aceptó los términos y la política de privacidad','ingreso');snack('¡Listo! Ya podés hacer tu pedido.')},
 terms:()=>dlg('Términos y privacidad',TERMS,[['Cerrar','','close']]),
 mydata:()=>{log('descargó sus datos personales','export');snack('En la app real se descarga un archivo con tus datos y todos tus pedidos.')},
 deldata:()=>dlg('¿Pedir que borren tus datos?',`<p class="bm">Fly Kitchen va a dar de baja tu cuenta y borrar tus datos personales. Los pedidos ya entregados quedan sin tu nombre para la facturación de tu empresa. Te respondemos por mail.</p>`,[['Cancelar','txt','close'],['Enviar pedido','dan','deldata2']]),
 deldata2:()=>{const u=me();u.delReq=true;S.dlg=null;S.keep=1;log('pidió que borren sus datos personales');snack('Pedido enviado. Te respondemos por mail.')},
 deldone:a=>{const u=U(+a);u.delDone=true;u.act=false;log('atendió el pedido de borrado de datos de '+u.n);S.keep=1;snack('Datos de '+u.n+' borrados y cuenta dada de baja.')},
 revdone:()=>{S.revDone='13 de diciembre de 2026';log('marcó como hecha la revisión trimestral de accesos','permiso');S.keep=1;snack('Revisión registrada. Próxima: 1 de enero de 2027.')},
 trace:a=>{const x=ORD.find(o=>o.id===+a);dlg('Seguimiento del pedido',`<p class="bm" style="margin-top:0">${esc(U(x.uid).n)} · ${dayLbl(x.day)} · ${esc(x.p)}</p><div class="tl-wrap">${trace(x).map(v=>`<div class="tl-it" style="${v.fut?'opacity:.45':''}"><div class="who">${esc(v.e)}</div><p style="margin-left:0">${v.fut?'Pendiente':esc(v.w)+' · '+esc(v.t)}</p></div>`).join('')}</div>`,[['Cerrar','','close']])},
 claim:a=>{const x=ORD.find(o=>o.id===+a);S.cfoto=null;dlg('Reportar un problema',`<p class="bm" style="margin-top:0">${dayLbl(x.day)} · ${esc(x.p)}</p>${sel('cmot','Motivo',opts(MOT,0,x=>x))}${tf('ctxt','Contanos qué pasó',`<textarea id="ctxt"></textarea>`)}<label class="btn out" for="cfoto" style="cursor:pointer">${I('add_a_photo')}Agregar foto</label><input type="file" id="cfoto" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"><span class="bs" id="cfn" style="margin-left:8px"></span>`,[['Cancelar','txt','close'],['Enviar','','claim2',a]])},
 claim2:a=>{const x=ORD.find(o=>o.id===+a);CLAIMS.unshift({id:cid++,oid:x.id,uid:x.uid,org:x.org,day:x.day,plato:x.p,mot:$('#cmot').value,txt:$('#ctxt').value.trim(),foto:S.cfoto,est:'Abierto',t:'recién'});S.dlg=null;S.keep=1;snack('Reclamo enviado. Te avisamos por mail cuando se resuelva.')},
 cl1:a=>{const c=CLAIMS.find(k=>k.id===+a);c.est='En curso';log('tomó el reclamo de '+U(c.uid).n);S.keep=1;draw()},
 cl2:a=>{const c=CLAIMS.find(k=>k.id===+a);dlg('Resolver reclamo',`<p class="bm" style="margin-top:0">${esc(U(c.uid).n)} · ${esc(c.mot)}</p>${tf('cresp','Respuesta para el usuario',`<textarea id="cresp"></textarea>`,'Le llega por mail al cerrar el reclamo.')}`,[['Cancelar','txt','close'],['Resolver y avisar','','cl3',a]])},
 cl3:a=>{const c=CLAIMS.find(k=>k.id===+a),r=$('#cresp').value.trim();if(!r){$('#cresp').focus();return}c.est='Resuelto';c.resp=r;log('resolvió el reclamo de '+U(c.uid).n);S.dlg=null;S.keep=1;snack('Reclamo resuelto. Se avisó a '+U(c.uid).n+' por mail.')}
};
const TERMS=`<p class="bm" style="color:var(--ink)">Fly Kitchen S.A. usa tus datos (nombre, DNI, mail, organización, dieta y pedidos) solo para preparar, rotular y entregar tus viandas, y para que tu empresa vea los pedidos de su gente.</p><ul class="bm" style="padding-left:18px;margin:8px 0"><li>No compartimos tus datos con nadie fuera de Fly Kitchen y tu empresa.</li><li>Tu dieta especial solo la ven RRHH de tu empresa y la cocina.</li><li>Podés descargar tus datos o pedir que los borremos desde Mi perfil.</li><li>Nunca te vamos a pedir tu contraseña por mail.</li></ul>`;
function enter(){S.logged=true;S.v=NAV[S.role][0][0];S.vprev=null;log('ingresó','ingreso');afterIn()}
function afterIn(){const u=me();if(!u.tos){S.dlg={t:'Antes de empezar',lock:1,b:`${TERMS}<label class="bm" style="cursor:pointer;margin-top:12px;color:var(--ink);display:flex;gap:12px;align-items:center"><input type="checkbox" id="tosck"> Leí y acepto los términos y la política de privacidad</label>`,a:[['Salir','txt','logout'],['Aceptar','','tosok']]}}draw()}
const norm=s=>String(s??'').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* Eventos */
dev.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&!t.disabled){e.preventDefault();ACT[t.dataset.act]?.(t.dataset.a);return}
 if(S.menu&&!e.target.closest('.menu')){S.menu=false;draw()}});
dev.addEventListener('submit',e=>{e.preventDefault();
 if(S.two){S.two=false;S.logged=true;S.v=NAV[S.role][0][0];S.vprev=null;log('ingresó con contraseña y código','ingreso');draw();return}
 const pw=$('#pw').value,em=$('#em').value.trim();S.em=em;S.pw=pw;
 if(S.fails>=3&&!$('#cap')?.checked){S.err='Marcá "No soy un robot" para seguir.';draw();return}
 if(!/^\S+@\S+\.\S+$/.test(em)||pw!=='demo1234'){S.fails++;S.cap_ok=false;S.err=S.fails>=3?'Mail o contraseña incorrectos. Por seguridad, completá el captcha.':`Mail o contraseña incorrectos (intento ${S.fails} de 3).`;draw();return}
 S.err='';S.fails=0;S.showpw=false;enter()});
dev.addEventListener('paste',e=>{const t=e.target;if(!t.dataset?.x)return;e.preventDefault();
 const txt=(e.clipboardData||window.clipboardData).getData('text');let rows=txt.replace(/\r/g,'').split('\n').filter(l=>l.length).map(l=>l.split('\t'));
 const o=xOrg(),people=xPeople(o),cols=xCols(o);S.xunk=[];
 if(rows.length&&norm(rows[0][0])==='nombre')rows=rows.slice(1);
 const named=rows.some(r=>r[0]&&!/^\d*$/.test(r[0].trim()));
 if(named){rows.forEach(r=>{const p=people.find(x=>norm(x.n)===norm(r[0]));if(!p){if(r[0].trim())S.xunk.push(r[0].trim());return}cols.forEach(([d,k],c)=>{const v=(r[c+1]??'').trim();S.xg[p.id+':'+d+k]=v})})}
 else{const r0=+t.dataset.r,c0=+t.dataset.c;rows.forEach((r,i)=>r.forEach((v,j)=>{const p=people[r0+i],cc=cols[c0+j];if(p&&cc)S.xg[p.id+':'+cc[0]+cc[1]]=v.trim()}))}
 S.keep=1;draw();snack(named?'Pegamos las filas por nombre de empleado.':'Pegamos el bloque desde la celda elegida.')});
dev.addEventListener('keydown',e=>{const t=e.target;if(!t.dataset?.x)return;const r=+t.dataset.r,c=+t.dataset.c,mv={ArrowDown:[1,0],Enter:[1,0],ArrowUp:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]}[e.key];
 if(!mv||((e.key==='ArrowRight'||e.key==='ArrowLeft')&&t.value&&t.selectionStart!==(e.key==='ArrowRight'?t.value.length:0)))return;const n=dev.querySelector(`[data-r="${r+mv[0]}"][data-c="${c+mv[1]}"]`);if(n){e.preventDefault();n.focus();n.select()}});
dev.addEventListener('change',e=>{const t=e.target,d=t.dataset,A=S.a;
 if(t.id==='cfoto'&&t.files[0]){const r=new FileReader();r.onload=()=>{S.cfoto=r.result;$('#cfn').textContent=t.files[0].name};r.readAsDataURL(t.files[0]);return}
 if(t.id==='ph'&&t.files[0]){const f=t.files[0];if(!/^image\//.test(f.type)){snack('Elegí una imagen.');return}const r=new FileReader();r.onload=()=>{S.photo[me().id]=r.result;draw();snack('Foto de perfil actualizada.')};r.readAsDataURL(f);return}
 if(t.type==='radio'&&(t.name==='p'||t.name==='q')&&S.v==='pedido'){const u=me(),k=svc(u.org)[S.step];(S.draft[k]??={})[t.name]=t.value;if(t.name==='p'&&!S.draft[k].q)S.draft[k].q='No consume';S.keep=1;draw();return}
 if(t.id==='cap'){S.cap_ok=t.checked;return}
 if(d.wk){S.wk=+t.value;S.keep=1;draw();return}
 if(d.xo){A.xo=+t.value;S.xg={};S.xunk=[];S.keep=1;draw();return}
 if(d.a){A[d.a]=+t.value;if(d.a==='mo')A.md=D7.find(i=>ORGS[A.mo].dias[i])??0;S.keep=1;draw();return}
 if(d.fo){const o=+($('#fo')?.value??ORD.find(x=>x.id===S.edit)?.org??(S.role==='rrhh'?me().org:0));
  if(t.id==='fo'){$('#fu').innerHTML=opts(orgUsers(o),0,x=>x.id,x=>x.n);$('#fd').innerHTML=dayOpts(o,-1,S.role==='admin')}
  const m2=MENUS[o][+$('#fd').value]||MENUS[o][0];{const fp=formP(o,+$('#fd').value);$('#fp').innerHTML=opts(['No consume',...fp],fp[0],x=>x)}if($('#fq'))$('#fq').innerHTML=opts(['No consume',...m2.q],'No consume',x=>x);return}
 if(d.dt){const m=MENUS[A.mo][A.md];if(d.dt==='off')m.off=!t.checked;else m.fer=t.checked;S.keep=1;draw();return}
 if(d.lim){ORGS[A.oo].lim=t.checked?0:(ORGS[A.oo].lastLim||100);S.keep=1;draw();return}
 if(d.t2){ORGS[A.oo].t2.on=t.checked;S.keep=1;draw();return}
 if(d.t2v){const g=ORGS[A.oo].t2;if(d.t2v==='hasta')g.hasta=t.value;else if(t.value==='sorpresa')g.modo='sorpresa';else{g.modo='plato';g.k=+t.value}S.keep=1;draw();return}
 if(d.gcfg){CFG[d.gcfg]=t.checked;log((t.checked?'mostró':'ocultó')+' el botón de WhatsApp de atención');S.keep=1;draw();return}
 if(d.cfg){ORGS[A.oo][d.cfg]=t.checked;S.keep=1;draw();return}
 if(d.cfgv){let v=t.type==='number'?Math.max(1,Math.round(+t.value)||1):t.value;ORGS[A.oo][d.cfgv]=v;if(d.cfgv==='lim')ORGS[A.oo].lastLim=v;S.keep=1;draw();return}
 if(d.diet){const u=U(+d.diet);u.diet=t.value;log((t.value==='General'?'quitó la dieta especial de ':'autorizó la dieta '+t.value+' de ')+u.n);snack(u.n+': '+(t.value==='General'?'dieta general.':'dieta '+t.value+' autorizada.'));return}
 if(d.lic){const u=U(+d.lic);u.lic=t.checked;log((t.checked?'marcó de licencia a ':'volvió a activar a ')+u.n);S.keep=1;snack(u.n+(t.checked?' quedó de licencia: no cuenta como sin pedido.':' volvió a estar activo.'));return}
 if(d.role){const u=U(+d.role);u.role=t.value;if(t.value==='Admin')u.perm=u.perm||['Reportes'];log('cambió el perfil de '+u.n+' a '+t.value,'permiso');S.keep=1;draw();snack(u.n+' ahora tiene perfil '+t.value+'.');return}});
dev.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(d.x){S.xg[d.x]=t.value.trim();clearTimeout(validate.t);validate.t=setTimeout(()=>{S.keep=1;S.refocus=1;draw()},400);return}
 if(d.mi){const [k,j]=d.mi.split(':');MENUS[S.a.mo][S.a.md][k][+j]=t.value;return}
 if(d.in==='eq'){S.eq=t.value;S.keep=1;S.refocus=1;draw();return}
 if(d.in){S.a[d.in]=t.value;S.keep=1;S.refocus=1;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!S.dlg?.lock&&(S.dlg||S.sheet||S.menu)){S.dlg=null;S.sheet=false;S.menu=false;draw()}});
$('#vw').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)setView(b.dataset.v)});
$('#rl').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)setRole(b.dataset.r)});
const ro=new ResizeObserver(()=>{const c=dev.clientWidth<840;if(c!==ro.c){ro.c=c;S.keep=1;draw()}});ro.observe(dev);
setView(innerWidth<760?'phone':'desk');
}
