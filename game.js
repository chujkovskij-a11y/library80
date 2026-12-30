const requests=[
 {name:'Студент',title:'1984',author:'Джордж Оруэлл',section:'classic',coat:'#536b8e',hair:'#392d28',line:'Здравствуйте! Мне нужен «1984» Оруэлла. Все обсуждают эту книгу.'},
 {name:'Читательница',title:'Если все кошки в мире исчезнут',author:'Гэнки Кавамура',section:'modern',coat:'#aa6e81',hair:'#a46f45',line:'У вас есть «Если все кошки в мире исчезнут»? Очень хочу прочитать!'},
 {name:'Пенсионер',title:'Мастер и Маргарита',author:'Михаил Булгаков',section:'classic',coat:'#7d8764',hair:'#c9c4b8',line:'Добрый день! Хотелось бы перечитать «Мастера и Маргариту».'},
 {name:'Девушка',title:'Отрезать тень',author:'Катя Качур',section:'new',coat:'#9a6f9c',hair:'#654134',line:'Подскажите, уже появилась новинка Кати Качур «Отрезать тень»?'},
 {name:'Учительница',title:'Грозовой перевал',author:'Эмили Бронте',section:'classic',coat:'#b17c4d',hair:'#866452',line:'Можно взять «Грозовой перевал» Эмили Бронте? После фильма захотелось прочитать роман.'},
 {name:'Молодой читатель',title:'Луна и Плут',author:'Рейчел Гиллиг',section:'new',coat:'#5f8c88',hair:'#54463d',line:'Здравствуйте, ищу свежую книгу «Луна и Плут» Рейчел Гиллиг.'},
 {name:'Посетительница',title:'Бабушка сказала сидеть тихо',author:'Настасья Реньжина',section:'modern',coat:'#a85454',hair:'#503a31',line:'Мне посоветовали «Бабушка сказала сидеть тихо». Можно взять почитать?'},
 {name:'Школьница',title:'Преступление и наказание',author:'Фёдор Достоевский',section:'classic',coat:'#6d91a4',hair:'#ae7849',line:'Мне задали «Преступление и наказание». Поможете найти?'}
];
let avatar='girl',quizOpen=false
let storeGame
try{storeGame=window.localStorage}catch{}
function loadGame(){try{return JSON.parse(storeGame.getItem('winter80-school'))||{}}catch{return {}}}
const $=s=>document.querySelector(s),c=$('canvas'),g=c.getContext('2d'),panel=$('article'),foot=$('footer')
c.width=2200;c.height=1240;g.scale(2,2)
let room=1,outside=1,x=490,y=402,goal=null,keys={},face=1,muted=false,walk=0,scale,cam,topY,near,ready=false
let state=loadGame()
const initial={lights:0,photo:0,served:0,q:0,ticket:0,cat:0,found:[],trip:0,order:0,mysteryStage:0,catStage:0,sausage:false,quizScore:0,quizIndex:0,quizStarted:false,quizDone:false}
state={...initial,...state}
let {mysteryStage,catStage,sausage,quizScore,quizIndex,quizStarted,quizDone}=state
function save(){Object.assign(state,{mysteryStage,catStage,sausage,quizScore,quizIndex,quizStarted,quizDone});try{storeGame?.setItem("winter80-school",JSON.stringify(state))}catch{}}
function updateHUD(){save()}
function askChoice(name,msg,opts,cb){say(name,msg,opts.map((o,i)=>[o,()=>cb(i)]))}

