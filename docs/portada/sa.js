/* Savia de Alma · portada nueva. Diseño en data.js/sa.css; precios, carrito y pago
   son los de la web (products.js + panel, cart.js, checkout.js). */
(async()=>{
try{if('scrollRestoration' in history)history.scrollRestoration='manual';if(!location.hash){scrollTo(0,0);document.documentElement.classList.add('intro-lock');addEventListener('load',()=>{if(document.documentElement.classList.contains('intro-lock'))scrollTo(0,0)});setTimeout(()=>document.documentElement.classList.remove('intro-lock'),12000)}}catch(e){}
/* Precios en vivo del panel (ofertas/tachados) antes de pintar; si tarda, seguimos con los locales. */
if(typeof cargarConfigRemota==='function')await Promise.race([cargarConfigRemota(),new Promise(r=>setTimeout(r,2500))]);
const WEB=(window.SAVIA_DATA&&SAVIA_DATA.products)||[];
WEB.forEach(w=>{if(w.image&&!/^(\/|https?:)/.test(w.image))w.image='/'+w.image});
SA.p=SA.p.filter(p=>WEB.some(w=>w.handle===p.h));
SA.p=SA.p.filter(p=>{const w=WEB.find(x=>x.handle===p.h);return !(w&&w.tapado&&Date.now()<Date.parse(w.destape||0))});SA.p.forEach(p=>{const w=WEB.find(x=>x.handle===p.h);if(!p.img||!p.img.length){const im=(w.images&&w.images.length?w.images:[w.image]).filter(Boolean).map(x=>/^(\/|https?:)/.test(x)?x:'/'+x);p.img=im}p.pr=precioDe(w);const a=precioAntesDe(w);p.antes=a&&a>p.pr?a:null;p.prox=!!w.proximamente;p.lanz=!!w.lanzamiento;p.gama=w.gama||'';p.ok=!p.prox&&(window.Carrito?Carrito.vendible(p.h):true)});
if(window.Carrito)Carrito.render();
const P=SA.p, BY=Object.fromEntries(P.map(p=>[p.h,p])), $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const eur=n=>n.toFixed(2).replace('.',',')+' €', pp=p=>`<span class="price-wrap">${p.antes?`<s class="antes">${eur(p.antes)}</s>`:''}<span class="price">${eur(p.pr)}</span></span>`, dto=p=>p.antes?Math.max(1,Math.round((1-p.pr/p.antes)*100)):0, esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS={g(k,d){try{return JSON.parse(localStorage.getItem('sdan_'+k))??d}catch(e){return d}},s(k,v){try{localStorage.setItem('sdan_'+k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2400)};
const avg=p=>p.rv.length?p.rv.reduce((a,r)=>a+r.r,0)/p.rv.length:0;
const allRv=P.flatMap(p=>p.rv.map(r=>({...r,h:p.h,t2:p.t})));
const gAvg=allRv.reduce((a,r)=>a+r.r,0)/allRv.length;
const fmtAvg=gAvg.toFixed(2).replace('.',',');
$('#proofRating').textContent=`${fmtAvg} en ${allRv.length} opiniones de Amazon`;
$('#revLead').textContent=`${fmtAvg} de media en ${allRv.length} opiniones de compradores verificados en Amazon.es.`;

/* ---------- tarjetas ---------- */
function card(p,noTag){const a=avg(p);return `<article class="card">
 <a class="ph" href="/producto/${p.h}/" data-open="${p.h}">${p.img[0]?`<img src="${p.img[0]}" alt="${esc(p.t)}" loading="lazy">`:''}${p.img[1]?`<img class="b" src="${p.img[1]}" alt="" loading="lazy">`:''}
 ${p.prox?'<span class="tag gold">Próximamente</span>':p.bs&&!noTag?'<span class="tag">Más vendido</span>':p.ex?'<span class="tag gold">Solo web</span>':''}${dto(p)?`<span class="tag dto">−${dto(p)} %</span>`:''}</a>
 <div class="bd"><h3><a href="/producto/${p.h}/" data-open="${p.h}">${esc(p.t.replace(/^(Champú Sólido|Jabón Artesanal|Desodorante Sólido|Acondicionador Sólido|Limpiador Facial Sólido)\s*/,'$1 ').trim())}</a></h3>
 ${p.gama?`<div class="rt" style="color:#a07a2c;font-weight:600;letter-spacing:.04em">${esc(p.gama)}</div>`:''}<div class="rt">${p.rv.length?`<i>★</i> ${a.toFixed(1).replace('.',',')} · ${p.rv.length} ${p.rv.length>1?'opiniones':'opinión'}`:esc(p.peso||p.cn)}</div>
 ${p.lanz?'<div style="font-size:.72rem;font-weight:700;color:#a07a2c;margin:.2rem 0 -.1rem">✦ Precio de lanzamiento</div>':''}<div class="ft2">${pp(p)}${p.prox?`<a class="add" href="/producto/${p.h}/#avisar" data-open="${p.h}" aria-label="Avísame cuando salga ${esc(p.t)}" title="Avísame cuando salga" style="font-size:.95rem;text-decoration:none">🔔</a>`:`<button class="add" data-add="${p.h}" aria-label="Añadir ${esc(p.t)}"${p.ok?'':' disabled title="Agotado"'}>+</button>`}</div></div></article>`}

/* ---------- necesidades ---------- */
const NEEDS=[
 ['Pelo graso','champu-te-matcha',['champu-betaina-sal','champu-te-matcha','champu-cebolla-arcilla']],
 ['Pelo seco o castigado','champu-cacao',['champu-cacao','champu-avena-almendra','acondicionador-coco']],
 ['Pelo fino o con poco cuerpo','champu-cafeina-canela',['champu-cafeina-canela','champu-romero-quina','champu-cebolla-arcilla']],
 ['Canas o rubio','champu-indigo-lavanda',['champu-indigo-lavanda']],
 ['Pelo rizado','acondicionador-almendra',['champu-avena-almendra','acondicionador-almendra','cera-peinado']],
 ['Piel seca o sensible','jabon-karite',['jabon-karite','jabon-aguacate','jabon-leche-cabra','jabon-cbd','jabon-leche-burra-aloe','desodorante-algodon']],
 ['Piel grasa o mixta','jabon-carbon-activo',['jabon-arbol-te','jabon-carbon-activo','jabon-pepita-uva','jabon-azufre','limpiador-facial-aloe-pepino']],
 ['Para relajarte','sales-epsom-500',['jabon-lavanda','sales-epsom-500','jabon-monoi']]];
$('#needs').innerHTML=NEEDS.map((n,i)=>`<button class="need reveal" data-need="${i}"><img src="${BY[n[1]].img[0]}" alt="" loading="lazy"><b>${n[0]}</b><small>${n[2].length} producto${n[2].length>1?'s':''} →</small></button>`).join('');

/* ---------- más vendidos ---------- */
$('#bestGrid').innerHTML=P.filter(p=>p.bs).slice(0,8).map(p=>card(p,true)).join('');

/* ---------- tienda ---------- */
let F={col:'all',q:'',need:null};
$('#chips').innerHTML=[{s:'all',n:'Todo'},...SA.c].map(c=>`<button class="chip${c.s==='all'?' on':''}" data-col="${c.s}">${esc(c.n)}</button>`).join('');
function shop(){const q=F.q.trim().toLowerCase();let L=P;
 if(F.need!==null)L=NEEDS[F.need][2].map(h=>BY[h]);
 else{if(F.col!=='all')L=L.filter(p=>p.col===F.col);if(q)L=L.filter(p=>(p.t+' '+p.s+' '+p.ind+' '+p.d).toLowerCase().includes(q))}
 $('#shopGrid').innerHTML=((F.need===null&&!q&&(F.col==='all'||F.col==='jabones')&&window.SaviaTeaser)?SaviaTeaser.cards():'')+L.map(card).join('')||'<p class="empty">No hay productos con esa búsqueda.</p>';
 $('#shopinfo').innerHTML=F.need!==null?`Para <b>${NEEDS[F.need][0].toLowerCase()}</b>: ${L.length} productos <button id="clearNeed">Ver todo</button>`:`${L.length} productos`;
 const c=$('#clearNeed');if(c)c.onclick=()=>{F.need=null;shop()}}
shop();
$('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;F.col=b.dataset.col;F.need=null;$$('.chip').forEach(x=>x.classList.toggle('on',x===b));shop()});
$('#q').addEventListener('input',e=>{F.q=e.target.value;F.need=null;shop()});

/* ---------- calculadora ---------- */
function calc(){const b=+$('#botes').value;$('#botesV').textContent=b;const past=Math.ceil(b/3);$('#pastV').textContent=past;$('#lavV').textContent=past*60;$('#plasV').textContent=b;
 $('#bottles').innerHTML=Array.from({length:b},(_,i)=>`<i class="x" style="animation-delay:${i*25}ms"></i>`).join('')}
$('#botes').addEventListener('input',calc);calc();

/* ---------- test ---------- */
const Q={
 start:{q:'¿Para qué lo buscas?',o:[['Para el pelo','Champú y acondicionador','hair'],['Para el cuerpo','Jabón para la ducha','body'],['Para la cara','Limpieza facial diaria','face']]},
 hair:{q:'¿Cómo es tu pelo?',o:[['Graso','Se ensucia rápido','h:graso'],['Seco o castigado','Sol, plancha, tinte','h:seco'],['Fino o con poco cuerpo','Le falta volumen','h:fino'],['Con canas o rubio','Quiero evitar tonos amarillos','h:canas'],['Rizado u ondulado','Busco definición','h:rizo'],['Cuero cabelludo sensible','Picor o tirantez','h:sens']]},
 body:{q:'¿Cómo es tu piel?',o:[['Seca','Necesita nutrición','b:seca'],['Sensible','Se irrita con facilidad','b:sens'],['Grasa o mixta','Brillos','b:grasa'],['Madura','Busca firmeza','b:madura'],['Normal','Solo quiero que huela bien','b:normal']]},
 face:{q:'¿Cómo es la piel de tu cara?',o:[['Sensible','Busco calma y luminosidad','f:sens'],['Mixta o normal','Frescor a diario','f:mixta']]},
 cond:{q:'¿Añadimos acondicionador?',o:[['Sí, el pack completo','Champú + acondicionador','c:si'],['Solo champú','Prefiero ir poco a poco','c:no']]}};
const R={'h:graso':['champu-betaina-sal','champu-te-matcha'],'h:seco':['champu-cacao','acondicionador-coco'],'h:fino':['champu-cafeina-canela','champu-romero-quina'],'h:canas':['champu-indigo-lavanda'],'h:rizo':['champu-avena-almendra','acondicionador-almendra'],'h:sens':['champu-avena-almendra','champu-indigo-lavanda'],
 'b:seca':['jabon-aguacate','jabon-karite'],'b:sens':['jabon-cbd','jabon-leche-cabra'],'b:grasa':['jabon-pepita-uva','jabon-arbol-te'],'b:madura':['jabon-rosa-mosqueta','jabon-argan'],'b:normal':['jabon-naranja-canela','jabon-monoi'],
 'f:sens':['limpiador-facial-rosa-mosqueta','esponja-konjac'],'f:mixta':['limpiador-facial-aloe-pepino','esponja-konjac']};
let QS=[];
function quiz(){const key=QS.length===0?'start':QS.length===1?QS[0]:(QS[0]==='hair'&&QS.length===2?'cond':null);const total=QS[0]==='hair'?3:2;
 const steps=`<div class="qstep">${Array.from({length:total},(_,i)=>`<i class="${i<=QS.length?'on':''}"></i>`).join('')}</div>`;
 if(key){const s=Q[key];$('#quiz').innerHTML=steps+`<h3>${s.q}</h3><div class="opts">${s.o.map(o=>`<button class="opt" data-q="${o[2]}"><b>${o[0]}</b><small>${o[1]}</small></button>`).join('')}</div>${QS.length?'<button class="qback" id="qback">← Atrás</button>':''}`}
 else{let hs=[...R[QS[1]]];
  if(QS[0]==='hair'){const champ=hs.filter(h=>h.startsWith('champu'));const acond=hs.find(h=>h.startsWith('acond'))||(QS[1]==='h:rizo'?'acondicionador-almendra':'acondicionador-coco');hs=QS[2]==='c:si'?[champ[0],acond]:[champ[0]];if(champ[1]&&QS[2]==='c:no')hs.push(champ[1])}
  hs=[...new Set(hs)];if(!hs.includes('jabonera-bambu'))hs.push('jabonera-bambu');
  const L=hs.map(h=>BY[h]);$('#quiz').innerHTML=`<div class="qstep">${'<i class="on"></i>'.repeat(total)}</div><h3>Tu ritual</h3><p class="lead" style="margin:0 0 .4rem">Te recomendamos esto. Añade uno más y con el 3+1 el más barato va de regalo.</p><div class="qres grid">${L.map(card).join('')}</div><button class="btn" id="qall">Añadir todo al carrito</button> <button class="qback" id="qre">Repetir el test</button>`;
  $('#qall').onclick=()=>{hs.forEach(h=>addCart(h,1,true));openCart()};$('#qre').onclick=()=>{QS=[];quiz()}}
 const bk=$('#qback');if(bk)bk.onclick=()=>{QS.pop();quiz()}}
$('#quiz').addEventListener('click',e=>{const o=e.target.closest('.opt');if(!o)return;QS.push(o.dataset.q);quiz();$('#test').scrollIntoView({behavior:'smooth'})});
quiz();

/* ---------- kits ---------- */
const KITS=[['Ritual de Calma','La caja de regalo lista para un baño de desconexión.',['set-ritual-calma'],['Sales de Epsom 400 g','Jabón de Karité 100 g','Jabón de Leche y Aloe 100 g','Jabón de Lavanda 100 g','Jabonera de bambú y bolsita de sisal','Caja de regalo kraft y guía digital']],
 ['Kit Raíces','Los tres jabones grandes de la Colección Raíces, listos para regalar.',['set-raices'],['Jabón de avena, karité y canela 155 g','Jabón de hibisco, amapola y limón 155 g','Jabón de tomate, matcha y arcilla verde 155 g','Sales de Epsom 400 g','Jabonera de bambú y bolsita de sisal','Caja de regalo kraft']],
 ['Kit Caprichos','Los tres jabones grandes de la Colección Caprichos, listos para regalar.',['set-caprichos'],['Jabón de calabaza y especias 155 g','Jabón de melocotón y vino tinto 155 g','Jabón de violetas 155 g','Sales de Epsom 400 g','Jabonera de bambú y bolsita de sisal','Caja de regalo kraft']],
 ['Kit de inicio','Champú, acondicionador y dos jabones: uno de calma y otro de energía, porque no todos los días necesitas lo mismo.',['champu-cafeina-canela','acondicionador-coco','jabon-lavanda','jabon-naranja-canela']],
 ['Ducha sin plástico','Pelo, cuerpo y axilas sin un solo bote.',['champu-te-matcha','jabon-rosa-mosqueta','desodorante-algodon','exfoliante-cafe-coco']]];
const KV=KITS.filter(k=>k[2].every(h=>BY[h]));
$('#kitsGrid').innerHTML=KV.map((k,i)=>{const L=k[2].map(h=>BY[h]),s=L.reduce((a,p)=>a+p.pr,0),m=Math.min(...L.map(p=>p.pr));
 if(k[3]){const P=L[0];return `<div class="kit reveal"><div class="imgs">${P.img.slice(0,4).map(u=>`<img src="${u}" alt="${esc(P.t)}" loading="lazy">`).join('')}</div><h3>${k[0]}</h3><p>${k[1]}</p><ul>${k[3].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <div class="pp">${P.antes?`<s>${eur(P.antes)}</s>`:''}<b>${eur(P.pr)}</b><span class="save">${P.antes?`Ahorras ${eur(P.antes-P.pr)} · envío incluido`:'Envío incluido · incluye tu mensaje'}</span></div>${P.ok?`<button class="btn" data-kit="${i}">Añadir el set</button>`:`<a class="btn btn-o" href="/producto/${P.h}/#avisar" data-open="${P.h}">${P.prox?'Próximamente · Avísame':'Agotado · Avísame'}</a>`} <a class="qback" href="/producto/${P.h}/" data-open="${P.h}">Ver el set</a></div>`}
 return `<div class="kit reveal"><div class="imgs">${L.map(p=>`<img src="${p.img[0]}" alt="${esc(p.t)}" loading="lazy">`).join('')}</div><h3>${k[0]}</h3><p>${k[1]}</p><ul>${L.map(p=>`<li>${esc(p.t)}</li>`).join('')}</ul>
 <div class="pp"><s>${eur(s)}</s><b>${eur(s-m)}</b><span class="save">3+1: ahorras ${eur(m)}</span></div><button class="btn" data-kit="${i}">Añadir el kit</button></div>`}).join('');
$('#kitsGrid').addEventListener('click',e=>{const b=e.target.closest('[data-kit]');if(!b)return;KV[+b.dataset.kit][2].forEach(h=>addCart(h,1,true));openCart()});

/* ---------- crea tu caja (17/12) ---------- */
(()=>{const g=$('#kitsGrid');if(!g)return;const D=document.createElement('div');D.className='kit kit-diy reveal';D.id='crea-tu-caja';D.style.scrollMarginTop='90px';g.appendChild(D);
 const sel=[],nm=t=>t.split(' · ')[0].replace(/^(Champú Sólido|Jabón Artesanal( de)?|Jabón|Desodorante Sólido|Acondicionador Sólido( Aceite de)?|Limpiador Facial Sólido|Exfoliante Corporal Sólido|Espuma Sólida|Cera de Peinado Sólida)\s*/,'').trim()||t;
 const disp=()=>P.filter(p=>p.ok&&!/^set-/.test(p.h)&&p.img&&p.img[0]);let fam='';
 const fams=[...new Set(disp().map(p=>p.col))].map(c=>[c,(SA.c.find(x=>x.s===c)||{}).n||c]);
 D.innerHTML=`<div class="diy-hd"><h3>¿Quieres crear el tuyo?</h3><p>Elige 4 productos y los metemos en tu caja de regalo. Con el 3+1, el más barato va de regalo.</p></div>
 <div class="diy-box" aria-label="Tu caja"><div class="diy-tapa">Savia de Alma · tu caja</div><div class="diy-slots"></div></div>
 <div class="diy-fams"><button class="on" data-f="">Todos</button>${fams.map(([c,n])=>`<button data-f="${c}">${esc(n)}</button>`).join('')}</div>
 <div class="diy-list"></div>
 <div class="diy-ft"><div class="pp diy-pp"></div><button class="btn diy-add" disabled>Elige 4 productos</button></div>`;
 const draw=()=>{D.querySelector('.diy-slots').innerHTML=[0,1,2,3].map(i=>{const p=sel[i]&&BY[sel[i]];return p?`<button class="diy-slot full" data-rm="${i}" title="Quitar"><img src="${p.img[0]}" alt="${esc(p.t)}"><i>×</i><small>${esc(nm(p.t))}</small></button>`:`<div class="diy-slot"><span>${i+1}</span></div>`}).join('');
  D.querySelector('.diy-list').innerHTML=disp().filter(p=>!fam||p.col===fam).map(p=>`<button class="diy-it" data-pk="${p.h}"><img src="${p.img[0]}" alt="" loading="lazy"><small>${esc(nm(p.t))}</small><span class="diy-pr">${p.antes?`<s>${eur(p.antes)}</s>`:''}<b>${eur(p.pr)}</b></span><i>+</i></button>`).join('');
  const L=sel.map(h=>BY[h]),s=L.reduce((a,p)=>a+p.pr,0),pp=D.querySelector('.diy-pp'),b=D.querySelector('.diy-add');
  if(L.length===4){const m=Math.min(...L.map(p=>p.pr));pp.innerHTML=`<s>${eur(s)}</s><b>${eur(s-m)}</b><span class="save">3+1: ahorras ${eur(m)}</span>`;b.disabled=false;b.textContent='Añadir mi caja'}
  else{pp.innerHTML=L.length?`<b>${eur(s)}</b><span class="save">Te faltan ${4-L.length}</span>`:'<span class="save">🎁 Caja de regalo y tu mensaje, incluidos</span>';b.disabled=true;b.textContent=L.length?`Elige ${4-L.length} más`:'Elige 4 productos'}};
 D.addEventListener('click',e=>{const f=e.target.closest('[data-f]'),k=e.target.closest('[data-pk]'),r=e.target.closest('[data-rm]');
  if(f){fam=f.dataset.f;D.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===f));draw()}
  else if(k){if(sel.length>=4){toast('Tu caja ya tiene 4: quita uno para cambiarlo');return}sel.push(k.dataset.pk);draw()}
  else if(r){sel.splice(+r.dataset.rm,1);draw()}
  else if(e.target.closest('.diy-add')&&sel.length===4){sel.forEach(h=>addCart(h,1,true));sel.length=0;draw();openCart()}});
 draw();
 const ir=()=>{if(location.hash==='#crea-tu-caja'){D.classList.add('in','on','vis');[0,400,1200].forEach(t=>setTimeout(()=>D.scrollIntoView({block:'start'}),t))}};ir();addEventListener('hashchange',ir);addEventListener('load',ir)})();

/* ---------- tarjeta regalo en los kits (24/12) ----------
   Va después de «Monta tu caja». Del 31/12 a las 17:00 al 6/1 sube la primera,
   porque los pedidos físicos ya no llegan para Reyes y la tarjeta sí. */
(()=>{const g=$('#kitsGrid');if(!g)return;const n=Date.now(),ini=Date.parse('2026-12-31T17:00:00+01:00'),fin=Date.parse('2027-01-06T23:59:00+01:00'),urg=n>=ini&&n<=fin;
 const T=document.createElement('a');T.href='/tarjeta-regalo/';T.className='kit kit-tarjeta reveal'+(urg?' urg':'');
 T.innerHTML=`<img src="/portada/img/tarjeta-regalo-portada.webp" alt="Tarjeta regalo de Savia de Alma" loading="lazy" width="1100" height="776"><div class="kt-txt"><p class="kt-kick">${urg?'¿Ya no llega para Reyes?':'¿No sabes qué elegir?'}</p><h3>${urg?'Regala la tarjeta: llega al momento':'Tarjeta regalo de Savia de Alma'}</h3><p>Elige 25, 35 o 50 €, escribe tu mensaje y <b>llega al momento por correo</b> en PDF, lista para imprimir o enviar por WhatsApp. Quien la recibe elige lo que quiera de toda la tienda (y si gasta más, solo paga la diferencia).</p><span class="btn">💌 Regalar una tarjeta</span></div>`;
 if(urg)g.prepend(T);else g.appendChild(T)})();

/* ---------- opiniones ---------- */
const pick=allRv.filter(r=>r.t.length>50&&r.t.length<230&&/[áéíóúñ]/i.test(r.t)).sort((a,b)=>b.t.length-a.t.length).slice(0,9);
$('#revs').innerHTML=pick.map(r=>`<div class="rev reveal"><span class="s">${'★'.repeat(r.r)}</span><p>«${esc(r.t)}»</p><small>${esc(r.n)} · <a href="/producto/${r.h}/" data-open="${r.h}">${esc(r.t2)}</a></small></div>`).join('');

/* ---------- carrito: el de la web (cart.js), con su 3+1, envío, códigos y pago ---------- */
function addCart(h,q=1,silent=false){if(!window.Carrito||!Carrito.vendible(h)){toast('Ahora mismo no está disponible');return}Carrito.añadir(h,q);const b=$('#cartbtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');if(!silent)toast(`Añadido: ${BY[h].t}`)}
function openCart(){if(typeof abrirCarrito==='function')abrirCarrito()}

/* ---------- ficha (modal) ---------- */
function openP(h){const p=BY[h];if(!p)return;const isCh=/lavados/.test(p.peso);
 const withH=[...new Set(P.filter(x=>x.h!==h&&(x.col===(p.col==='champus'?'acondicionadores':p.col==='jabones'?'accesorios':'champus'))).slice(0,2).map(x=>x.h).concat(['jabonera-bambu']))].filter(x=>x!==h).slice(0,3);
 $('#pm').innerHTML=`<div class="pm"><button class="x" data-close="pm" aria-label="Cerrar">×</button>
 <div class="gal"><div class="main"><img id="pmMain" src="${p.img[0]||''}" alt="${esc(p.t)}"></div><div class="thumbs">${p.img.map((s,i)=>`<img src="${s}" data-src="${s}" class="${i?'':'on'}" alt="">`).join('')}</div></div>
 <div class="pinfo"><p class="kick">${esc(p.cn)}${p.ex?' · Solo en la web':''}</p><h2>${esc(p.t)}</h2>${p.lema?`<p class="lema">${esc(p.lema)}</p>`:''}
 ${p.rv.length?`<p class="rt" style="color:#777;font-size:.9rem"><span class="stars">★★★★★</span> ${avg(p).toFixed(1).replace('.',',')} · ${p.rv.length} opiniones de Amazon</p>`:''}
 <p class="pr">${p.antes?`<s class="antes">${eur(p.antes)}</s>`:''}${eur(p.pr)}${dto(p)?` <small style="font-size:.9rem;color:#b3261e">−${dto(p)} %</small>`:''}</p>${p.lanz?'<p style="font-size:.85rem;font-weight:700;color:#a07a2c;margin:-.2rem 0 .5rem">✦ Precio especial de lanzamiento</p>':''}${isCh?`<p class="ppw">${esc(p.peso)} · menos de ${eur(Math.ceil(p.pr/60*100)/100)} por lavado</p>`:p.peso?`<p class="ppw">${esc(p.peso)}</p>`:''}
 <div class="buy">${p.ok?`<button class="btn" id="pmAdd">Añadir al carrito · ${eur(p.pr)}</button><p style="font-size:.82rem;color:#777;margin-top:.4rem">Entra en el 3+1: de cada 4, el de menor precio va de regalo.</p>`:p.prox?'<button class="btn" disabled>Próximamente</button>'+(window.SaviaAvisame?SaviaAvisame.html(p.h):''):'<button class="btn" disabled>Agotado</button>'}</div>
 ${p.f.length?`<div class="feat">${p.f.map(f=>`<span>${esc(f)}</span>`).join('')}</div>`:''}
 <div class="acc">${p.d?`<details open><summary>Qué es</summary><p>${esc(p.d)}</p>${p.ind?`<p>${esc(p.ind)}</p>`:''}</details>`:''}
 ${p.uso?`<details><summary>Cómo se usa</summary><p>${esc(p.uso)}</p></details>`:''}
 ${p.inci?`<details><summary>Ingredientes (INCI)</summary><p>${esc(p.inci)}</p>${p.cpnp?`<p><b>CPNP:</b> ${esc(p.cpnp)}</p>`:''}</details>`:''}
 ${p.rv.length?`<details><summary>Opiniones (${p.rv.length})</summary>${p.rv.map(r=>`<p><span class="stars">${'★'.repeat(r.r)}</span> «${esc(r.t)}» — ${esc(r.n)}</p>`).join('')}</details>`:''}</div>
 <a class="ficha-link" href="/producto/${p.h}/">Ver ficha completa →</a>
 <div class="with"><h4>Se compra junto con</h4><div class="w">${withH.map(x=>`<button data-open="${x}"><img src="${BY[x].img[0]}" alt="">${esc(BY[x].t)}</button>`).join('')}</div></div></div></div>`;
 $('#pm').classList.add('on');$('#ov').classList.add('on');
 const pa=$('#pmAdd');if(pa)pa.onclick=()=>{addCart(h,1,true);closeAll();openCart()};
 $('#pm .thumbs').onclick=e=>{const t=e.target.closest('img');if(!t)return;$('#pmMain').src=t.dataset.src;$$('#pm .thumbs img').forEach(x=>x.classList.toggle('on',x===t))}}

/* ---------- eventos globales ---------- */
function closeAll(){['#pm','#ov'].forEach(s=>$(s).classList.remove('on'));if(typeof cerrarCarrito==='function')cerrarCarrito();$('#nav').classList.remove('on');$('#burger').classList.remove('on')}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){addCart(a.dataset.add);return}
 const o=e.target.closest('[data-open]');if(o){e.preventDefault();openP(o.dataset.open);return}
 const n=e.target.closest('[data-need]');if(n){F.need=+n.dataset.need;F.col='all';$$('.chip').forEach(x=>x.classList.toggle('on',x.dataset.col==='all'));shop();$('#tienda').scrollIntoView({behavior:'smooth'});return}
 if(e.target.closest('[data-close]')||e.target.id==='ov'||e.target.id==='pm'){closeAll()}
 if(e.target.closest('#nav a'))closeAll()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
$('#cartbtn').onclick=openCart;
$('#burger').onclick=()=>{$('#nav').classList.toggle('on');$('#burger').classList.toggle('on')};
addEventListener('scroll',()=>$('#hd').classList.toggle('sc',scrollY>10),{passive:true});

/* Newsletter: la ventana «¿Es tu primera compra? 10 %» de la web (regalo-popup.js). */

/* ---------- aparición al hacer scroll ---------- */
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
 const watch=()=>$$('.reveal:not(.in)').forEach(el=>io.observe(el));watch();new MutationObserver(watch).observe(document.body,{childList:true,subtree:true})}
else document.documentElement.classList.add('noanim');
setTimeout(()=>$$('.reveal').forEach(el=>el.classList.add('in')),4000);

/* ===== v2: efectos ===== */
const COLS={'champu-cafeina-canela':'#c4afa9','champu-indigo-lavanda':'#8ba6e3','champu-cacao':'#9a7d7a','champu-betaina-sal':'#fce0af','champu-te-matcha':'#cde273','champu-cebolla-arcilla':'#cbacab','champu-avena-almendra':'#f1dad3','champu-romero-quina':'#d3a89a','champu-cade-enebro':'#c8b2a6','champu-barba-carbon':'#2a2b2a'};
const mix=(hex,w)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return `rgb(${Math.round(r+(255-r)*w)},${Math.round(g+(255-g)*w)},${Math.round(b+(255-b)*w)})`};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
/* letras del titular */
$$('.split span').forEach(sp=>{const wrap=n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return}const ws=document.createElement('span');ws.className='w';[...w].forEach(c=>{const e=document.createElement('span');e.className='ch';e.textContent=c;ws.appendChild(e)});f.appendChild(ws)});n.replaceWith(f)}else [...n.childNodes].forEach(wrap)};wrap(sp)});
$$('.split .ch').forEach((c,i)=>c.style.transitionDelay=(i*28)+'ms');
const startHero=()=>{$$('.split').forEach(s=>s.classList.add('go'));$$('.nat .draw').forEach(d=>d.classList.add('on'))};
const bloom=()=>{const lg=$('#lg');if(!lg)return;const R=lg.getBoundingClientRect(),cxp=R.left+R.width*.5,cyp=R.top+R.height*(330/810);
 const esp=$('.lg-esp');esp.animate([{opacity:0,transform:'scale(0) rotate(-240deg)'},{opacity:1,transform:'scale(1.06) rotate(10deg)',offset:.8},{opacity:1,transform:'none'}],{duration:1100,delay:150,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
 $$('#lg .lg-leaf').forEach((lf,k)=>{const r=lf.getBoundingClientRect(),dx=cxp-(r.left+r.width/2),dy=cyp-(r.top+r.height/2);
  lf.animate([{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.05) rotate(-70deg)`},{opacity:1,transform:'translate(0,0) scale(1.12) rotate(6deg)',offset:.75},{opacity:1,transform:'none'}],{duration:800,delay:620+k*95,easing:'cubic-bezier(.25,.9,.3,1)',fill:'forwards'})});
 $$('#lg .lg-dot').forEach((d,k)=>d.animate([{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1.4)',offset:.6},{opacity:1,transform:'none'}],{duration:450,delay:1250+k*45,easing:'ease-out',fill:'forwards'}));
 $('.lg-txt').animate([{opacity:1,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:800,delay:1700,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});{const rg=lg.querySelector('.lg-ring');if(rg)rg.animate([{opacity:0,transform:'rotate(-35deg) scale(.94)'},{opacity:1,transform:'none'}],{duration:900,delay:2000,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})}};
const unlock=()=>{document.documentElement.classList.remove('intro-lock');if(!location.hash)scrollTo(0,0)};
const intro=()=>{const ld=$('#loader'),fl=$('#falling'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(true){/* animación de entrada desactivada 16/12 */ld.classList.add('out','gone');window.saviaIntroFin=Date.now();unlock();startHero();return}
 const leaves=$$('#lg .lg-leaf').sort(()=>Math.random()-.5);
 {const rg=$('#lg .lg-ring');if(rg){rg.getAnimations().forEach(a=>a.cancel());rg.animate([{opacity:1},{opacity:0}],{duration:900,delay:300,easing:'ease-out',fill:'forwards'})}}
 leaves.forEach((lf,k)=>setTimeout(()=>{const r=lf.getBoundingClientRect();const im=document.createElement('img');im.src=lf.src;im.alt='';
  Object.assign(im.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});fl.appendChild(im);lf.style.visibility='hidden';
  const dir=Math.random()<.5?-1:1,dur=3600+Math.random()*2200,fall=innerHeight-r.top+140,sw=60+Math.random()*120,rot=(240+Math.random()*420)*dir;
  const a=im.animate([{transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${dir*sw*.6}px,${-30-Math.random()*40}px) rotate(${rot*.12}deg)`,offset:.12},
   {transform:`translate(${-dir*sw}px,${fall*.35}px) rotate(${rot*.4}deg)`,offset:.4},{transform:`translate(${dir*sw}px,${fall*.7}px) rotate(${rot*.75}deg)`,offset:.7},
   {transform:`translate(${-dir*sw*.4}px,${fall}px) rotate(${rot}deg)`}],{duration:dur,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'forwards'});
  a.onfinish=()=>im.remove()},k*190));
 setTimeout(()=>{ld.classList.add('out');unlock();startHero()},leaves.length*190+500);
 setTimeout(()=>{ld.classList.add('gone');window.saviaIntroFin=Date.now()},leaves.length*190+2900)};
