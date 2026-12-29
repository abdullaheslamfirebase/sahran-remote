// كيبورد اللاب: كل زرار بيبعت المفتاح نفسه (scan code)، وويندوز بيحدد الحرف حسب اللغة الشغالة
function makeKeys(root,send,buzz){
const X=256,rows=[
 [['Esc',1],...[...Array(10)].map((_,i)=>['F'+(i+1),59+i]),['F11',87],['F12',88],['Home',71+X],['End',79+X],['Del',83+X]].map(k=>[...k,,,15/16]),
 [['`',41,'~','ذ'],['1',2,'!'],['2',3,'@'],['3',4,'#'],['4',5,'$'],['5',6,'%'],['6',7,'^'],['7',8,'&'],['8',9,'*'],['9',10,'('],['0',11,')'],['-',12,'_'],['=',13,'+'],['⌫',14,,,2]],
 [['Tab',15,,,1.5],['q',16,,'ض'],['w',17,,'ص'],['e',18,,'ث'],['r',19,,'ق'],['t',20,,'ف'],['y',21,,'غ'],['u',22,,'ع'],['i',23,,'ه'],['o',24,,'خ'],['p',25,,'ح'],['[',26,'{','ج'],[']',27,'}','د'],['\\',43,'|','\\',1.5]],
 [['Caps',58,,,1.75],['a',30,,'ش'],['s',31,,'س'],['d',32,,'ي'],['f',33,,'ب'],['g',34,,'ل'],['h',35,,'ا'],['j',36,,'ت'],['k',37,,'ن'],['l',38,,'م'],[';',39,':','ك'],["'",40,'"','ط'],['Enter',28,,,2.25]],
 [['Shift',42,,,2.25,'mod'],['z',44,,'ئ'],['x',45,,'ء'],['c',46,,'ؤ'],['v',47,,'ر'],['b',48,,'لا'],['n',49,,'ى'],['m',50,,'ة'],[',',51,'<','و'],['.',52,'>','ز'],['/',53,'?','ظ'],['Shift',54,,,2.75,'mod']],
 [['Ctrl',29,,,1.25,'mod'],['⊞',91+X,,,1.25,'mod'],['Alt',56,,,1.25,'mod'],['',57,,,4.75],['Alt',56+X,,,1.25,'mod'],['Ctrl',29+X,,,1.25,'mod'],['◀',75+X,,,1.33],['▲',72+X,,,1.33,'half'],['▼',80+X,,,0,'half'],['▶',77+X,,,1.34]]];
const mods=new Map,down=new Map,els=[];let lang='en',half=null;root.dir='ltr';
for(const r of rows){const d=document.createElement('div');d.className='kr';for(const[t,c,sh,ar,w=1,kind]of r){const b=document.createElement('div');b.className='k'+(t.length>1||!t?' fn':'')+(kind=='mod'?' mod':'');b.dataset.c=c;b.setAttribute('role','button');b.setAttribute('aria-label',t||'Space');b.innerHTML='<b></b><i></i>';
  els.push({b,t,sh,ar,c,mod:kind=='mod'});if(kind=='half'){if(!half){half=document.createElement('div');half.className='kh';half.style.flexGrow=w;d.append(half)}half.append(b)}else{b.style.flexGrow=w;d.append(b)}}root.append(d)}
const tip=document.createElement('div');tip.className='ktip';tip.hidden=true;root.append(tip);
const shift=()=>mods.has(42)||mods.has(54);
function label(e){const s=shift(),up=e.t.length==1&&/[a-z]/.test(e.t)?(s?e.t.toUpperCase():e.t):s&&e.sh?e.sh:e.t;return lang=='ar'&&e.ar?[e.ar,e.t]:[up,e.ar||(e.sh&&!s?e.sh:'')]}
function paint(){for(const e of els){const[a,z]=label(e);e.b.firstChild.textContent=a;e.b.lastChild.textContent=e.t.length==1?z:'';e.b.classList.toggle('on',mods.has(e.c))}}
const of=c=>els.find(e=>e.c==c);
function free(){for(const[c,m]of mods)if(m=='latch'){mods.delete(c);send({t:'ku',v:c})}paint()}
root.addEventListener('pointerdown',ev=>{const b=ev.target.closest('.k');if(!b)return;ev.preventDefault();b.setPointerCapture(ev.pointerId);const c=+b.dataset.c,e=of(c);buzz();b.classList.add('dn');
 if(e.mod){if(mods.get(c)=='latch'){mods.delete(c);send({t:'ku',v:c});down.set(ev.pointerId,{c,b,off:true});paint();return}mods.set(c,'hold');send({t:'kd',v:c});down.set(ev.pointerId,{c,b,mod:true,used:false});paint();return}
 for(const d of down.values())if(d.mod)d.used=true;send({t:'kd',v:c});const d={c,b};d.h=setTimeout(()=>{d.i=setInterval(()=>send({t:'kd',v:c}),45)},380);down.set(ev.pointerId,d);
 if(e.t.length==1){const r=b.getBoundingClientRect(),q=root.getBoundingClientRect();tip.textContent=label(e)[0];tip.style.left=Math.max(22,Math.min(q.width-22,r.left-q.left+r.width/2))+'px';tip.style.top=(r.top-q.top-6)+'px';tip.hidden=false}});
function up(ev){const d=down.get(ev.pointerId);if(!d)return;down.delete(ev.pointerId);d.b.classList.remove('dn');tip.hidden=true;if(d.off)return;
 if(d.mod){if(d.used||ev.type=='pointercancel'){mods.delete(d.c);send({t:'ku',v:d.c})}else mods.set(d.c,'latch');paint();return}
 clearTimeout(d.h);clearInterval(d.i);send({t:'ku',v:d.c});free()}
root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);root.addEventListener('contextmenu',e=>e.preventDefault());paint();
return{lang(l){if(l!=lang){lang=l;paint()}},reset(){for(const d of down.values()){clearTimeout(d.h);clearInterval(d.i);d.b.classList.remove('dn')}down.clear();mods.clear();tip.hidden=true;paint()}}}
