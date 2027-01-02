const $=i=>document.getElementById(i);let store={};try{store=localStorage}catch(e){}
const keep=(k,v)=>{try{store[k]=v}catch(e){}},zz=ms=>new Promise(r=>setTimeout(r,ms));
let key=store.shKey||'',run=0,page='home',D=null,scr=-1,screens=1,W=0,H=0,mouse=store.shMouse!='0',vib=store.shVib!='0',eco=store.shEco||'auto';
const msg=$('msg');function say(t,ms){msg.textContent=t||'';msg.hidden=!t;clearTimeout(say.h);if(ms)say.h=setTimeout(()=>msg.hidden=true,ms)}
const buzz=n=>vib&&navigator.vibrate&&navigator.vibrate(n||8);
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a)x=='class'?e.className=a[x]:x.startsWith('on')?e[x]=a[x]:e.setAttribute(x,a[x]);e.append(...k);return e};
const B=(t,f,c='')=>el('button',{type:'button',class:c,onclick:f},...[].concat(t));
let font=null;useFonts(b=>post('/font',b)).then(f=>font=f);
// ---------- الاتصال المباشر ----------
let dev=store.shDev;if(!dev){dev=rnd(18);keep('shDev',dev)}
let pc=null,rpc=null,meet=null,calls=new Map,ci=0,up=false,tries=0,lastIn=0,netT=0;
let relay=false,rn=0;
// معرّف الموبايل نفسه: ثابت من المتصفح أو من الأيقونة، فما يتحسبش موبايلين
const ident=(async()=>{let model='';try{model=(await navigator.userAgentData.getHighEntropyValues(['model'])).model||''}catch(e){}const name=model||phoneName(),d=[screen.width,screen.height].sort((a,b)=>a-b);try{navigator.storage.persist()}catch(e){}return{name,hw:b64(await sha([name,...d,navigator.hardwareConcurrency,navigator.platform].join('|'))).slice(0,22)}})();
const phoneName=()=>{const m=navigator.userAgent.match(/Android[^;]*;\s*([^;)]+)/),n=m?m[1].replace(/ Build.*/,'').trim():'';return n.length>1?n:/iPhone/.test(navigator.userAgent)?'iPhone':/iPad/.test(navigator.userAgent)?'iPad':'موبايل أندرويد'};
function api(p,b){return new Promise((ok,no)=>{if(!up)return no(Error('off'));const i=++ci,t=setTimeout(()=>{calls.delete(i);no(Error('timeout'))},12000);calls.set(i,m=>{clearTimeout(t);m.s==200?ok(JSON.parse(m.b)):no(Error(m.s))});rpc.send(JSON.stringify({i,p,b}))})}
const post=(p,b)=>api(p,JSON.stringify(b));
function drop(){up=false;sentView='';part=null;if(meet){meet.close();meet=null}if(pc){pc.onconnectionstatechange=null;pc.close();pc=null}rpc=null;relay=false;rn=0;calls.forEach(f=>f({s:0}));calls.clear();keys.reset()}
function forget(t){if(canBell)navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>s&&s.unsubscribe()).catch(()=>{});key='';try{delete store.shKey}catch(e){}boot();$('perr').textContent=t}
async function connect(me){while(me==run){if(document.hidden){await zz(300);continue}if(up&&Date.now()-lastIn<(relay?15000:7000)){await zz(400);continue}
 drop();if(tries>0||!D)say(tries?'بحاول أوصل للاب تاني...':'بتصل باللاب...');const why=await attempt(me);if(me!=run)return;if(!why){tries=0;say('');info();if(bellOn())bell().catch(()=>{});setTimeout(()=>font&&font(),1500);continue}
 drop();tries++;if(why!='x')say(why);await zz(Math.min(6000,800*tries))}}