let introDone=false;const runIntro=()=>{if(introDone)return;introDone=true;intro()};
runIntro();
/* champús por color */
const CH=Object.keys(COLS).map(h=>BY[h]).filter(Boolean);
const pin=$('#colrPin'),colr=$('#colores');
pin.style.height=`calc(100vh + ${CH.length*45}vh)`;
$('#colrImg').innerHTML=CH.map(p=>`<img src="${p.img[0]}" alt="${esc(p.t)}" loading="lazy">`).join('');
$('#colrDots').innerHTML=CH.map((p,i)=>`<button data-ci="${i}" aria-label="${esc(p.t)}" style="background-image:url(${p.img[0]})"></button>`).join('');
let ci=-1;
function setC(i){if(i===ci)return;ci=i;const p=CH[i],hex=COLS[p.h],dark=p.h==='champu-barba-carbon';
 colr.style.setProperty('--bg',dark?'#1c1d1c':mix(hex,.62));colr.style.setProperty('--fg',dark?'#f3efe6':'#123d2f');colr.classList.toggle('dark',dark);
 $('#colrName').textContent=p.t.replace('Champú Sólido ','').replace('para Barba - ','Barba · ');
 $('#colrInd').textContent=p.ind||p.s;$('#colrPrice').innerHTML=pp(p);$('#colrAdd').textContent=p.ok?'Añadir':(p.prox?'Próximamente · Avísame':'Agotado · Avísame');$('#colrAdd').classList.toggle('btn-o',!p.ok);$('#colrN').textContent=String(i+1).padStart(2,'0');
 $$('#colrImg img').forEach((im,k)=>im.classList.toggle('on',k===i));$$('#colrDots button').forEach((b,k)=>b.classList.toggle('on',k===i))}
