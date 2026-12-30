const $=s=>document.querySelector(s),e=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let M,cart=[];
const vs=v=>String(v).split(',').map(t=>{const n=t.match(/(\d+)\s*$/);return n&&[t.slice(0,n.index).replace('$','').trim(),+n[1]]}).filter(Boolean);
const opts=[];
fetch('/api/menu').then(r=>r.json()).then(d=>{M=d;$('#logo').src=d.logo;$('#sub').textContent=d.sub;
$('#hor').innerHTML='<b>Horarios</b>'+(d.hours??'Lunes a viernes: 00:00 a 14:30 y 20:00 a 23:45\nSábado: 20:00 a 23:45\nDomingo: 19:30 a 23:45').split('\n').filter(Boolean).map(l=>`<div>${e(l)}</div>`).join('')+`<b>Dirección</b><div>${e(d.dir??'Alsina y León y Pizarro')}</div>`;
$('nav').innerHTML=d.c.map((c,i)=>`<a href="#c${i}">${e(c.n)}</a>`).join('');
$('main').innerHTML=d.c.map((c,i)=>`<section id="c${i}"><h2>${e(c.n)}</h2><p class="sub">${e(c.s)}</p>${c.f?`<img class="ban" src="${e(c.f)}" alt="">`:''}<div class="g">${c.p.filter(p=>!p.off).map(p=>`<article>${p.f?`<img src="${e(p.f)}" alt="" loading="lazy">`:''}<h3>${e(p.n)}</h3><p>${e(p.d)}</p><div>${vs(p.v).map(([l,pr])=>add(c.n+' '+p.n+(l?' '+l:''),pr,p.d,(l||'Agregar')+' $'+pr)).join('')}</div></article>`).join('')}</div><p class="x">${c.x.map(t=>{const [[l,pr]=[]]=vs(t);return pr?add(l,pr,'',t):''}).join('')}</p></section>`).join('')});
function add(n,pr,d,label){opts.push({n,pr,d});return `<button data-a="${opts.length-1}">${e(label)}</button>`}
const total=()=>cart.reduce((s,i)=>s+i.q*i.pr,0);
function draw(){$('#bar').hidden=!cart.length;$('#bar').textContent='Ver pedido · $'+total();
$('#items').innerHTML=cart.map((i,k)=>`<p>${i.q} × ${e(i.n)} $${i.q*i.pr} <button data-m="${k}">−</button></p>`).join('')+`<b>Total $${total()}</b>`}
document.onclick=ev=>{const {a,m}=ev.target.dataset;if(a){const o=opts[a],x=cart.find(i=>i.n===o.n);x?x.q++:cart.push({...o,q:1});draw()}if(m){--cart[m].q||cart.splice(m,1);draw()}};
$('#bar').onclick=()=>$('dialog').showModal();
$('#send').onclick=()=>{if(!cart.length)return;if(!M.wa)return alert('Falta cargar el WhatsApp en el panel');if(!$('#nom').value)return alert('Escribí tu nombre');
const v={pedido:cart.map(i=>`• ${i.q} x ${i.n} $${i.q*i.pr}${i.d?'\n  ('+i.d+')':''}`).join('\n'),total:'$'+total(),nombre:$('#nom').value,entrega:$('#dir').value||'Retiro',aclaraciones:$('#nota').value};
let m=M.msg||'Hola El Mero! Quiero pedir:\n{pedido}\nTotal: {total}\nNombre: {nombre}\nEntrega: {entrega}\n{aclaraciones}';if(!m.includes('{pedido}'))m+='\n{pedido}\nTotal: {total}\nNombre: {nombre}\nEntrega: {entrega}\n{aclaraciones}';
const t=m.replace(/\{(\w+)\}/g,(x,k)=>v[k]??x);
location.href=`https://wa.me/${M.wa.replace(/\D/g,'')}?text=${encodeURIComponent(t)}`};