const BLOCK='الشبكة دي منعت الاتصال المباشر باللاب. جرّب شبكة تانية.';
async function attempt(me){const box=await Box.make(key),id=rnd(12),{name,hw}=await ident;let nonce='',sent=false,ans=false,res;const done=new Promise(r=>res=r);if(me!=run)return'x';
 const p=pc=new RTCPeerConnection({iceServers:STUN,iceCandidatePoolSize:1}),ice=new Ice(p),c=p.createDataChannel('rpc'),im=p.createDataChannel('img');im.binaryType='arraybuffer';
 const out=async o=>{const b=await box.seal({...o,id},'l');if(pc==p&&meet)sent=meet.say(box.topic+'/l',b)>0||sent},all=trickle(p,l=>out({t:'ice',c:l}));
 const hear=d=>{lastIn=Date.now();const m=JSON.parse(d);if(m.i&&calls.has(m.i)){const f=calls.get(m.i);calls.delete(m.i);f(m)}else if(m.cur)addCursor(m)};
 const viaMeet=()=>{if(pc!=p||up||!nonce||!meet)return false;relay=true;const m=meet;rpc=new Pipe(async o=>m.say(box.topic+'/l',await box.seal({...o,id,k:nonce},'l'),m.via));up=true;lastIn=Date.now();sentView='';asked=null;sendView();res('');return true};
 c.onopen=()=>{if(pc!=p)return;if(relay){relay=false;sentView='';asked=null;const m=meet;meet=null;setTimeout(()=>m&&m.close(),1500)}rpc=c;up=true;lastIn=Date.now();sendView();res('')};c.onclose=()=>{if(pc==p&&!relay)up=false};
 c.onmessage=e=>hear(e.data);im.onmessage=e=>{lastIn=Date.now();onimg(e.data,p)};
 p.onconnectionstatechange=()=>{if(relay)return;if(p.connectionState=='failed'){up=false;if(!viaMeet())res(ans?BLOCK:'x')}else if(p.connectionState=='disconnected')setTimeout(()=>{if(pc==p&&!relay&&p.connectionState=='disconnected')up=false},2500)};
 await p.setLocalDescription(await p.createOffer());if(me!=run)return'x';
 const offer=()=>out({t:'offer',dev,name,hw,sdp:p.localDescription.sdp,c:all});
 meet=new Meet(async(t,b,w)=>{const m=await box.open(b,'p');if(!m||m.id!=id)return;if(m.t=='no'){forget('الربط ده مش صالح. اعمل QR جديد من اللاب.');res('x');return}if(m.t=='ice'){ice.add(m.c);return}if(m.t=='r'){if(!relay||pc!=p||!(m.n>rn))return;rn=m.n;meet.via=w;if(m.h){lastIn=Date.now();onimg(JSON.stringify(m.h),p);if(m.b)onimg(unb64(m.b).buffer,p)}else hear(m.d);return}if(m.t!='answer')return;ice.add(m.c);if(ans)return;ans=true;nonce=m.k||'';meet.via=w;setTimeout(viaMeet,6000);try{await p.setRemoteDescription({type:'answer',sdp:m.sdp});ice.open()}catch(e){res('حصلت مشكلة في الاتصال.')}});
 meet.listen(box.topic+'/p');meet.onlink=()=>setTimeout(()=>{if(!ans)offer()},60);const again=setInterval(()=>{if(!ans)offer()},2500);
 setTimeout(()=>{if(!ans)res(sent?'اللاب مش بيرد. ممكن يكون نايم أو مطفي أو مفيهوش نت، أو سهران مقفول. لو مسحت بيانات سهران، صوّر QR جديد.':'مش قادر أوصل للنت من الموبايل.')},12000);setTimeout(()=>res(BLOCK),26000);
 const r=await done;clearInterval(again);if(!r&&meet&&!relay){const m=meet;meet=null;setTimeout(()=>m.close(),1500)}return r}
setInterval(()=>{if(up&&rpc.readyState=='open')rpc.send('{"ping":1}')},2000);
const kick=()=>{clearTimeout(netT);netT=setTimeout(()=>{if(key&&!document.hidden){tries=0;up=false}},600)};addEventListener('online',kick);
const nc=navigator.connection;let nt=nc&&nc.type;if(nc)nc.addEventListener('change',()=>{if(nc.type!=nt){nt=nc.type;kick()}});
const saving=()=>relay||eco=='on'||(eco=='auto'&&!!nc&&(nc.type=='cellular'||nc.saveData));
// ---------- إشعار لما السهر يخلص: بيوصل حتى لو التطبيق مقفول ----------
const canBell='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,bellOn=()=>canBell&&store.shBell=='1'&&Notification.permission=='granted';
async function bell(hello){const k=(await post('/push',{})).key,m=(await navigator.serviceWorker.ready).pushManager;let s=await m.getSubscription();if(s&&b64(s.options.applicationServerKey)!=k){await s.unsubscribe();s=null}
 if(!s)s=await m.subscribe({userVisibleOnly:true,applicationServerKey:unb64(k)});if(!(await post('/push',{sub:s.toJSON(),hello:!!hello})).ok)throw Error('sub')}
