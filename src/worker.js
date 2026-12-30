const J=(d,s=200,t)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...(t&&{'x-token':t})}});
const E=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',E.encode(s)));
const sign=async(k,v)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',E.encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']),E.encode(String(v))));
export default{async fetch(r,env){
 const p=new URL(r.url).pathname,m=r.method;
 if(p==='/api/menu'&&m==='GET'){const d=await env.DATA.get('menu','json');return J(d||await(await env.ASSETS.fetch(new URL('/menu.json',r.url))).json())}
 if(p.startsWith('/img/u/')){const o=await env.DATA.getWithMetadata(p.slice(7),'arrayBuffer');return o.value?new Response(o.value,{headers:{'content-type':o.metadata.t,'cache-control':'public,max-age=31536000'}}):J({},404)}
 if(p.startsWith('/api/')){
  const a=await env.DATA.get('auth','json'),key=a?a.h:env.ADMIN_PASS;
  if(!key)return J({},401);
  const ok=async(u,w)=>u==='admin'&&!!w&&(a?await sha(a.s+w)===a.h:w===env.ADMIN_PASS);
  const token=async()=>{const x=Date.now()+6e5;return x+'.'+await sign(key,x)};
  if(p==='/api/login')return await ok(r.headers.get('x-user'),r.headers.get('x-pass'))?J({},200,await token()):J({},401);
  const [x,f]=(r.headers.get('x-token')||'').split('.');
  if(!(+x>Date.now())||f!==await sign(key,x))return J({},401);
  if(p==='/api/session')return J({},200,await token());
  if(p==='/api/pass'&&m==='POST'){const b=await r.json();if(!await ok(b.u,b.old))return J({},403);if(String(b.nu).length<8)return J({},400);const salt=crypto.randomUUID(),h=await sha(salt+b.nu);await env.DATA.put('auth',JSON.stringify({s:salt,h}));const e=Date.now()+6e5;return J({},200,e+'.'+await sign(h,e))}
  if(p==='/api/menu'&&m==='PUT'){await env.DATA.put('menu',JSON.stringify(await r.json()));return J({ok:1})}
  if(p==='/api/img'&&m==='POST'){const t=r.headers.get('content-type'),b=await r.arrayBuffer();if(t!=='image/jpeg'||b.byteLength>5e6)return J({},400);const id=crypto.randomUUID();await env.DATA.put(id,b,{metadata:{t}});return J({url:'/img/u/'+id})}
 }
 return env.ASSETS.fetch(r);
}};
