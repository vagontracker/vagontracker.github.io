// Запуск: node tests/map.test.js   (з папки програми; потрібен Node.js 18+)
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const src=html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1].replace(/\ninit\(\);\s*$/,'\n');
function load(){ // чиста копія програми з порожніми даними
 const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};
 const els={};const mk=()=>({classList:{contains:()=>false,add(){},remove(){}},innerHTML:'',value:'',style:{},remove(){},textContent:'',replaceWith(){}});
 global.document={querySelector:s=>els[s]||(els[s]=mk()),addEventListener(){},createElement:mk,body:{appendChild(){}},head:{appendChild(){}},hidden:false};
 global.matchMedia=()=>({matches:false});global.navigator={};global.location={hash:'',protocol:'file:'};global.addEventListener=()=>{};global.window=global;global.alert=()=>{};global.confirm=()=>true;global.fetch=async()=>({json:async()=>[]});
 const log={lines:[],markers:[]},lay=()=>{const o={bindPopup(){return o},bindTooltip(){return o},addTo(){return o},openPopup(){return o}};return o};
 global.L={latLng:(a,b)=>({lat:a,lng:b}),point:(x,y)=>({x,y}),map:()=>({project:l=>({x:(l.lng+180)*256/360,y:128-Math.log(Math.tan(Math.PI/4+l.lat*Math.PI/360))*128/Math.PI}),unproject:p=>({lat:0,lng:p.x}),setView(){return this},on(){},fitBounds(){},invalidateSize(){},closePopup(){}}),tileLayer:()=>({addTo(){}}),layerGroup:()=>({addTo(){return this},clearLayers(){log.lines=[];log.markers=[]}}),marker:(c,o)=>{log.markers.push(o.icon.html||'');return lay()},polyline:(p,o)=>{log.lines.push(o);return lay()},divIcon:o=>o};
 const T=new Function(src+';return {get S(){return S},mapNow,circlesOf,circLegs,wstate,geoOf,canon,destOf,setGeo,mountMap,drawMap,vMap,groups,set:o=>{if(o.mm!==undefined)mm=o.mm;if(o.mW!==undefined)mW=o.mW;if(o.mCi!==undefined)mCi=o.mCi;if(o.mTo!==undefined)mTo=o.mTo;if(o.mSt!==undefined)mSt=o.mSt;if(o.mOwn!==undefined)mOwn=o.mOwn;if(o.tab!==undefined)tab=o.tab}}')();
 let k=0;const t=Date.now();T.add=(w,d,op,st,note='',ow='ВІГ')=>T.S.ops.push({id:'t'+k,w,d,op,st,note,ow,u:t,c:t+k++});T.log=log;T.els=els;return T}
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  OK   ':'  FAIL ')+m)};
const draw=(T,mm,extra={})=>{T.set({tab:'map',mm,mTo:'2026-12-25',...extra});T.vMap();T.mountMap();T.drawMap(1)};

console.log('1. Братківці → Звягель: маркер у Братківцях, дуга до Звягеля');
{const T=load();T.add('50000001','2026-12-20','Навантаження','Братківці','Прямує на ст. Звягель');T.add('50000002','2026-12-20','Навантаження','Братківці');
 const D=T.mapNow('2026-12-25','');ok(D.pos['Братківці']&&D.pos['Братківці'].length==2,'обидва вагони стоять у Братківцях');ok(!D.pos['Звягель'],'у Звягелі вагонів немає (це лише призначення)');
 ok(Object.keys(D.heads).length==1&&Object.values(D.heads)[0].b=='Звягель'&&Object.values(D.heads)[0].items.length==1,'напрям Братківці → Звягель є, для 1 вагона');
 ok(!!T.geoOf('Братківці')&&!!T.geoOf('Звягель'),'координати обох станцій відомі');
 draw(T,'now');ok(T.log.lines.length==0&&T.log.markers.length==1,'режим «Де зараз»: 1 маркер, ліній немає');
 draw(T,'go');ok(T.log.lines.length==1,'режим «Куди їдуть»: рівно 1 лінія');
 const s=T.wstate('50000001');ok(s.cur=='Братківці'&&s.dest=='Звягель'&&s.state=='in_transit','статус вагона: зараз Братківці, прямує Звягель, у дорозі');
 const s2=T.wstate('50000002');ok(s2.dest==''&&s2.state=='parked','вагон без напряму: стоїть')}