async function ring(on){buzz();try{if(!on){keep('shBell','0');await post('/push',{sub:null})}else{if(await Notification.requestPermission()!='granted'){say('الإشعارات مقفولة لسهران من إعدادات الموبايل.',3500);return}if(!up){say('اللاب مش متصل. جرّب لما يتصل.',2500);return}say('بشغّل الإشعارات...');await bell(true);keep('shBell','1');say('تمام. هيوصلك إشعار تجربة دلوقتي.',3000)}}catch(e){if(on)say('الإشعارات ما اشتغلتش. اتأكد إن سهران على اللاب 5.3 أو أحدث.',4000)}finally{showBell();if(page=='more')more()}}
function showBell(){$('bell').hidden=!canBell||!up||!!store.shBell||Notification.permission=='denied'}
$('bell').onclick=()=>ring(true);
function boot(){run++;drop();tries=0;$('pair').hidden=!!key;$('app').hidden=!key;if(key){go(page);connect(run)}}
function take(s){const m=s.match(/(?:#|^)([\w-]{43})$/);if(!m)return false;key=m[1];keep('shKey',key);return true}
$('pair').onsubmit=e=>{e.preventDefault();$('perr').textContent='';if(take($('pin').value.trim()))boot();else $('perr').textContent='اللينك ده مش كامل. انسخه تاني من سهران على اللاب.'};
// ---------- الصورة: بتتبني من الحتت اللي اتغيرت ----------
const cv=$('cv'),g=cv.getContext('2d',{alpha:false}),stage=$('stage'),v={s:0,x:0,y:0};let fit=true,dpr=1,cw=1,ch=1,buf=null,rect=null,part=null,jobs=Promise.resolve(),cur=[-1,-1],curId='0',curs=new Map,moved=0,sentView='',asked=null,busyT=0,raf=0;
function size(){const b=stage.getBoundingClientRect();if(!b.width)return;dpr=Math.min(devicePixelRatio||1,3);cw=b.width;ch=b.height;cv.width=cw*dpr;cv.height=ch*dpr;clamp();draw()}
new ResizeObserver(size).observe(stage);
function clamp(){if(!W)return;const m=Math.min(cw/W,ch/H);if(fit||v.s<m)v.s=m;if(v.s>4)v.s=4;const c=(p,f,w)=>w>=f?(f-w)/2:Math.max(0,Math.min(f-w,p)),k=$('lap').hidden?0:$('lap').offsetHeight,h=(ch-k)/v.s;v.x=c(v.x,W,cw/v.s);if(fit&&k&&h<H)v.y=cur[1]>h*.8?Math.min(H-h,cur[1]-h*.55):0;else v.y=c(v.y,H,k&&h<H?h:ch/v.s)}
const fit0=()=>{clamp();draw()};
function draw(){if(!raf)raf=requestAnimationFrame(paint)}
function paint(){raf=0;g.setTransform(1,0,0,1,0,0);g.fillStyle='#060818';g.fillRect(0,0,cv.width,cv.height);if(!buf)return;const k=v.s*dpr;g.imageSmoothingQuality='high';g.setTransform(k,0,0,k,-v.x*k,-v.y*k);g.drawImage(buf,...rect);
 if(cur[0]<0)return;const c=curs.get(curId)||ARROW;const f=Math.max(v.s,20/c.h)*dpr,px=(cur[0]-v.x)*k,py=(cur[1]-v.y)*k;g.setTransform(1,0,0,1,0,0);g.drawImage(c.img,px-c.x*f,py-c.y*f,c.w*f,c.h*f)}
// سهم احتياطي لحد ما شكل الماوس يوصل من اللاب
const ARROW=(()=>{const c=document.createElement('canvas');c.width=40;c.height=60;const x=c.getContext('2d');x.scale(2.5,2.5);x.beginPath();[[1,1],[1,18],[5,14.4],[7.8,21],[10.8,19.7],[8,13.4],[13.4,13.4]].forEach(p=>x.lineTo(...p));x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=1.2;x.stroke();return{img:c,x:1,y:1,w:16,h:24}})();
async function addCursor(m){try{const b=Uint8Array.from(atob(m.png),c=>c.charCodeAt(0));curs.set(m.cur,{img:await createImageBitmap(new Blob([b],{type:'image/png'})),x:m.x,y:m.y,w:m.w,h:m.h});if(curs.size>80)curs.delete(curs.keys().next().value);draw()}catch(e){}}
// بيطلب حتة أوسع شوية من اللي باين، فالتحريك البسيط ما يستناش اللاب
function sendView(){if(!up)return;let o;if(document.hidden||page!='screen')o={stop:1};else{o={s:scr,eco:saving()?1:0};if(W){const x0=v.x,y0=v.y,vw=Math.min(W,cw/v.s),vh=Math.min(H,ch/v.s),o2=Math.min(vw*v.s*dpr,saving()?1440:2560)/vw,o1=!saving()&&o2>.6?1:Math.min(1,o2);
  const inside=asked&&asked.s==scr&&asked.e==o.eco&&x0>=asked.x-1&&y0>=asked.y-1&&x0+vw<=asked.x+asked.w+1&&y0+vh<=asked.y+asked.h+1&&o1/asked.r<1.15&&o1/asked.r>.72;
  if(!inside){if(performance.now()-busyT<140&&asked)return;const mx=vw*.14,my=vh*.14,x=Math.max(0,Math.floor(x0-mx)),y=Math.max(0,Math.floor(y0-my)),w=Math.min(W-x,Math.ceil(vw+2*mx)),h=Math.min(H-y,Math.ceil(vh+2*my));asked={s:scr,e:o.eco,x,y,w,h,r:Math.min(1,o1)}}
  Object.assign(o,{x:asked.x,y:asked.y,w:asked.w,h:asked.h,o:Math.round(Math.min(asked.w*asked.r,2560))})}else o.o=1280}
 const j=JSON.stringify({view:o});if(j!=sentView){sentView=j;rpc.send(j)}}
setInterval(sendView,80);
const LOCK='الشاشة مقفولة أو ويندوز طالب إذن مسؤول، ومش بتظهر من الموبايل.';
function onimg(d,p){if(typeof d=='string'){const m=JSON.parse(d);if(m.s==503)return say(LOCK);if(!m.Screen)return;if(msg.textContent==LOCK)say('');const S=m.Screen.split(',').map(Number);screens=S[2];if(S[0]!=W||S[1]!=H){W=S[0];H=S[1];fit=true;asked=null;clamp()}
  const c=m.Cursor.split(',');if(performance.now()-moved>(relay?1800:450))cur=[+c[0],+c[1]];curId=c[2];keys.lang(m.Lang);if(m.s==200)part={n:m.n,got:0,b:[],r:m.Rect.split(',').map(Number),z:m.Size.split(',').map(Number),t:m.Tiles.split(';').filter(Boolean).map(t=>t.split(',').map(Number))};draw();return}
 const f=part;if(!f)return;f.b.push(d);f.got+=d.byteLength;if(f.got<f.n)return;part=null;bytes+=f.n;const all=new Blob(f.b);
 jobs=jobs.then(async()=>{try{let o=0;const im=await Promise.all(f.t.map(t=>{const b=all.slice(o,o+=t[4]);return createImageBitmap(b)}));if(f.z[2]||!buf||buf.width!=f.z[0]||buf.height!=f.z[1]){if(!f.z[2])return;const n=document.createElement('canvas');n.width=f.z[0];n.height=f.z[1];n.getContext('2d',{alpha:false}).drawImage(im[0],0,0);buf=n;rect=f.r}else{const c=buf.getContext('2d',{alpha:false});im.forEach((i,k)=>c.drawImage(i,f.t[k][0],f.t[k][1]))}im.forEach(i=>i.close());draw()}catch(e){}finally{if(up&&pc==p)rpc.send('{"ack":1}')}})}
let bytes=0;
// ---------- الأوامر: بتتبعت على طول من غير ما تستنى رد اللي قبلها ----------
let q=[],qf=0;
function flush(){qf=0;if(!q.length)return;const b=q;q=[];post('/input',b).then(r=>{if(!r.ok&&!flush.w){flush.w=1;setTimeout(()=>flush.w=0,4000);say('ويندوز رفض الأمر. غالبًا البرنامج ده شغال كمسؤول.',3000)}}).catch(()=>{if(up)say('الأمر ما وصلش للاب.',2000)})}
function put(o){if('x'in o){o.x=Math.round(Math.max(0,Math.min(W-1,o.x)));o.y=Math.round(Math.max(0,Math.min(H-1,o.y)));o.s=scr;cur=[o.x,o.y];moved=performance.now();draw()}const l=q[q.length-1];if(l&&o.t=='move'&&l.t=='move')q[q.length-1]=o;else if(l&&(o.t=='wheel'||o.t=='hwheel')&&l.t==o.t)l.d+=o.d;else q.push(o);
 if(o.t=='move'||o.t=='wheel'||o.t=='hwheel'){if(!qf)qf=requestAnimationFrame(flush)}else{cancelAnimationFrame(qf);flush()}}
const K=k=>()=>{buzz();put({t:'key',v:k})};
const keys=makeKeys($('kb'),put,buzz);
let glide=0;function fling(vy,vx,at){cancelAnimationFrame(glide);let last=performance.now();const step=t=>{const dt=Math.min(40,t-last);last=t;const f=Math.exp(-dt/300);vy*=f;vx*=f;const a=Math.round(vy*dt),b=Math.round(vx*dt);if(a)put({t:'wheel',d:a,...at});if(b)put({t:'hwheel',d:b,...at});if(Math.hypot(vy,vx)>.12)glide=requestAnimationFrame(step)};glide=requestAnimationFrame(step)}
const L=p=>({x:v.x+p.x/v.s,y:v.y+p.y/v.s}),here=()=>({x:cur[0],y:cur[1]});
// يخلي الماوس دايمًا باين وهو بيتحرك
function follow(){if(fit){if(!$('lap').hidden)clamp();return}const cx=(cur[0]-v.x)*v.s,cy=(cur[1]-v.y)*v.s,m=46;if(cx<m)v.x-=(m-cx)/v.s;if(cx>cw-m)v.x+=(cx-cw+m)/v.s;if(cy<m)v.y-=(m-cy)/v.s;if(cy>ch-m)v.y+=(cy-ch+m)/v.s;clamp()}
// زي التاتش باد: السحب البطيء دقيق والسريع بيعدّي الشاشة، والسرعة بتتحسب على التكبير
let fine=[0,0];function nudge(dx,dy,dt){if(cur[0]<0)cur=[W/2,H/2];const sp=Math.hypot(dx,dy)/Math.max(6,dt),k=(.65+Math.min(1.9,sp*1.25))/v.s;if(Math.abs(fine[0]-cur[0])>1||Math.abs(fine[1]-cur[1])>1)fine=[...cur];fine=[Math.max(0,Math.min(W-1,fine[0]+dx*k)),Math.max(0,Math.min(H-1,fine[1]+dy*k))];put({t:'move',x:fine[0],y:fine[1]});follow()}
function touch(node,pad){const pt=new Map;let g0,t0,hold=0,drag=false,mv=false,most=0,last,lt,vy=0,vx=0,pinch=null,tapT=0,sw=null,two='';const P=e=>{const b=node.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}},mid=()=>{const a=[...pt.values()];return{x:a.reduce((s,p)=>s+p.x,0)/a.length,y:a.reduce((s,p)=>s+p.y,0)/a.length}},mm=()=>pad||mouse;
 node.addEventListener('pointerdown',e=>{if(!W)return;e.preventDefault();cancelAnimationFrame(glide);if(document.activeElement)document.activeElement.blur();node.setPointerCapture(e.pointerId);pt.set(e.pointerId,P(e));last=mid();lt=performance.now();vy=vx=0;
  if(pt.size==1){g0=last;t0=lt;mv=false;most=1;drag=false;clearTimeout(hold);if(mm()&&lt-tapT<260)drag='ready';else hold=setTimeout(()=>{if(!mv&&pt.size==1){drag='ready';buzz(22)}},420)}else{most=Math.max(most,pt.size);clearTimeout(hold);if(drag===true)put({t:'up'});drag=false;pinch=null;sw=last;two=''}});
 node.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;pt.set(e.pointerId,P(e));const m=mid(),n=performance.now(),dx=m.x-last.x,dy=m.y-last.y,dt=n-lt;
  if(!mv&&Math.hypot(m.x-g0.x,m.y-g0.y)<(pt.size>1||mm()?5:7)&&!(pt.size==2&&!pad))return;if(!mv&&pt.size==1&&mm()){last=m;lt=n;g0=m;mv=true;clearTimeout(hold);if(drag=='ready'){drag=true;put({t:'down',...here()})}return}
  if(pt.size==3){mv=true;if(sw&&Math.hypot(m.x-sw.x,m.y-sw.y)>34){const h=Math.abs(m.x-sw.x)>Math.abs(m.y-sw.y);K(h?'alt+tab':m.y<sw.y?'win+tab':'win+d')();sw=null}last=m;return}
  // وضع الماوس: صباعين مع بعض سكرول، ولو بعدوا أو قربوا تكبير
  if(pt.size==2&&mm()&&two!='z'){const[a,b]=[...pt.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(!pinch){pinch={m,d:d||1,o:m,od:d};last=m;return}if(!two){if(Math.abs(d-pinch.od)>22)two='z';else if(Math.hypot(m.x-pinch.o.x,m.y-pinch.o.y)>9)two='s';else return;last=m;lt=n;pinch={...pinch,m,d:d||1};mv=true;return}}
  if(pt.size==2&&!pad&&two!='s'){const[a,b]=[...pt.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch){if(Math.hypot(m.x-pinch.o.x,m.y-pinch.o.y)>6||Math.abs(d-pinch.od)>8)mv=true;if(mv){const l=L(pinch.m);fit=false;v.s*=d/pinch.d;const mn=Math.min(cw/W,ch/H);if(v.s<=mn*1.02)fit=true;v.s=Math.max(mn,Math.min(4,v.s));v.x=l.x-m.x/v.s;v.y=l.y-m.y/v.s;busyT=n;clamp();draw()}pinch={...pinch,m,d:d||1}}else pinch={m,d:d||1,o:m,od:d};last=m;return}
  if(dt<4)return;last=m;lt=n;
  if(pt.size==2){mv=true;const a=Math.round(dy*4.2),b=Math.round(-dx*4.2);vy=vy*.6+a/dt*.4;vx=vx*.6+b/dt*.4;if(Math.abs(a)>=Math.abs(b)){if(a)put({t:'wheel',d:a,...here()})}else if(b)put({t:'hwheel',d:b,...here()});return}
  if(most>1)return;if(!mv){mv=true;clearTimeout(hold);if(drag=='ready'){drag=true;put({t:'down',...(mm()?here():L(g0))})}}
  if(mm())nudge(dx,dy,dt);else if(drag)put({t:'move',...L(m)});else{const d=Math.round(dy*4.2);vy=vy*.6+d/dt*.4;if(d)put({t:'wheel',d,...L(g0)})}});
 const end=e=>{if(!pt.delete(e.pointerId))return;clearTimeout(hold);if(pt.size){pinch=null;last=mid();return}const n=performance.now(),ok=e.type=='pointerup',at=mm()?here():L(g0),inside=at.x>=0&&at.y>=0&&at.x<W&&at.y<H;
  if(drag===true)put({t:'up'});else if(ok&&!mv&&inside&&most==1){const r=drag=='ready'&&n-t0>400;put({t:r?'right':'click',...at});buzz();if(!r)tapT=n}else if(ok&&!mv&&most==2&&n-t0<450){put({t:'right',...here()});buzz()}else if(ok&&mv&&n-lt<60&&Math.hypot(vy,vx)>.5&&(most==2&&(pad||two=='s')||most==1&&!mm()))fling(vy,most==2?vx:0,at);drag=false;pinch=null};
 node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);node.addEventListener('contextmenu',e=>e.preventDefault())}
