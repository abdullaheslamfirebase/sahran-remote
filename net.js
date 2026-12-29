// طبقة الاتصال المشتركة بين اللاب والموبايل.
// السيرفرات دي نقطة تعارف بس: بتعدي عليها رسالة صغيرة مشفرة AES-256 وقت الاتصال، والشاشة والأوامر بتمشي مباشرة بين الجهازين.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const TE=new TextEncoder,TD=new TextDecoder;
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sha=s=>crypto.subtle.digest('SHA-256',TE.encode(s));
const rnd=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
class Box{ // تشفير الرسايل بالمفتاح السري اللي في الـQR
 static async make(key){const b=new Box;b.key=key;b.topic='shr1/'+[...new Uint8Array(await sha('topic|'+key))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40);b.k=await crypto.subtle.importKey('raw',await sha('enc|'+key),'AES-GCM',false,['encrypt','decrypt']);return b}
 async seal(o,to){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:TE.encode(to)},this.k,TE.encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return r}
 async open(b,to){try{return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:TE.encode(to)},this.k,b.slice(12))))}catch(e){return null}}
}
class Meet{ // عميل MQTT صغير على أكتر من سيرفر، ولو واحد وقع التاني بيكفي
 constructor(onmsg){this.onmsg=onmsg;this.topics=new Set;this.ws=new Set;this.dead=false;BROKERS.forEach(u=>this.link(u,1000))}
 static str(s){const b=TE.encode(s);return[b.length>>8,b.length&255,...b]}
 static pkt(h,body){const l=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);const r=new Uint8Array(1+l.length+body.length);r[0]=h;r.set(l,1);r.set(body,1+l.length);return r}
 link(url,wait){if(this.dead)return;let w,buf=new Uint8Array(0),ping,alive=Date.now();try{w=new WebSocket(url,'mqtt')}catch(e){return}
  w.binaryType='arraybuffer';const give=setTimeout(()=>w.close(),12000);
  w.onopen=()=>w.send(Meet.pkt(0x10,[...Meet.str('MQTT'),4,2,0,45,...Meet.str('shr'+rnd(12))]));
  w.onmessage=e=>{alive=Date.now();const n=new Uint8Array(e.data),t=new Uint8Array(buf.length+n.length);t.set(buf);t.set(n,buf.length);buf=t;
   for(;;){let i=1,len=0,m=1,d;if(buf.length<2)return;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*m;m*=128}while(d&128&&i<5);if(buf.length<i+len)return;const h=buf[0],p=buf.slice(i,i+len);buf=buf.slice(i+len);
    if(h>>4==2){if(p[1]!==0){w.close();return}clearTimeout(give);wait=1000;this.ws.add(w);if(this.topics.size)this.sub(w,[...this.topics]);ping=setInterval(()=>{if(Date.now()-alive>50000)w.close();else w.send(new Uint8Array([0xC0,0]))},20000);this.onlink&&this.onlink()}
    else if(h>>4==3){const tl=p[0]<<8|p[1];this.onmsg(TD.decode(p.slice(2,2+tl)),p.slice(2+tl+(h&6?2:0)))}}};
  w.onclose=()=>{clearTimeout(give);clearInterval(ping);this.ws.delete(w);setTimeout(()=>this.link(url,Math.min(wait*2,30000)),wait)};w.onerror=()=>{}}
 sub(w,t){w.send(Meet.pkt(0x82,[0,1,...t.flatMap(x=>[...Meet.str(x),0])]))}
 listen(t){if(this.topics.has(t))return;this.topics.add(t);this.ws.forEach(w=>this.sub(w,[t]))}
 drop(t){if(this.topics.delete(t))this.ws.forEach(w=>w.send(Meet.pkt(0xA2,[0,1,...Meet.str(t)])))}
 say(t,b){const m=Meet.pkt(0x30,[...Meet.str(t),...b]);this.ws.forEach(w=>w.send(m));return this.ws.size}
 close(){this.dead=true;this.ws.forEach(w=>w.close())}
}
// يبعت عناوين الجهاز أول بأول بدل ما يستنى كلها: الاتصال بيبدأ أسرع
function trickle(pc,send){const all=[];let part=[],t=0;const go=()=>{t=0;const p=part;part=[];if(p.length)send(p)};pc.addEventListener('icecandidate',e=>{if(!e.candidate||!e.candidate.candidate)return;const c={c:e.candidate.candidate,m:e.candidate.sdpMid,l:e.candidate.sdpMLineIndex};all.push(c);part.push(c);if(!t)t=setTimeout(go,60)});return all}
class Ice{constructor(pc){this.pc=pc;this.q=[];this.got=new Set;this.ready=false}
 add(l){for(const x of l||[]){const k=x.c+x.m;if(this.got.has(k))continue;this.got.add(k);if(this.ready)this.put(x);else this.q.push(x)}}
 put(x){this.pc.addIceCandidate({candidate:x.c,sdpMid:x.m,sdpMLineIndex:x.l}).catch(()=>{})}
 open(){this.ready=true;this.q.forEach(x=>this.put(x));this.q=[]}}
// يستنى عناوين الجهاز تتجمع، وبحد أقصى
function gathered(pc,ms){return new Promise(r=>{if(pc.iceGatheringState=='complete')return r();const t=setTimeout(r,ms);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}})})}