function play(){if(!muted)window.playTheme?.()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function hide(){panel.hidden=true;foot.hidden=false}
function say(name,line,options=[['Продолжить',hide]]){
goal=null;keys={};panel.hidden=false;foot.hidden=true;panel.innerHTML='<h2>'+name+'</h2><p>'+line+'</p>'
for(let [label,fn] of options){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{hide();fn();save()};panel.append(b)}
}
function cat(){if(state.cat===2){state.cat=3;say('Гастингс','Мур-р! Гастингс доел угощение и побежал греться в библиотеку.')}else if(state.cat===3)say('Гастингс','Мур-р-р…');else{state.cat=1;say('Я','Гастингс, ты как тут оказался? На столе в библиотеке остался пакетик корма. Сейчас принесу!')}}
function ticket(){state.ticket=outside?1:2;say('Читательский билет',outside?'На снегу лежит чей-то билет. Отнесу его к стойке в библиотеке.':'Билет в бюро находок. Хозяин уже звонил и скоро его заберёт!')}
function act(a){if(a){goal=null;a.fn();save()}}
addEventListener('keydown',e=>{if(quizOpen||!$('#evening').hidden||e.repeat||e.target.closest?.('button')&&['Space','Enter'].includes(e.code))return;play();let k=e.code;if(k==='Escape')return hide();if(!panel.hidden){if(['Space','Enter','KeyE'].includes(k)&&panel.querySelectorAll('button').length===1){e.preventDefault();hide()}return}
if(['Space','Enter','KeyE'].includes(k)){e.preventDefault();act(near)}else if(k==='KeyM')floorPlan();else if(k==='KeyJ')journal();else{keys[k]=true;goal=null}})
onkeyup=e=>delete keys[e.code];onblur=()=>keys={}
let sprites=['hall.webp','street.webp','people.png','corridor.webp','kids.webp','dance.webp','staff.webp','boy.webp','visitors.png','readers.png','bus.png','girl.webp','team.webp','duo.webp'].map(src=>{let i=new Image;i.src=src;return i})
let stride=0; let objs=[],hover,mouse,prev=0
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function hit(m){if(outside&&Math.abs(m.x-231)<72&&m.y>=255&&m.y<=351)return objs.find(a=>a.fn===hours);let direct=objs.find(a=>Math.hypot(a.x-m.x,a.y-a.h-18-m.y)<21);if(direct)return direct;if(room===0&&Math.abs(m.x-655)<42&&m.y>20&&m.y<217)return objs[0];if(outside&&m.y>152&&m.y<310&&Math.abs(m.x-416)<41)return objs[0];if(outside&&m.x>817&&m.y>287&&m.y<432)return objs[2];if(room===3){
 if(m.x>317&&m.x<404&&m.y>307&&m.y<449)return objs.find(a=>a.fn===desk)
 const rects=[[0,80,70,260,0],[315,20,408,166,1],[695,25,790,166,2],[1020,80,1100,260,3],[450,12,570,183,5],[596,45,672,178,6],[230,360,344,600,8],[345,325,455,539,7]]
 for(const [l,t,r,b,id] of rects)if(m.x>=l&&m.x<=r&&m.y>=t&&m.y<=b)return objs[id]
 }
 let staff=objs.find(a=>a.id>=12&&Math.abs(m.x-a.x)<35&&m.y>a.y-a.h-8&&m.y<a.y+8);if(staff)return staff
 if(room===4&&m.y>32&&m.y<217&&m.x>420&&m.x<727)return objs.find(a=>a.fn===photo)
 if(room===4&&m.y>44&&m.y<193&&m.x>801&&m.x<997)return objs.find(a=>a.fn===quizAction)
 return objs.find(a=>Math.hypot(a.x-m.x,a.y-a.h-17-m.y)<30||(a===hover||a===near||a.id>=12||a.fn===desk||[tree,photo].includes(a.fn)||'↑↓↗↖'.includes(a.symbol))&&Math.abs(m.x-a.x)<67&&Math.abs(m.y-a.y+a.h+51)<13||Math.abs(m.x-a.x)<30&&m.y<a.y+13&&m.y>a.y-a.h-10)}
function point(e){let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}}
c.onpointermove=e=>mouse=point(e);c.onpointerleave=()=>mouse=null
c.onpointerdown=e=>{play();if(!panel.hidden)return; mouse=null;let m=point(e),a=hit(m);goal=a?{...a}:clamp(m.x,m.y)}
function ellipse(X,Y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(X,Y,w,h,0,0,7);g.fill()}
function drawPerson({x:X,y:Y,id,h},t){
let [l,r]=[[120,530],[585,1045],[1130,1580],[1670,2080]][id>=4?0:id],w=h*(r-l)/724
ellipse(X,Y,22,7,'#30162666')
if(!id){g.strokeStyle='#ffe590';g.lineWidth=1.6;ellipse(X,Y,29,10,'#ffc03d40');g.stroke()}
g.save();g.translate(X,Y);g.scale(id===0?face:id===2?-1:1,1)
if(!id){
 const img=sprites[avatar==='boy'?7:11],fw=img.width/4,fh=img.height
 const phase=walk?[0,1,2,3][Math.floor(stride/16)%4]:0
 let height=h+(walk?2*Math.sin(stride*Math.PI/16):Math.sin(t*2)*1.3),width=height*fw/fh
 g.drawImage(img,phase*fw,0,fw,fh,-width/2,-height,width,height)
 g.restore();return
}
if(id>=4){
let index=id
let [sheet,sx,sy,sw,sh]=frames[index],height=h+(walk&&!id?Math.sin(stride*Math.PI/17)*1.8:Math.sin(t*2+id))
let width=height*sw/sh,offset=id===0?[0,-2,0,-2][index]:0
g.drawImage(sprites[sheet],sx,sy,sw,sh,offset-width/2,-height,width,height)
g.restore();return
}

g.drawImage(sprites[2],l,0,r-l,724,-w/2,-h,w,h+Math.sin(3*t+id)*1.3);g.restore()
}
function pin(a,t){if(a.fn===hours)return;
let selected=a===hover||near===a
g.save();g.translate(a.x,a.y-a.h-18+3*Math.sin(3*t+a.x));g.rotate(Math.PI/4);g.shadowColor='#54250c';g.shadowBlur=12;g.fillStyle=selected?'#ffd683':'#172737';g.strokeStyle='#ffdf90';g.lineWidth=1.6;g.fillRect(-11,-11,22,22);g.strokeRect(-11,-11,22,22);g.rotate(-Math.PI/4);g.fillStyle=selected?'#172737':'#ffe2a1';g.font='bold 18px Georgia';g.textAlign='center';g.fillText(a.symbol,0,6);g.restore()
if(a.fn===quizAction||a.label==='Постамат'||a.id>=12||a.fn===desk||a.label==='Витрина'||a.label==='Ёлка'||a.label==='Фотозона'||a.label==='Остановка'||a.symbol==='↗'||a.symbol==='↓'||a.symbol==='↖'||a.symbol==='↑'||a===hover||a===near){
g.save();g.font='bold 13px Georgia';g.textAlign='center';let w=g.measureText(a.label).width+20,Y=a.y-a.h-62
g.fillStyle='#132335ed';g.strokeStyle='#f5c577';g.beginPath();g.roundRect(a.x-w/2,Y,w,23,9);g.fill();g.stroke();g.fillStyle='#ffe6ac';g.fillText(a.label,a.x,Y+16);g.restore()}
}
function frame(ms){if(quizOpen||!$("#evening").hidden)return;
let t=ms/1000,dt=Math.min(.12,t-prev);prev=t;objs=[]
let add=(x,y,label,symbol,fn,id=-1,h=0)=>objs.push({x,y,label,symbol,fn,id,h})
populate(add,t)
if(panel.hidden){
let dx=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),dy=(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
if(goal){dx=goal.x-x;dy=goal.y-y;
if(room===3&&((y>284&&goal.y<=284)||(goal.y>284&&y<=284))){dx=558-x;dy=268-y;if(y<=284&&x>507&&x<648){dx=goal.x-x;dy=goal.y-y}}
if(Math.hypot(goal.x-x,goal.y-y)<(goal.fn?43:6)){let a=goal;goal=null;dx=dy=0;if(a.fn){act(a);return requestAnimationFrame(frame)}}}
let d=Math.hypot(dx,dy);let X0=x,Y0=y;if(d){if(Math.abs(dx)>1e-3)face=Math.sign(dx);({x,y}=clamp(x+dx/d*dt*190,y+dy/d*dt*190))}
walk=Math.hypot(x-X0,y-Y0);stride+=walk
}else walk=0
scale=Math.min(Math.max(innerWidth/1100,innerHeight/620),innerWidth/((outside||room===3)&&innerWidth>750?1100:715),innerHeight/(outside?612:555))
cam=Math.max(Math.min(0,innerWidth-1100*scale),Math.min(0,innerWidth/2-x*scale))
if(innerWidth>1100*scale)cam=(innerWidth-1100*scale)/2
topY=(innerHeight-620*scale)/2
Object.assign(c.style,{width:1100*scale+'px',height:620*scale+'px',left:cam+'px',top:topY+'px'})
hover=mouse&&hit(mouse);near=objs.filter(a=>dist(a,{x,y})<78).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
g.drawImage(sprites[room],0,0,1100,620)
if(outside){signboard();bus(t)}
if(room===3){
 g.save();g.beginPath();g.moveTo(306,295);g.lineTo(420,295);g.lineTo(420,359);g.lineTo(366,359);g.lineTo(366,400);g.lineTo(354,420);g.lineTo(340,424);g.lineTo(340,388);g.lineTo(306,388);g.closePath();g.clip()
 drawPerson({x:354,y:433,id:18,h:115},t);g.restore()
}
for(let a of objs)if(a.label==='Забытая книга'||a.label==='Роман Жюля Верна'){g.save();g.translate(a.x,a.y+5);g.rotate(-.36);g.scale(1,.72);g.shadowColor='#200e17';g.shadowBlur=8;g.fillStyle='#521f2d';g.fillRect(-14,-8,28,21);g.shadowBlur=0;g.fillStyle='#ffebbf';g.fillRect(-12,7,25,4);g.fillStyle= a.x<400?'#25636a':'#912f34';g.fillRect(-14,-12,28,20);g.strokeStyle='#ffda84';g.strokeRect(-9,-9,20,14);g.fillStyle='#ffda84';g.fillRect(-5,-4,12,2);g.restore()}
if(goal)ellipse(goal.x,goal.y,12,5,'#ffec9bc0')
;[...objs.filter(a=>a.id>=0),{x,y,id:0,h:83+y*.066}].sort((a,b)=>a.y-b.y).forEach(a=>drawPerson(a,t))
if(room===3)garland(t);if(room===4)fire(t)
if(outside)for(let i=0;i<230;i++)ellipse((i*227+14*Math.sin(i+t))%1100,(i*151+t*30*(1+i%3))%620,1+i%2,1+i%2,'#ffffffaa')
objs.forEach(a=>pin(a,t))
let hint=hover?'✦　'+hover.label:near?'<b>E</b>　'+near.label:innerWidth<780?'Коснись пола или золотой метки':'<b>WASD</b>　Ходить　　 <b>E</b>　Действие　　 <b>Клик</b>　Подойти'
if(!hover&&!near&&state.order)hint=(state.order===1?'Найти · '+sections[requests[state.served].section][2]:'Выдать · '+requests[state.served].title)
if(foot.innerHTML!==hint)foot.innerHTML=hint;requestAnimationFrame(frame)
}
let decoded=0
Promise.all(sprites.map(i=>i.decode().then(()=>{foot.textContent='Загружаем библиотеку · '+(++decoded)+' из '+sprites.length}))).then(()=>{ready=true;if($("#evening").hidden)requestAnimationFrame(frame)}).catch(()=>foot.textContent='Не удалось загрузить рисунки. Обнови страницу.')
// Lower contour of the furniture, in scene coordinates
const bounds={
0:[[115,440],[178,370],[468,370],[508,232],[688,212],[744,245],[856,295],[992,359]],
1:[[183,311],[790,311]],
3:[[203,478],[294,414],[348,371],[352,225],[501,217],[825,216],[911,244],[996,362]],
4:[[75,408],[346,374],[384,236],[725,229],[806,327],[1021,326]],
5:[[100,339],[341,252],[895,241],[991,377]],
6:[[157,371],[225,293],[310,291],[365,345],[561,345],[649,299],[837,301],[929,430]]
}
function clamp(X,Y){
 if(room===3){
   if(Y<=284)return {x:Math.max(82,Math.min(1012,X)),y:Math.max(177,Y)}
   const l=Y>535?433:493
   if((X<l||X>661)&&y<=284)return {x:Math.max(82,Math.min(1012,X)),y:284}
   return {x:Math.max(l,Math.min(661,X)),y:Math.min(560,Y)}
 }
 const line=bounds[room]
 X=Math.max(line[0][0],Math.min(line[line.length-1][0],X))
 const i=line.findIndex(([u],i)=>i&&u>=X)
 const [a,b]=line[i-1],[u,v]=line[i]
 return {x:X,y:Math.max(b+(X-a)*(v-b)/(u-a),Math.min(Y,outside?424:553))}
}
let transitStart
function bus(t){
 if(transitStart===undefined)transitStart=t
 const clock=t-transitStart,n=Math.floor(clock/15)%6,f=clock%15
 // 5 s approach with braking, 6 s dwell, 4 s acceleration
 const X=f<5?764-1060*(1-f/5)**2:f<11?764:764+380*((f-11)/4)**2
 g.save();g.translate(X,472)
 ellipse(133,84,129,6,'#0d0c1c9c')
 g.drawImage(sprites[10],0,0,264,86)
 g.fillStyle='#141621';g.fillRect(204,24,32,9)
 g.fillStyle='#ffcf58';g.font='bold 10px monospace';g.textAlign='center';g.fillText(['214','257','664','674','702','776'][n],220,32);g.restore()
}
function mysteryAction(){
 if(mysteryStage===4){say('Елена Александровна','Спасибо! Я уже отложила роман для читателя.');return;}
 if(mysteryStage===3){mysteryStage=4;updateHUD();say('Елена Александровна','Вот она! Жюль Верн, «Дети капитана Гранта»! Спасибо за помощь!');return;}
 if(mysteryStage===2){say('Елена Александровна','Да, это она! Посмотрите на полке приключений в детском зале.');return;}
 if(mysteryStage===0){askChoice('Елена Александровна','Читатель оставил записку. «Синяя обложка, путешествие, какое-то письмо…» Что у него спросить, чтобы найти книгу?', ['Герои были детьми?','Сколько стоила книга?','Какой шрифт на обложке?'],i=>{if(i===0){mysteryStage=1;clueTwo();}else say('Елена Александровна','Лучше спросить про самих героев. Попробуем?');});return;}
 clueTwo();
}
function clueTwo(){askChoice('Елена Александровна','Да! Двое детей ищут пропавшего отца. В бутылке нашли послание, а поиски идут почти через весь мир. Как называется роман?', ['«Дети капитана Гранта»','«Остров сокровищ»','«Робинзон Крузо»'],i=>{if(i===0){mysteryStage=2;updateHUD();say('Я','Должно быть, это «Дети капитана Гранта» Жюля Верна. Найду на полке приключений в детском зале.');}else say('Елена Александровна','Нет, кажется, в той книге как раз дети ищут своего отца. Попробуем ещё раз?');});}
function mysteryBook(){mysteryStage=3;updateHUD();say('Я','Вот и «Дети капитана Гранта»! Отнесу Елене Александровне в холл.');}
function catAction(){
 if(catStage===3){say('Гастингс','Мур-р. Докторская колбаса была защищена успешно.');return;}
 if(catStage===0){catStage=1;updateHUD();say('Я','Гастингс?! Он спрятался за стеллажом… и побежал к красным стульям.');return;}
 if(catStage===2&&!sausage)return say('Я','Он у стола. Возьму колбасу на кухне слева.')
 if(catStage===1){catStage=2;updateHUD();say('Я','Гастингс опять ускользнул в служебную комнату. Нужно найти что-нибудь вкусное. Кажется, на кухне есть колбаса.');return;}
 catStage=3;sausage=false;updateHUD();say('Гастингс','Мяу! Докторская? Я как раз защитил докторскую. Осталось только защитить бутерброд.');}