touch(stage,false);$('lap').addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
// ---------- شاشة اللاب: الأزرار ----------
function dock(){const lap=!$('lap').hidden,ty=!$('type').hidden;$('dock').replaceChildren(B('🏠 رجوع',()=>go('home')),B('⌨️ كيبورد',()=>{$('lap').hidden=lap;keep('shLap2',lap?'0':'1');fit0();if(lap)put({t:'off'}),keys.reset();dock()},lap?'on':''),B('🖱️ ماوس',()=>{mouse=!mouse;keep('shMouse',mouse?'1':'0');dock();say(mouse?'اسحب صباعك والماوس يتحرك.':'المس المكان نفسه على الشاشة.',1800)},mouse?'on':''),B('🌐 '+'ع/En',K('win+space')),B('✍️ اكتب',()=>{$('type').hidden=ty;dock();if(!ty)$('txt').focus()},ty?'on':''),B('⊞ ابدأ',K('win')),B('🗂️ النوافذ',K('win+tab')),B('🖥️ الديسكتوب',K('win+d')),B('⬅️ السابق',K('alt+left')),B('نسخ',K('ctrl+c')),B('لصق',K('ctrl+v')),B('تراجع',K('ctrl+z')),B('🔍 كاملة',()=>{fit=true;clamp();draw()}),B('✖️ اقفل البرنامج',()=>confirm('تقفل البرنامج المفتوح قدامك؟')&&K('alt+f4')()))}
$('lap').hidden=store.shLap2!='1';dock();
function sendText(){const t=$('txt').value;if(t){put({t:'text',v:t});$('txt').value=''}}$('send').onclick=sendText;$('txt').onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){e.preventDefault();sendText()}};
// ---------- السهر ----------
const paintSky=makeSky($('sk'));
async function cmd(...ops){buzz();try{for(const o of ops)D.sahran=(await post('/sahran',o)).s||D.sahran;await info();return true}catch(e){say(up?'الأمر ده مش نافع دلوقتي.':'اللاب مش متصل.',2200)}}
const hms=m=>{const s=Math.ceil(m/1000),h=Math.floor(s/3600),p=x=>String(x).padStart(2,'0');return(h?h+':'+p(Math.floor(s/60)%60):Math.floor(s/60))+':'+p(s%60)};
function headline(){const s=D&&D.sahran;if(!s){$('big').textContent='سهران';$('big').className='w';$('sub').textContent='بستنى اللاب';paintSky({active:false});return}
 const a=(ACT[s.action]||['',s.action])[1],then=s.action=='nothing'?'وبعدها يرجع لطبيعته':'وبعدها '+a;let b,t,w=1;
 if(!s.active){b='على طبيعته';t='قوله يسهر قد إيه'}else if(s.ending){if(s.holding){b=s.hold_why=='busy'?'مستني الشغل يخلص':'اللاب مستخدم';t=then}else{b=hms(Math.max(0,new Date(s.ending_at)-Date.now()));t=a+' بعد العد ده';w=0}}
 else if(s.mode=='open'){b='سهران للآخر';t='لحد ما توقفه'}else if(s.mode=='network'){b='مستني التحميل';t=[s.watch,then].filter(Boolean).join('. ')}else if(s.mode=='claude'){b='مستني Claude';t=[s.watch,then].filter(Boolean).join('. ')}else if(s.process){b='مستني '+s.process;t=[s.watch,then].filter(Boolean).join('. ')}
 else{b=hms(Math.max(0,new Date(s.until)-Date.now()));t='لحد '+clockText(new Date(s.until))+'، '+then;w=0}
 $('big').className=w?'w':'';if($('big').textContent!=b)$('big').textContent=b;if($('sub').textContent!=t)$('sub').textContent=t;paintSky(s)}
