const J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default{async fetch(r,env){
 const p=new URL(r.url).pathname,m=r.method;
 if(p==='/api/menu'&&m==='GET'){const d=await env.DATA.get('menu','json');return J(d||await(await env.ASSETS.fetch(new URL('/menu.json',r.url))).json())}
 if(p.startsWith('/img/u/')){const o=await env.DATA.getWithMetadata(p.slice(7),'arrayBuffer');return o.value?new Response(o.value,{headers:{'content-type':o.metadata.t,'cache-control':'public,max-age=31536000'}}):J({},404)}
 if(p.startsWith('/api/')){
  if(!env.ADMIN_PASS||r.headers.get('x-user')!=='admin'||r.headers.get('x-pass')!==env.ADMIN_PASS)return J({},401);
  if(p==='/api/login')return J({ok:1});
  if(p==='/api/menu'&&m==='PUT'){await env.DATA.put('menu',JSON.stringify(await r.json()));return J({ok:1})}
  if(p==='/api/img'&&m==='POST'){const t=r.headers.get('content-type'),b=await r.arrayBuffer();if(t!=='image/jpeg'||b.byteLength>5e6)return J({},400);const id=crypto.randomUUID();await env.DATA.put(id,b,{metadata:{t}});return J({url:'/img/u/'+id})}
 }
 return env.ASSETS.fetch(r);
}};
