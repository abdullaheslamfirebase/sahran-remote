// يفهم الكلام المصري ويحوله لأوامر سهران. كله محلي، من غير نت
const ACT={shutdown:['⚡','إطفاء'],sleep:['😴','سكون'],restart:['🔄','إعادة تشغيل'],lock:['🔒','قفل الشاشة'],nothing:['✨','ولا حاجة'],hibernate:['🧊','إسبات'],logoff:['🚪','تسجيل خروج']};
function durText(m){m=Math.abs(m);if(m>=2880&&m%1440==0)return m==10080?'أسبوع':m==2880?'يومين':m/1440+' أيام';const h=Math.floor(m/60),r=m%60,u=(n,a,b,c,d)=>n==1?a:n==2?b:n<=10?n+' '+c:n+' '+d,hs=u(h,'ساعة','ساعتين','ساعات','ساعة');if(!h)return r==30?'نص ساعة':r==15?'ربع ساعة':u(r,'دقيقة','دقيقتين','دقايق','دقيقة');return hs+(r==0?'':r==30?' ونص':r==15?' وربع':' و'+u(r,'دقيقة','دقيقتين','دقايق','دقيقة'))}
function clockText(d){return d.toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit'})}
// كلمات إنجليزي وفرانكو، وبعدها أسماء البرامج المشهورة بالعربي
const WORDS=[['half an hour|half hour|nos sa3a|noss sa3a','نص ساعه'],['quarter hour|rob3 sa3a','ربع ساعه'],['hours?|hrs?|sa3a|sa3at|saa','ساعه'],['sa3ten|sa3teen','ساعتين'],['minutes?|mins?|da2ay2|d2ay2|de2i2a|d2i2a','دقيقه'],['days?|ayam|youm','يوم'],['until|till|la7ad|l7ad|le7ad','لحد'],['and then|then|wba3daha|w ba3daha|ba3daha|b3dha','بعدها'],['naym|nayem|nam','نام'],['turn off|power off|etfy|atfy|etfi|tfy','اطفي'],['cancel|stop|el8y|elghy|el3y','الغي'],['extend|add|zawed|zawwed|zwd','زود'],['now|delwa2ty|dlw2ty','دلوقتي'],['tomorrow|bokra|bukra','بكره'],['wala 7aga|nothing','ولا حاجه'],['for|lemodet','لمده'],['after|in|ba3d','بعد'],['w nos|w noss|and a half','و نص'],['w rob3','و ربع'],['open|launch|efta7|ifta7','افتح'],['el fagr|elfagr|dawn','الفجر'],['el sob7|elsob7','الصبح']];
const APPS={كروم:'chrome','vs code':'visual studio code',واتساب:'whatsapp','واتس اب':'whatsapp',وورد:'word',اكسل:'excel',بوربوينت:'powerpoint','باور بوينت':'powerpoint',تليجرام:'telegram',ديسكورد:'discord',ستيم:'steam',فوتوشوب:'photoshop',فايرفوكس:'firefox',ايدج:'edge',المفكره:'notepad','نوت باد':'notepad',الحاسبه:'calculator',الاله:'calculator',سبوتيفاي:'spotify',زووم:'zoom',زوم:'zoom',الاعدادات:'settings',كلود:'claude',يوتيوب:'youtube',بريمير:'premiere','اندرويد ستوديو':'android studio','في اس كود':'visual studio code',الملفات:'explorer'};
const VOCAB='ساعه ساعتين ساعات دقيقه دقايق اطفي اطفاء بعدها وبعدها تحميل التحميل يخلص الغي سكون ريستارت دلوقتي الفجر الصبح بالليل العصر المغرب افتح الشاشه الجهاز نقص زودني'.split(' ');
const norm=t=>t.toLowerCase().replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]==b[j]){i++;j++;continue}if(++e>1)return false;if(a[i]==b[j+1]&&a[i+1]==b[j]){i+=2;j+=2}else if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
// لو فيه غلطة كتابة في كلمة معروفة، بيصلّحها ويجرب تاني
function smart(text,st,apps){const a=smartly(text,st,apps),f=norm(text).split(/\s+/).map(w=>w.length<4||VOCAB.includes(w)?w:VOCAB.find(v=>v.length>3&&near(w,v))||w).join(' ');if(f==norm(text))return a;const b=smartly(f,st,apps);return b&&(!a||b.ops.length>a.ops.length)?b:a}
function findApp(q,apps){q=q.trim();if(q.length<2)return null;q=APPS[q]||APPS[q.replace(/^ال/,'')]||q;const n=apps.map(a=>[norm(a.name),a]),x=n.find(a=>a[0]==q)||n.find(a=>a[0].startsWith(q+' '))||(q.length>2&&(n.find(a=>(' '+a[0]+' ').includes(' '+q+' '))||n.find(a=>a[0].includes(q))));return x?x[1]:null}
function smartly(text,st,apps){
 let s=' '+text.toLowerCase().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[،,.!؟?](?!\d)/g,' ').replace(/\s+/g,' ')+' ';
 s=s.replace(/ (\d+)(am|pm|h|hrs?|hours?|m|mins?|minutes?) /g,' $1 $2 ');for(const[a,b]of WORDS)s=s.replace(new RegExp(' (?:'+a+')(?= )','g'),' '+b);
 // برنامج أو صوت: لوحده، أو مع باقي الجملة
 const pre0=[],say0=[];let o;if(apps&&(o=s.match(/ (?:افتحلي|افتح|شغلي|شغل) (.+)/))){const w=o[1].trim().split(' ');for(let n=Math.min(5,w.length);n>0;n--){const a=findApp(w.slice(0,n).join(' '),apps);if(a){pre0.push({cmd:'app',name:a.id});say0.push('هفتح '+a.name);s=s.slice(0,o.index)+' '+w.slice(n).join(' ').replace(/^و ?/,'')+' ';break}}}
 for(const[r,v,t]of[[/ (?:و ?)?(?:اكتم|كتم|ميوت|mute)(?: الصوت)? /,'mute','هكتم الصوت أو هرجّعه'],[/ (?:و ?)?(?:علي|ارفع|زود) الصوت /,'volup','هعلّي الصوت'],[/ (?:و ?)?(?:وطي|اخفض|قلل|نزل) الصوت /,'voldn','هوطّي الصوت'],[/ (?:و ?)?(?:الاغنيه|الفيديو|المقطع) اللي (?:بعده|بعدها|بعد كده) /,'next','هشغّل اللي بعده'],[/ (?:و ?)?(?:وقف|شغل|كمل) (?:الاغنيه|الفيديو|الموسيقي|الاغاني) /,'play','هوقّف الصوت أو هكمّله']])if(r.test(s)){s=s.replace(r,' ');pre0.push({cmd:'media',v});say0.push(t)}
 const done=x=>!pre0.length?x:x?{ops:[...pre0,...x.ops],say:[...say0,x.say].join('، ')}:{ops:pre0,say:say0.join('، ')};
 if(pre0.length&&!s.trim())return done(null);
 if(/ (فاضل|باقي|الباقي|فاضله|متبقي) /.test(s)&&!/\d|ساع|دقي/.test(s)||/ (الحاله|حالتك|status) /.test(s)){if(!st)return null;const a=(ACT[st.action]||['',''])[1];return{ops:[],say:!st.active?'مفيش سهر شغال':st.until?'فاضل '+durText(Math.max(1,Math.round((new Date(st.until)-Date.now())/6e4)))+' (لحد '+clockText(new Date(st.until))+')، وبعدها '+a:'سهران من غير وقت محدد، وبعدها '+a}}
 return done(parse(s,st))}