setC(0);
$('#colrAdd').onclick=()=>CH[ci].ok?addCart(CH[ci].h):openP(CH[ci].h);$('#colrMore').onclick=()=>openP(CH[ci].h);
$('#colrDots').addEventListener('click',e=>{const b=e.target.closest('[data-ci]');if(!b)return;const i=+b.dataset.ci;const top=pin.getBoundingClientRect().top+scrollY;const span=pin.offsetHeight-innerHeight;scrollTo({top:top+span*(i+.5)/CH.length,behavior:'smooth'})});
/* 16/12: fila de más vendidos en el vídeo + sección en círculo por categorías */
{const HT=['champu-cafeina-canela','jabon-rosa-mosqueta','acondicionador-coco','limpiador-facial-aloe-pepino','champu-indigo-lavanda','exfoliante-cafe-coco','desodorante-algodon','jabon-avena-karite'].map(h=>BY[h]).filter(Boolean);
const corto=t=>t.split(' · ')[0].replace(/ Artesanal| Sólid[oa]| Corporal/g,'').replace('Acondicionador Aceite de','Acondicionador de');
const tipo=p=>p.col==='champus'?'Champú':p.col==='jabones'?'Jabón':p.col==='acondicionadores'?'Acondicionador':'';
$('#heroTop').innerHTML=`<a class="hrot" href="#"><span class="hrot-img">${HT.map(p=>`<img src="${p.img[0]}" alt="${esc(p.t)}">`).join('')}</span><span class="hrot-txt"><small>Los más vendidos</small><b id="hrotN"></b><em>Ver producto →</em></span></a>`;
{let hi=-1;const hs=()=>{hi=(hi+1)%HT.length;$$('#heroTop .hrot-img img').forEach((im,q)=>im.classList.toggle('on',q===hi));$('#hrotN').textContent=corto(HT[hi].t)};hs();setInterval(()=>{if(!document.hidden)hs()},2800);
$('#heroTop .hrot').addEventListener('click',e=>{e.preventDefault();openP(HT[hi].h)})}
/* Edición limitada: producto fijo que se elige en el panel (config.edicionLimitada). */
{const elH=(window.SAVIA_CONFIG||{}).edicionLimitada,EL=elH&&BY[elH];
 if(EL){$('#heroTop').insertAdjacentHTML('beforeend',`<a class="hlim" href="#"><span class="hlim-img"><img src="${EL.img[0]}" alt="${esc(EL.t)}"><i>Edición limitada</i></span><span class="hrot-txt"><small>Edición limitada</small><b>${esc(corto(EL.t))}</b><em>${EL.ok?'Ver producto →':'Próximamente · Avísame →'}</em></span></a>`);
 $('#heroTop .hlim').addEventListener('click',e=>{e.preventDefault();openP(EL.h)});$('#heroTop').classList.add('con-lim')}}
const CATS=[['jabones','Jabones'],['acondicionadores','Acondicionadores'],['faciales','Limpiador facial'],['exfoliantes','Exfoliantes'],['ceras','Cera de peinado'],['desodorantes','Desodorantes']].map(([c,n])=>[n,P.filter(p=>p.col===c).sort((a,b)=>(b.ok?1:0)-(a.ok?1:0))]).filter(c=>c[1].length);
const sec=$('#coleccion');let cat=0,k=0,timer=null;const colorDe={};
const tono=(p,cb)=>{if(colorDe[p.h])return cb(colorDe[p.h]);const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){const s=d[i]+d[i+1]+d[i+2];if(s>690||s<60)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++}if(!n)return;const h='#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');colorDe[p.h]=h;cb(h)}catch(e){}};im.src=p.img[0]};
$('#col2Tabs').innerHTML=CATS.map((c,i)=>`<button role="tab" data-c="${i}">${c[0]}</button>`).join('');
function pintaCat(i){cat=i;k=-1;const L=CATS[i][1];$$('#col2Tabs button').forEach((b,j)=>b.classList.toggle('on',j===i));
 $('#col2Img').innerHTML=L.map(p=>`<img src="${p.img[0]}" alt="${esc(p.t)}" loading="lazy">`).join('');
 $('#col2Dots').innerHTML=L.map((p,j)=>`<button data-k="${j}" aria-label="${esc(p.t)}" style="background-image:url(${p.img[0]})"></button>`).join('');setK(0)}