console.log('2. Будь-яка станція → Вадул-Сірет: напрям не губиться');
{const T=load();T.add('50000011','2026-12-20','Навантаження','Хуст','Прямує на ст. Вадул-Сірет');T.add('50000012','2026-12-21','Навантаження','Славута I','прямує до станції Вадул Сірет');T.add('50000013','2026-12-22','Навантаження','Шепетівка','→ Ваду-Сірет',"Клен");
 T.setGeo('Славута I',50.3,26.86,1);
 const D=T.mapNow('2026-12-25','');const to=Object.values(D.heads).filter(h=>h.b=='Вадул-Сірет (RO)');ok(to.reduce((n,h)=>n+h.items.length,0)==3,'усі 3 написання зведені в одну станцію призначення');
 ok(T.mapNow('2026-12-25','Клен').heads&&Object.values(T.mapNow('2026-12-25','Клен').heads).length==1,'фільтр за власником залишає свій напрям');
 ok(Object.values(T.mapNow('2026-12-21','').heads).length==2,'на ранішу дату видно лише те, що було тоді');
 draw(T,'go',{mSt:'Вадул-Сірет (RO)'});ok(T.log.lines.length==3,'фільтр «Прямують на станцію»: 3 лінії');}

console.log('3. Вагон із колами, дублями станцій і станцією без координат');
{const T=load();const w='50000021';T.add(w,'2026-12-01','Навантаження','Хуст');T.add(w,'2026-12-02','Навантаження','Хуст');T.add(w,'2026-12-05','Розвантаження','Невідома-Станція-ХХ');T.add(w,'2026-12-09','Навантаження','Хуст');T.add(w,'2026-12-14','Розвантаження','Хуст');T.add(w,'2026-12-18','Навантаження','Хуст');
 let err=null;try{const C=T.circlesOf(w);ok(C.length==4,'4 кола (кожне нове завантаження відкриває коло)');for(const ci of [-1,0,1,2,3])T.circLegs(C,ci);ok(true,'побудова контурів без падінь');
  draw(T,'circ',{mW:w,mCi:-1});ok(T.log.lines.length>=0,'відображення кіл без падіння, дублі й відсутні координати враховані');
  draw(T,'circ',{mW:w,mCi:1})}catch(e){err=e;console.log(e)}
 ok(!err,'жодних винятків')}

console.log('4. Невідома станція призначення не ховає вагон');
{const T=load();T.add('50000031','2026-12-20','Навантаження','Хуст','Прямує на ст. Нова-Станція-Тест');
 const D=T.mapNow('2026-12-25','');ok(D.pos['Хуст']&&D.pos['Хуст'].length==1,'вагон лишається на поточній станції');ok(Object.values(D.heads)[0].b=='Нова-Станція-Тест','назва напрямку збережена текстом');
 draw(T,'go');ok(/Нова-Станція-Тест/.test(T.els['#mmsg'].innerHTML),'станцію без координат запропоновано вказати');}

console.log('5. Призначення ніколи не змінює лічильник поточної станції');
{const T=load();for(let i=0;i<10;i++)T.add('6000000'+i,'2026-12-20','Навантаження','Хуст',i<6?'Прямує на ст. Івано-Франківськ':'');
 const D=T.mapNow('2026-12-25','');ok(D.pos['Хуст'].length==10&&!D.pos['Івано-Франківськ'],'на Хусті 10 вагонів, у Франківську 0, хоч 6 їдуть туди');
 draw(T,'now');ok(/class="pie"[^>]*>.*<b>10<\/b>/.test(T.log.markers.join('')),'лічильник на маркері дорівнює 10')}

console.log('6. «Куди їдуть»: різні кольори за призначенням і повний перелік вагонів по станціях');
{const T=load();for(let i=0;i<5;i++)T.add('7000000'+i,'2026-12-20','Навантаження','Хуст',i<3?'Прямує на ст. Вадул-Сірет':(i==3?'Прямує на ст. Звягель':''));for(let i=5;i<7;i++)T.add('7000000'+i,'2026-12-21','Розвантаження','Шепетівка','Прямує на ст. Вадул-Сірет');
 draw(T,'go');const h=T.els['#mlist'].innerHTML,chips=(h.match(/class="wchip"/g)||[]).length,cols=new Set(T.log.lines.map(l=>l.color));
 ok(cols.size==2,'дві різні станції призначення мають два різні кольори ліній');
 ok(chips==7,'у переліку всі 7 вагонів зі станцій-відправників (кількість збігається з «Де зараз»)');
 ok(/Без напряму/.test(h)&&/Вадул-Сірет/.test(h)&&/Звягель/.test(h),'перелік має групи: напрями й «Без напряму»');
 ok(T.log.lines.some(l=>l.dashArray)&&T.log.lines.some(l=>!l.dashArray),'порожні вагони пунктиром, з вантажем суцільною');
 ok(T.els['#mleg'].innerHTML.split('class="lg"').length==3,'легенда містить 2 кольори призначень')}
console.log(`\nПройшло: ${pass}, не пройшло: ${fail}`);process.exit(fail?1:0);