let sig='',list=[];try{list=JSON.parse(store.shApps||'[]')}catch(e){}
function show(){const s=D.sahran;headline();showBell();$('actn').hidden=!s.action_unset;const k=JSON.stringify([s.active,s.ending,s.action,!!s.until,up]);if(k!=sig){sig=k;
  $('s0').replaceChildren(...(s.active?[el('div',{class:'h'},'السهر ده'),el('div',{class:'row'},...(s.until||s.ending?[B('زوّد ساعة',()=>cmd({cmd:'extend',minutes:60}),'go'),B('زوّد ربع',()=>cmd({cmd:'extend',minutes:15}))]:[]),...(s.until&&!s.ending?[B('نقّص ربع',()=>cmd({cmd:'extend',minutes:-15}))]:[]),B(s.ending?'نفّذ حالًا':'أنهِ الآن',()=>confirm('هيحصل: '+(ACT[s.action]||[,s.action])[1]+'. وبعدها مش هتوصل للاب من الموبايل. تكمّل؟')&&cmd({cmd:s.ending?'now':'done'}),'no'),B('إلغاء السهر',()=>confirm('اللاب ممكن ينام بعد الإلغاء وما تقدرش توصله. تلغي؟')&&cmd({cmd:'release'}),'no'))]:[]));
  $('h1').textContent=s.active?'سهر جديد':'سهّره';$('s1').replaceChildren(...[30,60,120,240,480,720].map(m=>B(durText(m),()=>cmd({cmd:'start',minutes:m}))),B('♾️ من غير وقت',()=>cmd({cmd:'open'})),B('🤖 لحد ما Claude يخلص',()=>cmd({cmd:'claude'})),B('⬇️ لحد ما التحميل يخلص',()=>cmd({cmd:'network'})));
  $('acts').replaceChildren(...[...new Set(['shutdown','sleep','restart','nothing',s.action])].map(a=>B([el('i',{},ACT[a][0]),ACT[a][1]],()=>cmd({cmd:'action',action:a}),s.action==a?'on':'')))}
 const st=[...(D.battery>=0&&D.battery<=100?[['🔋','البطارية',D.battery+'%'+(D.charging?' على الشاحن':'')]]:[]),...('cpu'in s?[['🧠','المعالج',s.cpu+'%'+(s.cpu_top?' ('+s.cpu_top.split('، ')[0]+')':'')]]:[]),['📶','الاتصال',up?(relay?'عن طريق وسيط، أبطأ':saving()?'مباشر، بتوفير':'مباشر'):'مقطوع']];$('st').replaceChildren(...st.map(x=>el('span',{},x[0]+' '+x[1]+' ',el('b',{},x[2]))));}