function setK(j){const L=CATS[cat][1];k=(j+L.length)%L.length;const p=L[k];
 $('#col2Name').textContent=corto(p.t);$('#col2Ind').textContent=p.ind||p.s;$('#col2Price').innerHTML=pp(p);$('#col2Add').textContent=p.ok?'Añadir':(p.prox?'Próximamente · Avísame':'Agotado · Avísame');$('#col2Add').classList.toggle('btn-o',!p.ok);$('#col2N').textContent=String(k+1).padStart(2,'0');
 $$('#col2Img img').forEach((im,q)=>im.classList.toggle('on',q===k));$$('#col2Dots button').forEach((b,q)=>b.classList.toggle('on',q===k));
 tono(p,h=>{if(CATS[cat][1][k]!==p)return;sec.style.setProperty('--bg',mix(h,.62))})}
const arranca=()=>{clearInterval(timer);timer=setInterval(()=>setK(k+1),3200)};
$('#col2Tabs').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){pintaCat(+b.dataset.c);arranca()}});
$('#col2Dots').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){setK(+b.dataset.k);arranca()}});
$('#col2Add').onclick=()=>{const q=CATS[cat][1][k];q.ok?addCart(q.h):openP(q.h)};$('#col2More').onclick=()=>openP(CATS[cat][1][k].h);
let x0=null;$('#col2Img').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});$('#col2Img').addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){setK(k+(dx<0?1:-1));arranca()}x0=null});
pintaCat(0);new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)arranca();else clearInterval(timer)})).observe(sec)}

