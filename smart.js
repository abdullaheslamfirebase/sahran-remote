// يفهم الكلام المصري ويحوله لأوامر سهران. كله محلي، من غير نت
const ACT={shutdown:['⚡','إطفاء'],sleep:['😴','سكون'],restart:['🔄','إعادة تشغيل'],lock:['🔒','قفل الشاشة'],nothing:['✨','ولا حاجة'],hibernate:['🧊','إسبات'],logoff:['🚪','تسجيل خروج']};
function durText(m){m=Math.abs(m);const h=Math.floor(m/60),r=m%60,u=(n,a,b,c,d)=>n==1?a:n==2?b:n<=10?n+' '+c:n+' '+d,hs=u(h,'ساعة','ساعتين','ساعات','ساعة');if(!h)return r==30?'نص ساعة':r==15?'ربع ساعة':u(r,'دقيقة','دقيقتين','دقايق','دقيقة');return hs+(r==0?'':r==30?' ونص':r==15?' وربع':' و'+u(r,'دقيقة','دقيقتين','دقايق','دقيقة'))}
function clockText(d){return d.toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit'})}
function smart(text,st){
 let s=' '+text.toLowerCase().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[،,.!؟?](?!\d)/g,' ').replace(/\s+/g,' ')+' ';
 const N={واحده:1,واحد:1,اتنين:2,تلاته:3,تلات:3,ثلاثه:3,ثلاث:3,اربعه:4,اربع:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,تمانيه:8,تمنيه:8,تمن:8,تمان:8,تسعه:9,تسع:9,عشره:10,عشر:10,حداشر:11,اتناشر:12,عشرين:20,تلاتين:30,اربعين:40,خمسين:50,ستين:60,تسعين:90};
 s=s.replace(/ (و?)([ء-ي]+)(?= )/g,(a,w,x)=>N[w+x]!=null?' '+N[w+x]:N[x]!=null?' '+w+N[x]:a);
 let act=null;const hit=(r,v)=>{if(act==null&&r.test(s)){act=v;s=s.replace(r,' ')}};
 const pre='(?: (?:و?بعدها|و?بعد كده|و?بعدين|ثم))? ?(?:و ?)?';
 hit(new RegExp(pre+'(?:ولا حاجه|(?:من غير ما|ما|م)? ?(?:ت|ي)طفي?ه?وش|(?:ما ?)?(?:ت|ي)طفيش|من غير ما (?:ت|ي)طفي[ء-ي]*|من غير اطفاء) '),'nothing');
 hit(new RegExp(pre+'(?:ا?قفل|يقفل|تقفل) الشاشه '),'lock');hit(new RegExp(pre+'(?:ا?عاده تشغيل|ا?عيد تشغيل[ء-ي]*|اعمل ريستارت|ريستارت|restart) '),'restart');
 hit(new RegExp(pre+'(?:اسبات|hibernate) '),'hibernate');hit(new RegExp(pre+'(?:ي|ت)?(?:نام|نيم|نيمه|نيمو|سكون|سليب|sleep)(?: الجهاز| اللاب[ء-ي]*)? '),'sleep');
 hit(new RegExp(pre+'(?:(?:ا|ي|ت)?طفي[ء-ي]*|اطفاء|اقفل|يقفل|شت ?داون|shut ?down)(?: الجهاز| اللاب[ء-ي]*)? '),'shutdown');
 const now=/ (دلوقتي|دلوقت|حالا|فورا) /.test(s),on=st&&st.active,ops=[],say=[],A=a=>{if(a){ops.push({cmd:'action',action:a});return 'وبعدها '+ACT[a][1]}return ''};
 const out=(m,...o)=>{const t=A(act);return{ops:[...ops,...o],say:[m,t].filter(Boolean).join('، ')}};
 if(/ (الغي|الغيه|الغاء|كنسل|بطل|وقف السهر|كفايه) /.test(s))return{ops:[{cmd:'release'}],say:'هلغي السهر والجهاز يرجع لطبيعته'};
 if(now){const a=act||(st&&st.action)||'shutdown';return{ops:[...(act?[{cmd:'action',action:act}]:[]),...(on?[{cmd:'done'}]:[{cmd:'start',minutes:1}])],say:(on?'هنهي السهر دلوقتي، وبعد العد التنازلي: ':'بعد دقيقة وعد تنازلي: ')+ACT[a][1]}}
 // لحد ساعة معينة
 let m=s.match(/ (?:لحد|لغايه|ل ?حد|الي|علي)(?: الساعه)? (\d{1,2})(?::(\d{2}))?( الا (?:ربع|تلت))?((?: ?و ?(?:نص|ربع|تلت))?)(?: (ص|صباحا|الصبح|الفجر|فجرا|م|مساء|بالليل|بليل|العصر|الضهر|الظهر|المغرب|am|pm))? /);
 const named=s.match(/ (?:لحد|لغايه|ل)? ?(الفجر|الصبح|للصبح|للفجر|الضهر|للضهر) /);
 if(m&&!(/ (ساعه|ساعات|دقيقه|دقايق) /.test(s.slice(m.index+m[0].length-1))&&!/الساعه/.test(m[0]))||(!m&&named)){
  let h,mi=0,p='';if(m){h=+m[1];mi=+(m[2]||0);const f={نص:30,ربع:15,تلت:20};if(m[4])mi=f[m[4].replace(/[ و]/g,'')]||f[m[4].trim().slice(1).trim()]||0;if(m[3]){mi=60-(m[3].includes('ربع')?15:20);h--}p=m[5]||''}else{const w=named[1];h=/فجر/.test(w)?5:/صبح/.test(w)?7:12;p='x'}
  if(h>23||mi>59)return null;const n=new Date,mk=x=>{const d=new Date(n);d.setHours(x,mi,0,0);if(d<=n)d.setDate(d.getDate()+1);return d};let d;
  if(p=='x'||h>12)d=mk(h);else if(/^(ص|صبا|الصبح|الفجر|فجر|am)/.test(p))d=mk(h%12);else if(/^(الضهر|الظهر)/.test(p))d=mk(h==12||h==11?h:h%12+12);else if(p)d=mk(/بالليل|بليل/.test(p)&&(h<6||h==12)?h%12:h%12+12);else{const a=mk(h%12),b=mk(h%12+12);d=a<b?a:b}
  return out('هيسهر لحد '+clockText(d),{cmd:'until',at:String(d.getHours()).padStart(2,'0')+':'+String(mi).padStart(2,'0')})}
 if(/(كلود|claude|انت تخلص|ما تخلص انت)/.test(s))return out('هيسهر لحد ما Claude يخلص شغله',{cmd:'claude'});
 const pr=text.match(/لحد\s*ما\s+(?:برنامج\s+)?([A-Za-z][\w .+-]*?)\s+(يقفل|يتقفل|يخلص|ينتهي)/);
 if(pr){const w=/يخلص|ينتهي/.test(pr[2]);return out('هيسهر لحد ما '+pr[1]+(w?' يخلص شغله':' يقفل'),{cmd:w?'work':'process',process:pr[1]})}
 if(/(تحميل|التنزيل|تنزيل|داونلود|download|يحمل)/.test(s))return out('هيسهر لحد ما التحميل يخلص',{cmd:'network'});
 if(/(من غير وقت|لحد ما اوقف|علي طول|مفتوح|للابد)/.test(s))return out('هيسهر من غير وقت لحد ما توقفه',{cmd:'open'});
 // مدة
 let t=0,ok=false,q=s;const eat=(r,f)=>{q=q.replace(r,(...a)=>{t+=f(a);ok=true;return ' '})};
 eat(/ و? ?نص ساعه /,()=>30);eat(/ و? ?ربع ساعه /,()=>15);eat(/ و? ?تلت ساعه /,()=>20);
 eat(/ (?:ل|لمده )?و? ?(\d+(?:\.\d+)?) ?(?:ساعات|ساعه|س|h) /,a=>a[1]*60);eat(/ ل?و?ساعتين /,()=>120);eat(/ ل?و?ساعه /,()=>60);
 eat(/ و? ?(\d+) ?(?:دقايق|دقائق|دقيقه|د|min|m) /,a=>+a[1]);eat(/ و?دقيقتين /,()=>2);eat(/ و?دقيقه /,()=>1);
 if(ok){eat(/ و ?نص /,()=>30);eat(/ و ?ربع /,()=>15);eat(/ و ?تلت /,()=>20);eat(/ الا ربع /,()=>-15);eat(/ و ?(\d{1,2}) /,a=>+a[1])}else eat(/ (\d+) /,a=>+a[1]);
 t=Math.round(t);const less=/ (نقص|قلل|شيل) /.test(s),more=/ (زود|زوده|زودني|زياده|مد|مدد|كمان|ضيف) /.test(s);
 if(ok&&t>0&&t<=10080){if(less)return on?out('هنقّص '+durText(t),{cmd:'extend',minutes:-t}):null;if(more)return out('هزوّد '+durText(t),{cmd:'extend',minutes:t});const d=new Date(Date.now()+t*6e4);return out('هيسهر '+durText(t)+' (لحد '+clockText(d)+')',{cmd:'start',minutes:t})}
 if(act)return{ops:[{cmd:'action',action:act}],say:'لما السهر يخلص: '+ACT[act][1]};
 return null}
if(typeof module!='undefined')module.exports={smart,durText};