function sausageAction(){if(catStage===3||sausage)return;sausage=true;updateHUD();say('Я','Вот маленький кусочек колбасы. Гастингс точно не устоит!');}
function quizAction(){
 if(quizOpen)return
 $('#return').textContent=room===4?'← В детский зал':'← В игру';quizOpen=true;keys={};goal=near=mouse=null
 $('main').inert=true;$('#quiz').hidden=false
 if(!$('#questions').hasAttribute('srcdoc'))$('#questions').srcdoc=quizPage
 else $('#questions').focus()
}
window.closeQuiz=()=>{
 if(!quizOpen)return
 quizOpen=false;$('#quiz').hidden=true;$('main').inert=false;keys={};prev=performance.now()/1000
 requestAnimationFrame(frame)
}
window.trackQuiz=(count,score)=>{
 quizIndex=count;quizScore=score;quizStarted=count>0;quizDone=count===100;save()
}
$('#return').onclick=window.closeQuiz
function finishedQuests(){return Number(mysteryStage===4)+Number(catStage===3)+Number(quizDone)+Number(state.lights===3)+Number(state.photo===3);}
const rooms=['Абонемент','Челябинская улица','','Холл','Детский зал','Танцевальный уголок','Служебная комната']
const sections={classic:[508,237,'Классика'],modern:[833,294,'Популярная проза'],new:[950,355,'Новинки']}
const books=['Маленький принц','Приключения Шерлока Холмса','Муми-тролли']
function change(n){
mouse=near=goal=null;keys={};let old=room;room=n;outside=n===1
x=outside?410:550;y=outside?373:n===3?(old===1?474:307):n===0?315:441
$('#place').textContent=rooms[n]
if(n!==1&&old===1&&state.trip===1){state.trip=2;say('Я','Как хорошо дома, среди книг! '+(state.found.length===3?'Все потерянные книги уже на месте.':'Надо проверить, не осталось ли забытых книг.'))}
}
function journal(){
let s=state,a=requests[s.served],line=(ok,v)=>(ok?'✓ ':'◇ ')+v
say('Зимняя смена · '+finishedQuests()+'/5',[
line(s.lights===3,['Холл · осмотри ёлку','Детский зал · узнай порядок цветов','Холл · настрой гирлянду','Огни на ёлке'][s.lights]),
line(s.photo===3,['Детский зал · подойди к Анастасии Александровне','Служебная · спроси Елену Павловну о плёнке','Детский зал · сделай снимок','Зимняя открытка'][s.photo]),
line(mysteryStage===4,['Холл · подойди к Елене Александровне','Холл · разгадай описание','Детский зал · найди роман Жюля Верна','Холл · отдай роман Елене Александровне','Книга по описанию'][mysteryStage]),
line(catStage===3,['Детский зал · разыщи Гастингса','Детский зал · ищи у красных стульев',sausage?'Служебная · угости Гастингса':'Служебная · найди колбасу','Гастингс и докторская'][catStage]),
line(quizDone,'Детский зал · квиз Анны Павловны '+quizIndex+'/100, баллов '+quizScore),
'<b>Дела библиотеки</b>',
line(s.danced,'Танцы · повтори движения с Ниной Васильевной'),
line(s.served===8,'Читатели · '+s.served+'/8 '+(s.order?' · '+(s.order===1?sections[a.section][2]:'Выдай книгу')+' «'+a.title+'»':'')),
line(s.found.length===3,'Абонемент · помоги Елене Олеговне собрать книги '+s.found.length+'/3'),
line(s.trip===2,['Осмотри остановку','Вернись с остановки','Прогулка к остановке'][s.trip]),
line(s.ticket===2,['Найди читательский билет на улице','Верни билет на кафедру в холле','Билет возвращён'][s.ticket]),
line(s.cat===3,[catStage===3?'Найди кота на улице':'Прогулка с котом · после докторской','Возьми корм в абонементе','Принеси корм на улицу','Кот вернулся с прогулки'][s.cat])
].join('<br>'),[['К игре',hide],['Литературный квиз',quizAction],['Новая смена',()=>say('Начать сначала?','Результаты квиза и задания этой смены будут сброшены.',[['Отмена',hide],['Начать',()=>{state={...initial,found:[]};mysteryStage=catStage=quizIndex=quizScore=0;quizDone=quizStarted=sausage=false;state.quizScore=state.quizIndex=0;try{storeGame?.removeItem('school-quiz-v2')}catch{};$('#questions').removeAttribute('srcdoc');change(1)}]])]])
}
function reader(){let a=requests[state.served]
if(state.order===2){state.order=0;state.served++;return say(a.name,'Спасибо! Именно «'+a.title+'». До свидания!')}
state.order=1;say(a.name,a.line+'<br><br>Отдел «'+sections[a.section][2]+'».')}
function take(){let a=requests[state.served];state.order=2;say('Я','«'+a.title+'» — '+a.author+'. Теперь отнесу книгу читателю.')}
function findBook(i){state.found.push(i);say('Я','Вот и «'+books[i]+'»! '+(state.found.length===3?'Все три книги на месте.':'Осталось найти ещё '+(3-state.found.length)+'.'))}
function populate(add,t){
let door=(X,Y,n,arrow='↑')=>add(X,Y,rooms[n],arrow,()=>change(n))
if(room===0){
door(653,224,3)
if(state.served%2===0&&state.served!==6)add(792,386,'У кресла','…',()=>say('Нина','Я зашла на пять минут, а уже дочитала до середины. Можно посидеть ещё немного?'),10,98)
else if(state.served%2)add(365,412,'У стойки','…',()=>say('Илья','Пока жду друга, выбираю книгу для зимних каникул. Что-нибудь с путешествиями.'),4,104)
if(state.served<8){
let girl=state.served%2
add(girl?792:365,girl?386:412,state.order===2?'Выдать книгу':'Читатель','!',reader,[4,5,1,7,8,9,10,11][state.served],state.served===7?89:107)
if(state.order===1){let [X,Y,title]=sections[requests[state.served].section];add(X,Y,title,'✦',take)}
}
;[[240,498],[638,405],[888,480]].forEach(([X,Y],i)=>{if(!state.found.includes(i))add(X,Y,'Забытая книга','✦',()=>findBook(i))})
if(state.cat===1)add(145,427,'Взять корм','✦',()=>{state.cat=2;say('Я','Вот и корм! Скорее на остановку.')})
add(276,405,'Елена Олеговна',state.found.length===3?'♥':'!',()=>say('Елена Олеговна',state.found.length===3?'Спасибо! Все три книги на месте. Теперь поможем читателям с заказами.':'Помоги собрать три забытые книги в абонементе. На полу они отмечены звёздочками.'),14,112)
}
if(room===1){
door(417,310,3,'↑');add(231,342,'Режим работы','i',hours)
add(789,380,'Остановка','i',()=>{state.trip=Math.max(1,state.trip);say('Остановка «Библиотека»','Автобусы 214, 257, 664, 674, 702 и 776. Пора возвращаться в тепло.')})
add(619,340,'Прохожий','…',()=>say('Прохожий','Добрый день! В библиотеке сегодня тепло? Скоро зайду за книгой.'),1,106)
if(state.cat!==3&&(catStage===3||state.cat>0))add(684,414,'Гастингс','!',cat,3,72)
if(!state.ticket)add(329,413,'Поднять билет','✦',ticket)
}
if(room===3){
door(103,235,5,'↖');door(364,190,6);door(744,190,0);door(1000,235,4,'↗');door(557,556,1,'↓')
add(treeX,treeY,'Ёлка','✧',tree)
add(634,210,'Постамат','i',locker)
add(497,420,'Елена Александровна',state.ticket===1||mysteryStage===3||!mysteryStage?'!':'i',desk)
add(452,554,'Витрина','i',displayCase)

}
if(room===5){
 add(835,339,'Нина Васильевна','♫',()=>routine(),15,112)
 add(310,368,'Евгения Викторовна','♫',rehearse,16,112)
}
if(room===6)add(424,369,'Чайная пауза','♡',tea)
if(room===4)add(376,442,'Юная читательница','…',()=>say('Маша','Если бы у меня был свой кит, я бы читала ему вслух «Конька-Горбунка». Интересно, он бы узнал своего родственника?'),11,87)
if(room===4)add(boothX,boothY,'Фотозона','◉',photo)
if(room===4)add(905,482,'Участник квиза','…',()=>say('Миша','У меня своя стратегия. Если в вопросе есть врач и писатель, первым делом вспоминаю Чехова.'),9,105)
if(room===6)add(672,348,'Елена Павловна','…',()=>say('Елена Павловна',state.photo===1?'Запасная плёнка справа от окна, за формулярами. Отнеси её Анастасии Александровне в детский зал.':catStage===2&&!sausage?'Гастингс спрятался под столом. На кухне слева есть кусочек докторской.':'Чай уже заварился! Садись за стол, пока он горячий.',[['Выпить чаю',tea],['Спасибо',hide]]),17,108)
if(room===4&&state.lights===1)add(216,389,'Бумажная цепочка','✧',chain)
if(room===6&&state.photo===1)add(901,405,'Фотоплёнка','✦',film)
if(room>=4)door(550,530,3,'↓')
if(room===4&&mysteryStage===2)add(104,438,'Роман Жюля Верна','✦',mysteryBook)
if(room===4){
 add(736,371,'Анна Павловна','?',quizAction,12,116)
 add(421,345,'Анастасия Александровна','◉',photo,13,110)
}
if(room===6&&!sausage&&catStage===2)add(189,344,'Докторская','✦',sausageAction)
if((catStage!==3||state.cat===3)&&room===[4,4,6,6][catStage])add(room===6?573:catStage===0?269:949,room===6?419:catStage===0?489:348,sausage?'Угостить кота':'Гастингс',catStage===3?'♥':'!',catAction,3,76)
}
function chain(){
state.lights=2
say('Бумажная цепочка','На каждом колечке нарисован свой огонёк. Сначала рубин, за ним изумруд, последним — сапфир. Попробую повторить этот узор на ёлке.')
}
function tree(){
if(state.lights===3)return say('Огни на ёлке','Гирлянда переливается тремя цветами. На нижней ветке блестит крошечная книжка.')
if(state.lights<2){state.lights=1;return say('Огни на ёлке','У гирлянды сбилась праздничная программа. Ребята из детского зала сделали бумажную цепочку с подсказкой. Поищу её у столиков слева.')}
colors([])
}
function colors(seq){
let names=['Красный','Зелёный','Синий']
if(seq.length===3){
if(seq.join('')==='012'){state.lights=3;return say('Огни на ёлке','Получилось! От нижних веток до самой звезды побежали разноцветные огоньки.')}
return say('Огни на ёлке','Лампочки мигнули и погасли. Вспомни порядок камней.',[['Ещё раз',()=>colors([])],['Позже',hide]])}
say('Огни на ёлке','Рубин, изумруд, сапфир. Выбери цвета по порядку.<br><b>'+seq.map(i=>names[i]).join(' → ')+'</b>',names.map((n,i)=>[n,()=>colors([...seq,i])]).concat([['Позже',hide]]))
}
function film(){state.photo=2;say('Служебная комната','За стопкой формуляров нашлась последняя кассета. Теперь можно вернуться в фотозону у камина.')}
function photo(){
if(state.photo<2){state.photo=1;return say('Анастасия Александровна','Хочешь зимнюю открытку? В фотоаппарате закончилась плёнка. Загляни к Елене Павловне в служебную комнату за запасной кассетой.')}
say('Анастасия Александровна','Кого позовём в кадр?', [['Только я',()=>snapshot(false)],['С Гастингсом',()=>snapshot(true)],['Позже',hide]])
}
function snapshot(withCat){
const card=document.createElement('canvas');card.width=1080;card.height=1080
const p=card.getContext('2d'),bg=sprites[4]
p.fillStyle='#fff1d1';p.fillRect(0,0,1080,1080)
p.drawImage(bg,392*bg.width/1100,12*bg.height/620,363*bg.width/1100,308*bg.height/620,30,30,1020,866)
p.shadowColor='#23152488';p.shadowBlur=17;p.shadowOffsetY=8
const child=sprites[avatar==='boy'?7:11],width=child.width/4*530/child.height;p.drawImage(child,0,0,child.width/4,child.height,(withCat?430:540)-width/2,338,width,530)
if(withCat)p.drawImage(sprites[2],1670,0,410,724,564,450,242,427)
p.shadowBlur=p.shadowOffsetY=0;p.fillStyle='#772c26';p.textAlign='center';p.font='italic 62px Georgia';p.fillText('С Новым годом!',540,980)
p.font='29px Georgia';p.fillText('Библиотека №80   ✦   Ивановское',540,1037)
state.photo=3
say('Зимняя открытка','',[['Сохранить PNG',()=>{let link=document.createElement('a');link.download='Библиотека №80.png';link.href=card.toDataURL();link.click()}],['Переснять',photo],['Готово',hide]])
card.style.cssText='display:block;margin:auto;width:min(100%,45vh);height:auto'
panel.querySelector('p').append(card)
}
const treeX=518,treeY=206,boothX=572,boothY=238
const strands=[[[496,57],[517,69],[531,50]],[[486,84],[518,101],[542,79]],[[481,111],[505,123],[554,101]],[[468,141],[510,158],[560,132]]]
function fire(t){
 g.save();g.globalCompositeOperation='lighter'
 const r=g.createRadialGradient(608,152,1,608,152,58)
 r.addColorStop(0,'#ff892c');r.addColorStop(1,'#ff561000');g.fillStyle=r;g.globalAlpha=.28+.07*Math.sin(6*t)+.05*Math.sin(12.6*t)
 g.fillRect(562,109,116,116);g.restore()
}
function garland(t){
g.save();g.globalCompositeOperation='lighter'
strands.forEach(([[a,b],[m,n],[u,v]],j)=>{
let N=6+j*4
for(let k=0;k<N;k++){
let q=k/N,r=1-q,X=r*r*a+2*r*q*m+q*q*u,Y=r*r*b+2*r*q*n+q*q*v
let hue=state.lights===3?['#ff4242','#22db74','#478aff'][(k+j)%3]:'#ffbf47'
g.globalAlpha=.5+.45*Math.sin(t*3-k*.83+j)
ellipse(X,Y,3,3,hue);ellipse(X,Y,1.5,1.5,'#fffddc')
}})
g.restore()
}
function hours(){
say('Библиотека №80','<b>Вт–Вс · 12:00–20:00</b><br>Выходной — понедельник.<br>Санитарный день — последний вторник месяца.<br><br><a style="color:#ffdb8d" href="https://xn------5cddl3bnj8adhigmkjgc2p.xn--p1ai/lib80" target="_blank" rel="noopener noreferrer">Страница библиотеки №80 ↗</a>')
}
function signboard(){
g.save();g.translate(231,342)
ellipse(0,1,40,7,'#201c3344')
g.fillStyle='#473331';g.fillRect(-33,-35,6,36);g.fillRect(27,-35,6,36)
g.shadowColor='#17172988';g.shadowBlur=7;g.fillStyle='#173243';g.strokeStyle='#e5c27c';g.lineWidth=2
g.beginPath();g.roundRect(-67,-81,134,69,5);g.fill();g.stroke()
g.shadowBlur=0;g.textAlign='center';g.fillStyle='#ffe1a1';g.font='bold 13px Georgia';g.fillText('Библиотека №80',0,-62)
g.fillStyle='#fff5dc';g.font='bold 14px Georgia';g.fillText('Вт–Вс',0,-43);g.font='bold 17px Georgia';g.fillText('12:00–20:00',0,-23)
g.restore()
}
const frames=[
[7,81,11,452,696],
[7,693,11,268,697],
[7,1150,11,451,696],
[7,1757,11,270,696],
[8,145,12,282,707],
[8,678,24,280,696],
[8,1179,4,324,715],
[8,1744,16,263,704],
[9,174,7,297,716],
[9,636,2,337,721],
[9,1169,16,323,707],
[9,1727,9,288,714],
[12,105,0,240,507],[13,94,0,458,1239],[12,840,0,241,507],[12,1156,0,335,507],
[13,578,0,666,1239],[12,455,508,243,516],[12,842,508,242,516],
]

