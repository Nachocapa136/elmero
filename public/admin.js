const $=s=>document.querySelector(s);let M;
const show=on=>{$('#log').hidden=on;for(const i of ['#ed','#save','#pw','#out'])$(i).hidden=!on};
const api=(u,o={})=>fetch(u,{...o,headers:{'x-token':sessionStorage.t||'',...o.headers}}).then(r=>{if(r.status===401){sessionStorage.removeItem('t');show(false)}if(!r.ok)throw r.status;const t=r.headers.get('x-token');if(t)sessionStorage.t=t;return r.json()});
async function start(){if(!M){M=await api('/api/menu');draw()}show(true)}
$('#log').onsubmit=async ev=>{ev.preventDefault();try{await api('/api/login',{headers:{'x-user':$('#u').value.trim(),'x-pass':$('#p').value}})}catch{return alert('Usuario o contraseña incorrectos')}$('#p').value='';start()};
$('#out').onclick=()=>{sessionStorage.removeItem('t');location.reload()};
$('#pw').onsubmit=async ev=>{ev.preventDefault();const v=i=>$(i).value;if(v('#nu')!==v('#nu2'))return alert('Las contraseñas nuevas no coinciden');try{await api('/api/pass',{method:'POST',body:JSON.stringify({u:v('#cu').trim(),old:v('#old'),nu:v('#nu')})});ev.target.reset();alert('Contraseña cambiada')}catch(c){alert(c===403?'Usuario o contraseña actual incorrectos':c===400?'La nueva debe tener al menos 8 caracteres':'No se pudo cambiar')}};
const el=(t,p={},...k)=>{const x=Object.assign(document.createElement(t),p);x.append(...k);return x};
const field=(o,k,l)=>el('label',{},l,el('input',{value:o[k]??'',oninput:ev=>o[k]=ev.target.value}));
const photo=(o,k,l)=>el('div',{},l,o[k]?el('img',{src:o[k],width:90}):'',el('input',{type:'file',accept:'image/*',onchange:async ev=>{try{const i=await createImageBitmap(ev.target.files[0]),s=Math.min(1,1600/Math.max(i.width,i.height)),c=el('canvas',{width:i.width*s,height:i.height*s}),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));o[k]=(await api('/api/img',{method:'POST',headers:{'content-type':'image/jpeg'},body:b})).url;draw()}catch{alert('No se pudo subir la foto')}}}),btn('Quitar foto',()=>o[k]=''));
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:()=>{f();draw()}});
const del=(a,i)=>btn('Eliminar',()=>confirm('¿Eliminar?')&&a.splice(i,1));
function draw(){$('#ed').replaceChildren(el('article',{},field(M,'name','Nombre'),field(M,'sub','Subtítulo'),field(M,'info','Horarios y dirección'),field(M,'wa','WhatsApp (ej: 549351XXXXXXX)'),photo(M,'logo','Logo'),el('label',{},'Mensaje de WhatsApp. Se completan solos: {pedido} {total} {nombre} {entrega} {aclaraciones}',el('textarea',{rows:8,value:M.msg||'Hola El Mero! Quiero pedir:\n{pedido}\nTotal: {total}\nNombre: {nombre}\nEntrega: {entrega}\n{aclaraciones}',oninput:ev=>M.msg=ev.target.value}))),
...M.c.map((c,i)=>el('section',{},el('h2',{textContent:c.n}),field(c,'n','Categoría'),field(c,'s','Subtítulo'),photo(c,'f','Foto de la categoría'),
el('label',{},'Extras (separados por ;)',el('input',{value:c.x.join('; '),oninput:ev=>c.x=ev.target.value.split(';').map(t=>t.trim()).filter(Boolean)})),
el('div',{className:'g'},...c.p.map((p,j)=>el('article',{},field(p,'n','Producto'),field(p,'d','Ingredientes'),field(p,'v','Precios (ej: 12000, Doble 13000)'),photo(p,'f','Foto'),el('label',{},el('input',{type:'checkbox',checked:p.off,style:'width:auto',onchange:ev=>p.off=ev.target.checked}),' Ocultar (sin stock)'),del(c.p,j)))),
btn('+ Producto',()=>c.p.push({n:'Nuevo',d:'',v:'0',f:''})),del(M.c,i))),btn('+ Categoría',()=>M.c.push({n:'Nueva',s:'',f:'',p:[],x:[]})))}
$('#save').onclick=()=>api('/api/menu',{method:'PUT',body:JSON.stringify(M)}).then(()=>alert('Guardado'),c=>alert(c===401?'La sesión venció. Entrá de nuevo y tocá Guardar':'No se pudo guardar'));
if(sessionStorage.t)api('/api/session').then(start,()=>{});