// كل برامج اللاب، والأكتر استخدامًا الأول
function drawApps(){const t=norm($('aq').value.trim()),c=['#5b4bb0','#c2604f','#2f7f8f','#8a5a9e','#b07a2c','#3f6fb5'],l=list.filter(a=>!t||norm(a.name).includes(t)||(APPS[t]&&norm(a.name).includes(APPS[t])));$('ap').replaceChildren(...l.map(a=>{const x=a.name;let h=0;for(const z of x)h=h*31+z.charCodeAt(0)>>>0;return B([el('i',{style:'background:'+c[h%6]},[...x][0].toUpperCase()),el('span',{},x)],async()=>{buzz();try{await post('/open',{id:a.id,name:x});say('بفتح '+x,1600);go('screen')}catch(e){say('ما اتفتحش: '+x,2500)}})}))}
async function apps(){drawApps();if(!up)return;try{list=await api('/apps');keep('shApps',JSON.stringify(list))}catch(e){if(D&&D.apps)list=D.apps.map(n=>({id:n,name:n}))}drawApps()}
$('aq').oninput=drawApps;
async function info(){if(!key||document.hidden||!up)return;try{D=await api('/info');keep('shLast',JSON.stringify(D));show()}catch(e){}}
$('q').oninput=()=>{const t=$('q').value.trim(),r=t&&smart(t,D&&D.sahran,list);$('hint').className=r?'':'bad';$('hint').textContent=!t?'':r?r.say:'مش فاهم دي.'};
$('ask').onsubmit=async e=>{e.preventDefault();const r=smart($('q').value.trim(),D&&D.sahran,list);if(!r)return;$('q').value='';$('hint').textContent='';$('q').blur();if(!r.ops.length||await cmd(...r.ops))say(r.say,2400)};
$('md').replaceChildren(...[['⏮','prev'],['⏯','play'],['⏭','next'],['🔉','voldn'],['🔊','volup'],['🔇','mute']].map(([t,k])=>B(t,K(k))));
// ---------- المزيد ----------
function more(){const E={auto:'تلقائي',on:'دايمًا',off:'مقفول'},li=(t,d,b)=>el('div',{class:'li'},el('span',{},t,el('small',{},d)),b);$('ml').replaceChildren(
 li('توفير النت','تلقائي: يوفر على الداتا بس',B(E[eco],()=>{eco=eco=='auto'?'on':eco=='on'?'off':'auto';keep('shEco',eco);asked=null;more()},eco!='off'?'on':'')),
 li('إشعار لما السهر يخلص',!canBell?(/iPhone|iPad/.test(navigator.userAgent)?'ضيف سهران للشاشة الرئيسية وافتحه من هناك الأول':'المتصفح ده مش بيدعم الإشعارات'):Notification.permission=='denied'?'مقفول من إعدادات الموبايل':'بيوصل حتى لو التطبيق مقفول',canBell?B(bellOn()?'شغال':'مقفول',()=>ring(!bellOn()),bellOn()?'on':''):''),
 li('اهتزاز مع اللمس','',B(vib?'شغال':'مقفول',()=>{vib=!vib;keep('shVib',vib?'1':'0');buzz();more()},vib?'on':'')),
 ...(screens>1?[li('الشاشة التانية','اللاب عليه '+screens+' شاشات',B('بدّل',()=>{scr=(Math.max(scr,0)+1)%screens;W=0;asked=null;go('screen')}))]:[]),
 li('النص المنسوخ على اللاب','يتنسخ هنا على الموبايل',B('هاته',async()=>{try{const t=(await api('/clip')).text;if(!t)return say('مفيش نص منسوخ على اللاب.',2200);try{await navigator.clipboard.writeText(t);say('اتنسخ على الموبايل.',2000)}catch(e){go('screen');$('type').hidden=false;$('txt').value=t;dock()}}catch(e){say('اللاب مش بيرد.',2200)}})),
 li('استهلاك الصورة','من ساعة ما فتحت التطبيق',el('b',{},(bytes/1048576).toFixed(1)+' ميجا')),
 li('الموبايل ده','هتحتاج تصور QR جديد علشان ترجع',B('افصله',()=>confirm('تفصل الموبايل ده؟')&&forget(''),'no')))}