/* bucle de scroll + naturaleza */
const gi=$('#giant');let tick=false;
const nat=$('#inicio'),vid=$('#natVid'),man=$('#manifest'),drop=$('#drop'),blob=$('.blob img'),zwPin=$('#zwPin'),zwT=$('#zwTitle'),zwS=$('#zwSub'),bottle=$('#bottle'),zbar=$('#zwBar'),zst=$('#zwStats');
man.innerHTML=man.textContent.split(' ').map(w=>`<span class="wd">${w}</span>`).join(' ');const WDS=$$('#manifest .wd');
const ZW=[['Un bote de champú…','…es casi todo agua dentro de un envase de plástico que tiras cada pocas semanas.'],['…cabe en una pastilla.','Lo que hace por tu pelo, concentrado en 65 g. Sin agua de relleno y sin bote.'],['Y no deja nada atrás.','Viaja en papel kraft y llega en nuestra caja de regalo. Cero plástico.']];
let zwStage=-1,burstDone=false;
function setZW(i){if(i===zwStage)return;zwStage=i;zwT.style.opacity=0;setTimeout(()=>{zwT.textContent=ZW[i][0];zwS.textContent=ZW[i][1];zwT.style.opacity=1},180)}
function onScroll(){tick=false;const vh=innerHeight;
 // manifiesto palabra a palabra
 const mr=man.getBoundingClientRect(),mp=clamp((vh*.85-mr.top)/(mr.height+vh*.45));const lit=Math.round(mp*WDS.length);WDS.forEach((w,i)=>w.classList.toggle('lit',i<lit));
 // gota de savia y parallax de la foto
 const sr=$('#savia').getBoundingClientRect(),sp=clamp((vh-sr.top)/(vh+sr.height));const dp=(sp*2.2)%1;
 drop.style.setProperty('--dy',(dp*240)+'px');drop.style.setProperty('--ds',(1-dp*.3).toFixed(2));drop.style.setProperty('--do',(dp<.85?1:(1-dp)/.15).toFixed(2));blob.style.setProperty('--py',((sp-.5)*-40)+'px');
 // zero waste
 const zr=zwPin.getBoundingClientRect(),zp=clamp(-zr.top/(zwPin.offsetHeight-vh));
 setZW(zp<.3?0:zp<.62?1:2);
 const out=clamp((zp-.25)/.25);bottle.style.setProperty('--bs',(1-out*.55).toFixed(3));bottle.style.setProperty('--br',(out*-28)+'deg');bottle.style.setProperty('--bo',(1-out).toFixed(3));bottle.style.setProperty('--bb',(out*8)+'px');bottle.style.setProperty('--by',(out*40)+'px');
 const inn=clamp((zp-.42)/.2),ei=1-Math.pow(1-inn,3);zbar.style.setProperty('--xs',ei.toFixed(3));zbar.style.setProperty('--xo',inn.toFixed(3));zbar.style.setProperty('--xr',((1-ei)*-40)+'deg');
 zst.style.setProperty('--so',clamp((zp-.66)/.15).toFixed(3));
 if(zp>.4&&!burstDone){burstDone=true;burst()}if(zp<.2)burstDone=false;
 // texto gigante
 const gr=gi.getBoundingClientRect();if(gr.top<vh&&gr.bottom>0)gi.style.transform=`translateX(${-((vh-gr.top)*.6)%(gi.scrollWidth/2)}px)`;
 // champús por color
 const pr=pin.getBoundingClientRect(),cp=clamp(-pr.top/(pin.offsetHeight-vh));setC(Math.min(CH.length-1,Math.floor(cp*CH.length)))}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);onScroll();