function parse(s,st){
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
 // لحد ساعة معينة، ومعاها يوم لو اتقال
 const DAY={الاحد:0,الاتنين:1,الاثنين:1,التلات:2,الثلاثاء:2,التلاتاء:2,الاربع:3,الاربعاء:3,الخميس:4,الجمعه:5,السبت:6},dm=s.match(/ (?:يوم )?(الاحد|الاتنين|الاثنين|التلات|التلاتاء|الثلاثاء|الاربع|الاربعاء|الخميس|الجمعه|السبت) /),tom=/ (بكره|بكرا) /.test(s);if(dm)s=s.replace(dm[0],' ');if(tom&&/ (?:لحد|لغايه|الساعه) .*\d|(?:الفجر|الصبح|الضهر)/.test(s))s=s.replace(/ (بكره|بكرا) /,' ');
 let m=s.match(/ (?:(?:لحد|لغايه|ل ?حد|الي|علي)(?: الساعه)?|الساعه|بكره|بكرا) (\d{1,2})(?::(\d{2}))?( الا (?:ربع|تلت))?((?: ?و ?(?:نص|ربع|تلت))?)(?: (ص|صباحا|الصبح|الفجر|فجرا|م|مساء|بالليل|بليل|العصر|الضهر|الظهر|المغرب|am|pm))? /);
 const named=s.match(/ (?:لحد|لغايه|ل)? ?(الفجر|الصبح|للصبح|للفجر|الضهر|للضهر) /);
 if(m&&!(/ (ساعه|ساعات|دقيقه|دقايق) /.test(s.slice(m.index+m[0].length-1))&&!/الساعه/.test(m[0]))||(!m&&named)){
  let h,mi=0,p='';if(m){h=+m[1];mi=+(m[2]||0);const f={نص:30,ربع:15,تلت:20};if(m[4])mi=f[m[4].replace(/[ و]/g,'')]||f[m[4].trim().slice(1).trim()]||0;if(m[3]){mi=60-(m[3].includes('ربع')?15:20);h--}p=m[5]||''}else{const w=named[1];h=/فجر/.test(w)?5:/صبح/.test(w)?7:12;p='x'}
  if(h>23||mi>59)return null;const n=new Date,mk=x=>{const d=new Date(n);d.setHours(x,mi,0,0);if(d<=n)d.setDate(d.getDate()+1);return d};let d;
  if(p=='x'||h>12)d=mk(h);else if(/^(ص|صبا|الصبح|الفجر|فجر|am)/.test(p))d=mk(h%12);else if(/^(الضهر|الظهر)/.test(p))d=mk(h==12||h==11?h:h%12+12);else if(p)d=mk(/بالليل|بليل/.test(p)&&(h<6||h==12)?h%12:h%12+12);else{const a=mk(h%12),b=mk(h%12+12);d=a<b?a:b}
  if(dm||tom){if(tom&&!dm&&d.getDate()==n.getDate())d.setDate(d.getDate()+1);if(dm){while(d.getDay()!=DAY[dm[1]])d.setDate(d.getDate()+1)}const q=Math.round((d-n)/6e4);if(q>10080)return null;return out('هيسهر لحد '+(dm?'يوم '+d.toLocaleDateString('ar-EG',{weekday:'long'}):'بكرة')+' '+clockText(d),{cmd:'start',minutes:q})}
  return out('هيسهر لحد '+clockText(d),{cmd:'until',at:String(d.getHours()).padStart(2,'0')+':'+String(mi).padStart(2,'0')})}
 if(/(كلود|claude|انت تخلص|ما تخلص انت)/.test(s))return out('هيسهر لحد ما Claude يخلص شغله',{cmd:'claude'});
 if(/(تحميل|التنزيل|تنزيل|داونلود|download|يحمل)/.test(s))return out('هيسهر لحد ما التحميل يخلص',{cmd:'network'});
 if(/(من غير وقت|لحد ما اوقف|علي طول|مفتوح|للابد)/.test(s))return out('هيسهر من غير وقت لحد ما توقفه',{cmd:'open'});
 // مدة
 let t=0,ok=false,q=s;const eat=(r,f)=>{q=q.replace(r,(...a)=>{t+=f(a);ok=true;return ' '})};
 eat(/ (?:لمده )?(\d+):(\d\d) ساعه /,a=>a[1]*60+ +a[2]);eat(/ (?:ل|لمده )?(\d+) ?(?:ايام|يوم) /,a=>a[1]*1440);eat(/ (?:لمده )?يومين /,()=>2880);eat(/ (?:لمده )?يوم /,()=>1440);eat(/ (?:لمده )?اسبوع /,()=>10080);
 eat(/ و? ?نص ساعه /,()=>30);eat(/ و? ?ربع ساعه /,()=>15);eat(/ و? ?تلت ساعه /,()=>20);
 eat(/ (?:ل|لمده )?و? ?(\d+(?:\.\d+)?) ?(?:ساعات|ساعه|س|h) /,a=>a[1]*60);eat(/ ل?و?ساعتين /,()=>120);eat(/ ل?و?ساعه /,()=>60);
 eat(/ و? ?(\d+) ?(?:دقايق|دقائق|دقيقه|د|min|m) /,a=>+a[1]);eat(/ و?دقيقتين /,()=>2);eat(/ و?دقيقه /,()=>1);
 if(ok){eat(/ و ?نص /,()=>30);eat(/ و ?ربع /,()=>15);eat(/ و ?تلت /,()=>20);eat(/ الا ربع /,()=>-15);eat(/ و ?(\d{1,2}) /,a=>+a[1])}else eat(/ (\d+) /,a=>+a[1]);
 t=Math.round(t);const less=/ (نقص|قلل|شيل) /.test(s),more=/ (زود|زوده|زودني|زياده|مد|مدد|كمان|ضيف) /.test(s);
 if(ok&&t>0&&t<=10080){if(less)return on?out('هنقّص '+durText(t),{cmd:'extend',minutes:-t}):null;if(more)return out('هزوّد '+durText(t),{cmd:'extend',minutes:t});const d=new Date(Date.now()+t*6e4);return out('هيسهر '+durText(t)+' (لحد '+(t>1440?d.toLocaleDateString('ar-EG',{weekday:'long'})+' ':'')+clockText(d)+')',{cmd:'start',minutes:t})}
 if(act)return{ops:[{cmd:'action',action:act}],say:'لما السهر يخلص: '+ACT[act][1]};
 return null}
if(typeof module!='undefined')module.exports={smart,durText,clockText};