$('#log').onclick=journal

function floorPlan(){
 say('План библиотеки','◆ Сейчас вы здесь · '+rooms[room]+
 '<div class="plan">'+[6,0,5,3,4,1].map(i=>'<button data-to="'+i+'" class="r'+i+(i===room?' here':'')+'">'+({0:'Абонемент',6:'Служебная',5:'Танцы',1:'Вход с улицы'}[i]||rooms[i])+'</button>').join('')+'</div>Выбери место, чтобы перейти туда.',[['К игре',hide]])
 panel.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{
  const n=Number(b.dataset.to);hide()
  if(n!==room)change(n)
  save()
 })
}
$('#plan').onclick=floorPlan
function rehearse(){
 say('Евгения Викторовна',state.danced?'Отличный поворот! Сыграем ещё раз?':'Я отвечаю за музыку. Нина Васильевна покажет связку, а я подскажу ритм. После поворота сделай шаг вправо.',[['Начать с Ниной Васильевной',()=>routine()],['Позже',hide]])
}
function routine(step=0){
 const moves=['Влево','Вправо','Поворот'],steps=[0,1,2,1]
 if(step===4){state.danced=true;return say('Нина Васильевна','Получилось! Теперь можно показать связку ребятам на празднике.')}
 say('Нина Васильевна · '+(step+1)+' из 4',step?'Какое движение дальше?':'Запомни связку и повтори её по шагам.<br>Влево, вправо, поворот, вправо.',moves.map((m,i)=>[m,()=>{
 if(steps[step]!==i)return say('Нина Васильевна','Начни с шага влево.',[['Сначала',()=>routine()],['Позже',hide]])
 face=i===2?-face:i===0?-1:1
 if(i!==2)x=clamp(x+face*35,y).x
 routine(step+1)
 }]))
}
function tea(){say('Чайная пауза','На столе осталась последняя конфета. Наливаю чай и делю конфету с Еленой Павловной.')}
function locker(){say('Постамат','За стеклом мигает синий экран. Кто-то уже заказал подарки к Новому году.')}
function displayCase(){say('Выставочная витрина','За стеклом — маленькая зимняя выставка. Поправляю карточку у экспоната.')}
function desk(){
 const options=[]
 if(state.ticket===1)options.push(['Вернуть билет',ticket])
 if(mysteryStage<4)options.push([['Книга по описанию','Разгадать описание','Где искать роман?','Отдать роман'][mysteryStage],mysteryAction])
 options.push(['Открыть план',floorPlan],['До встречи',hide])
 say('Елена Александровна',mysteryStage===4?'Роман уже ждёт читателя. А в детском зале Анна Павловна ведёт литературный квиз.':'Добро пожаловать! На кафедре есть необычная заявка на книгу. Поможешь разгадать её?',options)
}