/* hojas que caen + motas de luz (canvas) */
const cv=$('#leaves'),cx=cv.getContext('2d');let W,H,DPR=Math.min(2,devicePixelRatio||1),mouse={x:-999,y:-999},heroOn=true;
function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}size();addEventListener('resize',size);
const LC=['#6f9a3c','#8db04a','#4f7a2e','#b9a043','#c98d2e','#a3b85a'];
const mk=(top)=>({x:Math.random()*W,y:top?-20-Math.random()*H:Math.random()*H,s:6+Math.random()*12,r:Math.random()*6.28,vr:(Math.random()-.5)*.03,vy:.35+Math.random()*.8,sw:Math.random()*6.28,c:LC[Math.random()*LC.length|0]});
const N=innerWidth<760?16:30;let L=Array.from({length:N},()=>mk(false));
let M=Array.from({length:innerWidth<760?30:60},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.8,v:.15+Math.random()*.35,p:Math.random()*6.28}));
const LEAF=new Image();LEAF.src='/portada/img/hoja-0.webp';
function leaf(l){if(LEAF.complete&&LEAF.naturalWidth){cx.save();cx.translate(l.x,l.y);cx.rotate(l.r);cx.scale(Math.abs(Math.cos(l.sw*.7))*.55+.45,1);cx.globalAlpha=.92;const hh=l.s*3.2,ww=hh*58/164;cx.drawImage(LEAF,-ww/2,-hh/2,ww,hh);cx.restore();return}cx.save();cx.translate(l.x,l.y);cx.rotate(l.r);cx.scale(1,Math.abs(Math.cos(l.sw*.7))*.6+.4);cx.fillStyle=l.c;cx.globalAlpha=.85;cx.beginPath();cx.moveTo(-l.s,0);cx.quadraticCurveTo(0,-l.s*.7,l.s,0);cx.quadraticCurveTo(0,l.s*.7,-l.s,0);cx.fill();cx.strokeStyle='rgba(30,50,20,.45)';cx.lineWidth=.8;cx.beginPath();cx.moveTo(-l.s,0);cx.lineTo(l.s,0);cx.stroke();cx.restore()}
function frame(){if(heroOn){cx.clearRect(0,0,W,H);
 for(const m of M){m.y-=m.v;m.p+=.03;m.x+=Math.sin(m.p)*.3;const dx=m.x-mouse.x,dy=m.y-mouse.y,d=Math.hypot(dx,dy);if(d<120){m.x+=dx/d*1.6;m.y+=dy/d*1.6}if(m.y<-10){m.y=H+10;m.x=Math.random()*W}
  const g=.35+Math.sin(m.p*2)*.25;cx.beginPath();cx.fillStyle=`rgba(255,226,150,${g})`;cx.shadowColor='rgba(255,210,120,.9)';cx.shadowBlur=8;cx.arc(m.x,m.y,m.r,0,6.28);cx.fill()}
 cx.shadowBlur=0;
 for(const l of L){l.sw+=.02;l.y+=l.vy;l.x+=Math.sin(l.sw)*.9;l.r+=l.vr;const dx=l.x-mouse.x,dy=l.y-mouse.y,d=Math.hypot(dx,dy);if(d<100){l.x+=dx/d*2.2;l.vr+=.002}if(l.y>H+30)Object.assign(l,mk(true));leaf(l)}}
 requestAnimationFrame(frame)}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(frame);
