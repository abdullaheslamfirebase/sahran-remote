// خط ثمانية: بييجي من اللاب بتاعك وبيتحفظ على الجهاز ده بس. لو مش موجود، الخط الأصلي بيفضل
async function useFonts(ask){let c=null;try{c=await caches.open('sahran-font')}catch(e){}
 const put=async(l,get)=>{let n=0;for(const f of l){const b=await get(f);if(!b)continue;const x=new FontFace(f.display?'ThmD':'Thm',b,{weight:f.weight==700?'600 900':String(f.weight)});await x.load();document.fonts.add(x);n++}return n};
 const local=async f=>{const r=c&&await c.match('/f/'+f.id);return r?r.arrayBuffer():null};let have='';
 try{have=localStorage.shFont||'';if(have)await put(JSON.parse(have),local)}catch(e){}
 return async()=>{try{const l=await ask({});if(!l.length||JSON.stringify(l)==have)return;
  await put(l,async f=>{let b=await local(f);if(b)return b;const p=new Uint8Array(f.size);let o=0;while(o<f.size){const r=await ask({id:f.id,o}),s=atob(r.b);if(!s.length)throw 0;for(let i=0;i<s.length;i++)p[o+i]=s.charCodeAt(i);o+=s.length}if(c)await c.put('/f/'+f.id,new Response(p));return p.buffer});
  have=JSON.stringify(l);try{localStorage.shFont=have}catch(e){}}catch(e){}}}