// شاشة اللاب بالعرض بس
let full=false;async function wide(on){const o=screen.orientation;if(on){try{if(!document.fullscreenElement){await document.documentElement.requestFullscreen();full=true}}catch(e){}try{await o.lock('landscape')}catch(e){}}else{try{o.unlock()}catch(e){}if(full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});full=false}}
$('turn').onclick=()=>wide(true);
function go(p){if(p!=page||p=='screen')wide(p=='screen');$('app').classList.toggle('wide',p=='screen');if(page=='screen'&&p!='screen'&&up)put({t:'off'}),keys.reset();page=p;for(const x of['home','screen','apps','more'])$(x).hidden=x!=p;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.p==p));if(p=='more')more();if(p=='apps')apps();if(p=='screen')size();sendView();info();headline()}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{buzz();go(b.dataset.p)});
setInterval(()=>{if(page!='screen')info()},4000);setInterval(()=>{if(page=='home'&&!document.hidden)headline()},1000);
const awake=async()=>{try{if(!document.hidden&&key)await navigator.wakeLock.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{sendView();if(!document.hidden){awake();if(up&&Date.now()-lastIn>4000)up=false;info()}});
try{if(store.shLast){D=JSON.parse(store.shLast);show()}}catch(e){D=null}
if(take(location.hash))history.replaceState(0,'',location.pathname);addEventListener('hashchange',()=>{if(take(location.hash)){history.replaceState(0,'',location.pathname);boot()}});
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});awake();boot();