new IntersectionObserver(e=>{heroOn=e[0].isIntersecting}).observe(nat);
nat.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;vid.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-18)+'px');vid.style.setProperty('--my',((e.clientY/innerHeight-.5)*-12)+'px')});
nat.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-999});
/* estallido de hojas en zero waste */
const bc=$('#burst'),bx=bc.getContext('2d');
function burst(){const w=bc.clientWidth,h=bc.clientHeight;bc.width=w*DPR;bc.height=h*DPR;bx.setTransform(DPR,0,0,DPR,0,0);
 const P=Array.from({length:46},()=>{const a=Math.random()*6.28,v=2+Math.random()*6;return{x:w/2,y:h/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,s:5+Math.random()*9,r:Math.random()*6.28,vr:(Math.random()-.5)*.2,c:LC[Math.random()*LC.length|0],life:1}});
 (function st(){bx.clearRect(0,0,w,h);let alive=0;for(const p of P){if(p.life<=0)continue;alive++;p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.vx*=.985;p.r+=p.vr;p.life-=.012;bx.save();bx.globalAlpha=Math.max(0,p.life);bx.translate(p.x,p.y);bx.rotate(p.r);bx.fillStyle=p.c;bx.beginPath();bx.moveTo(-p.s,0);bx.quadraticCurveTo(0,-p.s*.7,p.s,0);bx.quadraticCurveTo(0,p.s*.7,-p.s,0);bx.fill();bx.restore()}if(alive)requestAnimationFrame(st)})()}
/* relieve en tarjetas (ratón) */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.addEventListener('pointermove',e=>{const c=e.target.closest('.card');$$('.card.tilt').forEach(x=>{if(x!==c){x.classList.remove('tilt');x.style.transform=''}});if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.classList.add('tilt');c.style.transform=`perspective(800px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-4px)`})}
})();
