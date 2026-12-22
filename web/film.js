/* One timeline, sampled by the interactive viewer and offline renderer. */
window.createIvyFilm=({film,icon,logo,symbol,pill,channels,clamp,smooth,spring})=>{
 const canvas=document.createElement('canvas');
 canvas.width=1920;canvas.height=1080;
 canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
 film.appendChild(canvas);
 const ctx=canvas.getContext("2d"),cache=new Map();
 const mix=(x,y,k)=>x+(y-x)*k,step=(t,a,d)=>smooth((t-a)/d);
 const cuts=[0,2.25,7.5,12.5,16.65,22.85,30,35.8];
 const colors=[246,196,263,229,146,201,233,246];
 const accents=["#343477","#3c5899","#5245ae","#007084","#286448","#166358","#3558a3","#49468c"];
 let frame=0,time=0;
 function liquid(t){
    const cut=cuts.findLastIndex(x=>t>=x-.55);
    const hue=mix(colors[Math.max(0,cut-1)],colors[cut],step(t,cuts[cut]-.55,1.1));
    const phase=t*.78+cuts.slice(1).reduce((s,q)=>s+1.06*step(t,q-.68,1.28),0);
    const c=ctx;c.setTransform(1.2,0,0,1.2,0,0);
    const tint=(l,s=42,shift=0,a=1)=>`hsla(${hue+shift},${s}%,${l}%,${a})`;
    const grad=(x,y,X,Y,list)=>{let g=c.createLinearGradient(x,y,X,Y);list.forEach(([k,v])=>g.addColorStop(k,v));return g};
    let sun=840+590*Math.sin(phase*.56),alt=390+248*Math.sin(phase);
    c.fillStyle=grad(sun-600,0,sun+730,1060,[[0,tint(91,50,-28)],[.48,"#f7f7f9"],[1,tint(83,48,14)]]);
    c.fillRect(0,0,1600,900);
    for(let i=0;i<5;i++){
      const a=phase*(.56+.1*i)+i*1.29;
      let flip=i===0||i===3;
      c.save(); if(flip){c.translate(1600,900);c.rotate(Math.PI)}
      const h=490+55*i+155*Math.sin(a),k=350+210*Math.cos(a*.65);
      const path=new Path2D();
      path.moveTo(-110,h+120*Math.cos(a));
      path.bezierCurveTo(k,h+370*Math.sin(a*.78),865+240*Math.sin(a),h+438*Math.cos(a*.85),1710,h-330+355*Math.cos(a+.5));
      path.lineTo(1710,1480);path.lineTo(-110,1480);path.closePath();
      let g=grad(sun-480,h-190,sun+180,h+300,[[0,tint(68,36,8,.68)],[.32,tint(90,55,18,.82)],[.43,"rgba(255,255,255,.91)"],[.57,tint(90,49,-12,.7)],[.8,tint(74,43,-22,.7)],[1,tint(94,51,12,.72)]]);
      c.fillStyle=g;c.globalAlpha=.57+.07*i;c.fill(path);
      c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1.65;c.stroke(path);
      c.restore();
    }
    let glow=c.createRadialGradient(sun,alt,0,sun,alt,620);
    glow.addColorStop(0,"#ffffffa8");glow.addColorStop(1,"#ffffff00");
    c.fillStyle=glow;c.fillRect(0,0,1600,900);
    film.style.setProperty('--ink',accents[cut]);
 }
 function place(id,x,y,w,html,alpha=1,scale=1,rot=0,style="",kind=""){
   if(alpha<=.001)return;
   let el=cache.get(id);
   if(!el){el=document.createElement("div");film.appendChild(el);cache.set(id,el)}
   el.frame=frame;
   if(el.last!==html){el.innerHTML=html;el.last=html}
   el.className="node "+kind;
   el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;opacity:${clamp(alpha)};transform:translate(-50%,-50%) scale(${scale}) rotate(${rot}deg);${style}`;
 }
 function pop(id,a,b,x,y,w,html,kind="glass box",dx=0,dy=78,scale=1,style="",tilt=0){
   const v=spring((time-a)/.87),out=step(time,b-.42,.42);
   place(id,x+dx*(1-v),y+dy*(1-v)-out*52,w,html,step(time,a,.26)*(1-out),scale*(.78+.22*v)*(1-.13*out),tilt*(1-v),style,kind)
 }
 function heading(n,words,hint,side=false){
   const a=cuts[n],b=n===5?25.98:cuts[n+1]+.1;
   const settle=step(time,a+.34,.76);
   const x=side?mix(800,422,settle):800,y=mix(425,side?310:130,settle);
   let title=[...words].map((s,j)=>{const t=time-a-.034*j;return `<span style="display:inline-block;opacity:${step(t,0,.19)};transform:translateY(${(1-spring(t/.81))*55}px)">${s}</span>`}).join("");
   place("heading"+n,x,y,1450,`<div class="headline">${title}</div><div class="hint" style="opacity:${settle}">${hint}</div>`,1-step(time,b-.52,.47),mix(1.24,side?.82:.86,settle),0,"text-align:center;z-index:3;pointer-events:none")
 }
 const name=(ic,txt)=>`<div class="line minor">${icon(ic,29)}${txt}</div>`;
 const check=()=>`<span class="badge">${icon("Check",23)}</span>`;
 const {chat,mail,peak}=window.ivyDesktop({icon});
 const header=(title,done=false)=>`<div class="ivy-head">${logo(42)}Ivy <span> /　${title}</span>${done?check():""}</div>`;
 function source(kind,a,b,dock){
   const p=step(time,dock,.72),arrival=step(time,a+.48,.24),glow=step(time,a+.80,.34);
   const app=kind==="mail"?mail(step(time,a+.37,.9),glow):chat(kind,arrival,glow);
   pop("source"+kind,a,b,800-348*p,507+17*p,830,app,"",0,115,1.145-.175*p);
 }
 function transfer(label,ic,start,x,y,endX,endY){
   const u=step(time,start,.64);
   if(u>0&&u<1)place("data",mix(x,endX,u),mix(y,endY,u)-111*Math.sin(Math.PI*u),172,pill(label,ic,true),Math.sin(u*Math.PI),1.1,0,"z-index:8");
 }
 function trip(t){
   heading(1,"联动更新行程","航班延误，出发和接机安排跟着调整");
   source("mail",3.04,7.5,4.15);
   transfer("14:30","Travel",4.76,679,651,1175,492);
   pop("tripTag",4.52,7.5,1205,286,318,logo(40)+"Ivy　/　Travel","glass island",0,50);
   const rows=[["Travel","Leave for Haneda","11:00 AM"],["Calendar","Flight to Sapporo","2:30 PM"],["Bell","Airport pickup","4:00 PM"]];
   rows.forEach(([ic,title,when],i)=>{
     let a=4.87+i*.52;
     pop("trip"+i,a,7.5,1210,413+143*i,585,symbol(ic)+`<div class="grow"><small>${title}</small><h3>${when}</h3></div><span style="opacity:${step(t,a+.32,.23)}">${check()}</span>`,"glass msg line",124,18)
   })
 }
 function deadline(t){
   heading(2,"提取截止时间","群里的通知，自动变成提醒");
   source("qq",8.29,12.5,9.49);
   const k=clamp((t-10.2)/1.18);
   transfer("5 PM","Clock",9.94,562,608,1310,490);
   pop("dial",9.93,12.5,1214,490,610,`${header("Reminders")}<div class="line" style="gap:26px;margin-top:23px"><svg width="201" height="201" viewBox="0 0 240 240"><circle cx="120" cy="120" r="103" fill="#ffffff9d" stroke="#46435f20" stroke-width="12"/><circle cx="120" cy="120" r="103" fill="none" stroke="var(--ink)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${323*smooth(k)} 648" transform="rotate(-90 120 120)"/><path d="M120 120V49" stroke="#242431" stroke-width="7" stroke-linecap="round" transform="rotate(${-180*smooth(k)} 120 120)"/><path d="M120 120V74" stroke="#242431" stroke-width="9" stroke-linecap="round" transform="rotate(${150-15*smooth(k)} 120 120)"/></svg><div>${name("Bell","Submit photos")}<div class="metric" style="font-size:52px">${k<.56?"5:00":"4:30"} PM</div><small>30 minutes early</small></div></div>`,"glass box",155,0);
   pop("scheduled",11.32,12.5,1210,726,369,check()+"Reminder scheduled","glass island",0,48)
 }

 function invitation(t){
   heading(3,"识别邀约","微信里的一句话，触发一次日程检查");
   source("reply",13.24,16.65,14.51);
   transfer("19:00","WeChat",14.92,534,585,1184,485);
   pop("invite",14.84,16.65,1210,518,568,`${header("Invitation")}<div class="rule"></div><div class="spread"><b>和 Mia 吃晚饭</b>${icon("WeChat",35)}</div><div class="metric">19:00</div><div class="line minor">${icon("Calendar")}正在核对今晚的安排</div>`,"glass box",143,0);
 }
 function adapt(t){
   heading(4,"适配新应用","概念演示　·　首次读取已授权的攀岩预约");
   const slide=step(t,18.34,.72),s=step(t,18.53,2.0);
   const marks=[18.98,19.56,20.05].map(a=>step(t,a,.3));
   pop("peak",17.42,22.83,800-349*slide,508+8*slide,830,peak(s,marks),"",0,120,1.14-.17*slide);
   const rows=[["Book","活动","室内攀岩"],["Clock","时段","18:30 – 19:30"],["Pin","地点","江畔馆"]];
   pop("mapping",18.68,22.84,1212,470,596,header("Adaptive capture")+`<div style="height:23px"></div>`+rows.map(([ic,k,v],i)=>`<div class="mapping">${icon(ic,25)}${k}<b style="transform:translateX(${(marks[i]-1)*55}px);opacity:${marks[i]}">${v}</b></div>`).join(''),"glass box",160,0);
   pop("mapped",20.64,22.83,1212,716,513,check()+"已识别预约格式，可再次使用","glass island",0,-38);
 }
 function schedule(t){
   const shift=step(t,25.98,.44),ride=step(t,26.2,.69),move=step(t,26.83,.94);
   if(t<25.98)heading(5,"发现日程冲突","七点的晚餐，撞上了攀岩课");
   place("options",800,130+35*(1-shift),1400,'<div class="headline">寻找可用时间</div><div class="hint">课程结束后，再留半小时赶去餐厅</div>',shift*(1-step(t,29.56,.42)),.86,0,"text-align:center;z-index:3");
   const x=m=>57+m*6.5;
   const tick=[0,30,60,90,120,150,180].map(m=>`<div style="position:absolute;top:0;left:${x(m)}px;height:263px;border-left:1px solid #20263922"><div style="transform:translate(-50%,-35px);font-size:22px;color:#454556">${18+Math.floor(m/60)}:${m%60?'30':'00'}</div></div>`).join("");
   const overlap=step(t,24.5,.34)*(1-move),enter=step(t,24.06,.44);
   const mealX=x(60+60*move);
   pop("timeline",23.48,30,800,485,1360,`${header("Calendar")}<div style="position:relative;margin-top:63px;height:266px">
    ${tick}
    <div class="eventbar" style="left:${x(30)}px;top:26px;width:389px;background:#292c40;color:white">${icon("Calendar",27)}攀岩课　18:30 – 19:30</div>
    <div style="position:absolute;left:${x(60)}px;width:195px;top:5px;height:247px;background:repeating-linear-gradient(125deg,#fa60462e 0px 7px,#fc604614 7px 14px);border:2px solid #cf553d;border-radius:18px;opacity:${overlap}"></div>
    <div class="eventbar" style="left:${x(90)}px;top:26px;width:191px;color:#5b481e;background:#ffe6a7;gap:8px;font-size:21px;transform-origin:left;transform:scaleX(${ride});opacity:${ride}">${icon("Pin",22)}路程 30 分钟</div>
    <div class="eventbar" style="left:${mealX}px;top:${146+25*(1-enter)-15*Math.sin(move*Math.PI)}px;width:389px;opacity:${enter};color:white;background:${move>.5?'#146c60':'#b54032'};box-shadow:0 10px 24px #39344322">${icon("WeChat",30)}与 Mia 晚餐　${move>.5?"20:00":"19:00"}</div>
    </div>`,"glass box",0,86);
   pop("overlap",24.58,26.25,800,773,429,icon("Clock",28)+"与攀岩课重叠 30 分钟","glass island",0,45,1,"color:#932d21");
   pop("solution",27.53,29.98,800,773,526,check()+"建议 20:00 见面　·　待确认","glass island",0,-37,1,"color:#145749;--ink:#146c60");
 }
 function reply(t){
   heading(6,"代拟回复","给出备选时间，发送前等你确认");
   source("reply",30.75,35.72,31.35);
   const txt="七点我还在攀岩，八点见可以吗？";
   const count=clamp((t-32.27)/1.35);
   pop("ref",31.87,35.7,1212,317,533,icon("Calendar",26)+"19:30 下课　＋　30 分钟路程","glass island",90,0);
   pop("draft",32.08,35.72,1212,555,602,`${header("Draft for Mia")}<div class="quote" style="height:115px;font-size:33px;line-height:1.42">${txt.slice(0,Math.round(count*txt.length))}<span style="opacity:${count<1?1:0};color:var(--ink)">│</span></div><div class="spread"><small>未发送</small>${pill("Review draft","Send",true)}</div>`,"glass box",120,55);
   pop("nochange",33.85,35.71,1212,768,421,icon("Clock",25)+"等待确认，日历未改动","glass island",0,28);
 }

 function bento(t){
   const close=step(t,40.57,.94);
   const tile=(i,x,y,w,h,title,inner)=>{
     const a=35.84+i*.136,enter=spring((t-a)/1.05);
     const contract=step(t,39.92+(5-i)*.068,.73);
     const k=(1-contract)*(1+(1-enter)*.45);
     place('tile'+i,800+(x-800)*k,450+(y-450)*k,w,`<div class="tilehead">${title}</div>${inner}`,step(t,a,.3)*(1-contract),(.57+.43*enter)*(1-.9*contract),0,`height:${h}px`,"glass board");
   };
   tile(0,286,208,420,256,"跨应用联动",`<div style="display:grid;grid-template-columns:repeat(3,67px);gap:7px 25px;zoom:.82">${channels.map((ic,j)=>`<div style="transform:translateY(${5*Math.sin(2.3*t+j)}px)">${symbol(ic,39)}</div>`).join("")}</div>`);
   tile(1,800,194,562,228,"主动避开冲突",`<div class="line" style="font-size:47px;letter-spacing:-.05em"><s style="opacity:.48">19:00</s>${icon("Arrow",48)}<b style="color:#146c60">20:00</b></div>`);
   tile(2,1314,281,420,402,"联动更新行程",`<div style="width:88%"><div class="spread" style="font-size:42px"><b>HND</b><div style="transform:translateX(${9*Math.sin(t*3)}px) rotate(90deg)">${icon('Travel',49)}</div><b>CTS</b></div><div class="rule"></div><div class="line" style="justify-content:center">${check()}Trip updated</div></div>`);
   tile(3,286,467,420,222,"自动安排提醒",`<div class="line" style="color:#544277;font-size:41px">${icon("Bell",45)}<b>4:30 PM</b></div>`);
   tile(6,286,710,420,222,"生成购物清单",`<div class="line">${icon("Basket",38)}<strong>3 items</strong> ${pill("$19.70")}</div>`);
   tile(4,800,708,562,224,"代拟回复",`<div class="answer">八点见可以吗？</div>`);
   tile(5,1314,663,420,314,"适配新应用",`<div style="font-size:40px;font-weight:bold;letter-spacing:-2px;color:#245044">▲ PEAK</div><div class="minor">概念演示</div>`);
   const arrived=spring((t-35.74)/1.05);
   const bar=step(t,40.38,.51),settle=step(t,41.45,.24);
   place("menubar",800,24-52*(1-bar),1600,`<b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span><div style="flex:1"></div>${icon("Settings",22)}<svg width="30" height="20" viewBox="0 0 30 20"><rect x="1" y="3" width="24" height="14" rx="4" fill="none" stroke="#252631"/><rect x="3" y="5" width="18" height="10" rx="2" fill="#252631"/><path d="M27 8v4" stroke="#252631" stroke-width="2"/></svg><svg width="25" height="20" viewBox="0 0 25 20"><path d="M2 6Q12 -2 23 6M5 10Q12 4 20 10M8 14Q12 10 17 14M12 17h1" fill="none" stroke="#252631" stroke-width="2.6" stroke-linecap="round"/></svg><span>Fri　4:31 PM</span>`,bar,1,0,"z-index:4","menu");
   const lift=Math.sin(close*Math.PI);
   place("central",800+420*close-102*(1-close)*arrived,450-426*close-88*lift,117,logo(117),step(t,35.74,.28)*(1-settle),(.22+.78*arrived)*(1-close*.79),-12*lift,"z-index:6");
   place("word",875,450,177,`<b style="font-size:104px;letter-spacing:-.08em">Ivy</b>`,step(t,35.8,.33)*(1-step(t,40.32,.36)),.4+.6*arrived,0,"z-index:6");
   place("leaf",1220,24,28,icon("leaf",29),settle,1+.4*Math.sin(settle*Math.PI),0,"z-index:7");
   const glow=step(t,41.43,.82);
   place("halo",1220,24,64,"",.8*Math.sin(glow*Math.PI),.36+glow,0,"height:64px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 40px #fff;z-index:8");
   const ping=step(t,41.52,.28)*(1-step(t,42.94,.46));
   place("status",1220,77-21*(1-ping),227,'<div style="width:11px;height:11px;background:#298269;border-radius:50%"></div>Ivy is running',ping,.84+.16*ping,0,"height:54px;font-size:21px","glass island");
   const brand=step(t,41.96,.64);
   place("tag",800,450+(1-brand)*35,1500,`<b style="font-size:92px;letter-spacing:-.065em">Life happens. <span style="color:#454881;opacity:${step(t,42.4,.55)}">Ivy keeps up.</span></b>`,brand,.97+.03*brand,0,"text-align:center");
 }
 return t=>{
   frame++;time=t;liquid(t);
   if(t<2.51){
     pop('open',-.14,2.51,800,394,580,`<div class="line" style="justify-content:center;gap:27px">${logo(149)}<b style="font-size:147px;letter-spacing:-.084em">Ivy</b></div>`,"",0,98,.98,"",-9);
     pop("intro",.3,2.36,800,568,900,'<div style="text-align:center;font-size:49px;font-weight:600">从消息到行动</div>',"",0,48);
   }
   [trip,deadline,invitation,adapt,schedule,reply,bento].forEach((fn,i)=>{
     if(t>=cuts[i+1]&&t<(cuts[i+2]||46)+.12)fn(t)
   });
   for(let [k,el] of cache)if(el.frame!==frame){el.remove();cache.delete(k)}
 };
};
