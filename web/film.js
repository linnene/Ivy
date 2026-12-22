/* One timeline, sampled by the interactive viewer and offline renderer. */
window.createIvyFilm=({film,icon,logo,symbol,pill,channels,clamp,smooth,spring})=>{
 const canvas=document.createElement('canvas');
 canvas.width=1920;canvas.height=1080;
 canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
 film.appendChild(canvas);
 const ctx=canvas.getContext("2d"),cache=new Map();
 const mix=(x,y,k)=>x+(y-x)*k,step=(t,a,d)=>smooth((t-a)/d);
 const cuts=[0,2.25,7.5,12.5,16.65,22.85,30,35.8];
 const colors=[245,214,189,35,151,263,31,229,146,201,233,173,245,246];
 const accents=["#343477","#245494","#007084","#815224","#176347","#5245ae","#924721","#007084","#286448","#166358","#3558a3","#14634e","#484a81","#49468c"];
 // [film second, scene, local time at entry]. The two phases of the new app demo
 // share a continuous clock as the desktop changes color.
 const reels=[[0,null,0],[2.25,commute,0],[9.25,trip,2.25],[14.5,meeting,0],
    [22.5,spending,0],[29.5,deadline,7.5],[34.5,family,0],[42.5,adapt,0],
    [46.65,adapt,4.15],[52.85,schedule,22.85],[60,reply,30],[65.8,follow,0],
    [70.8,memory,0],[75.8,bento,35.8]];
 const beats=reels.map(r=>r[0]);
 let duration=0;
 let frame=0,time=0;
 function liquid(t){
    const cut=beats.findLastIndex(x=>t>=x-.55);
    const hue=mix(colors[Math.max(0,cut-1)],colors[cut],step(t,beats[cut]-.55,1.1));
    const phase=t*.78+beats.slice(1).reduce((s,q)=>s+1.06*step(t,q-.68,1.28),0);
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
   const a=cuts[n],b=n===0?duration:n===5?25.98:cuts[n+1]+.1;
   const settle=step(time,a+.34,.76);
   const x=side?mix(800,422,settle):800,y=mix(425,side?310:130,settle);
   let title=[...words].map((s,j)=>{const t=time-a-.034*j;return `<span style="display:inline-block;opacity:${step(t,0,.19)};transform:translateY(${(1-spring(t/.81))*55}px)">${s}</span>`}).join("");
   place("heading"+n,x,y,1450,`<div class="headline">${title}</div><div class="hint" style="opacity:${settle}">${hint}</div>`,1-step(time,b-.52,.47),mix(1.24,side?.82:.86,settle),0,"text-align:center;z-index:3;pointer-events:none")
 }
 const name=(ic,txt)=>`<div class="line minor">${icon(ic,29)}${txt}</div>`;
 const check=()=>`<span class="badge">${icon("Check",23)}</span>`;
 const {chat,mail}=window.ivyDesktop({icon});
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

 const traffic=`<div class="traffic"><i></i><i></i><i></i></div>`;
 const titleBar=(n,ic)=>`<div class="appbar">${traffic}${icon(ic,22)}<b>${n}</b><span style="margin-left:auto">•••</span></div>`;
 const bright=(s,q)=>`<b style="background:linear-gradient(#ffe98b,#ffe98b) left/ ${100*q}% 100% no-repeat">${s}</b>`;
 const stagger=(t,a)=>`opacity:${step(t,a,.32)};transform:translateY(${25*(1-spring((t-a)/.84))}px)`;
 function commute(t){
   heading(0,"提前出门提醒","九点到公司，路上要多花十五分钟");
   const dock=step(t,2.18,.88),slow=step(t,1.62,.65),draw=step(t,1.02,1.55);
   const route="M84 308L162 260 241 276 290 199 413 167 489 181 537 105 707 65";
   const streets=Array.from({length:13},(_,i)=>`<path d="M${-70+i*80} -40l-247 502M-70 ${i*57-165}l980 228" stroke="white" stroke-width="${i%3?7:17}"/>`).join('');
   const map=`<svg width="100%" viewBox="0 0 830 395">
    <rect width="830" height="395" fill="#e7e6dd"/>
    <path d="M11 370l73-148 136 30-62 143zM553 0l-51 91 125 21 52-112ZM664 272l166 37v85H600z" fill="#b2daa0"/>
    ${streets}
    <path d="M335 -26 C400 105 289 235 495 309 S727 266 797 445" fill="none" stroke="#9ccfee" stroke-width="56"/>
    <path d="${route}" fill="none" stroke="white" stroke-width="26" stroke-linejoin="round"/>
    <path d="${route}" fill="none" stroke="#286ade" stroke-width="16" stroke-linejoin="round" pathLength="1" stroke-dasharray="${draw} 1"/>
    <path d="M290 199 413 167 489 181" fill="none" stroke="#fa6442" stroke-width="16" stroke-linejoin="round" pathLength="1" stroke-dasharray="${slow} 1"/>
    <circle cx="84" cy="308" r="${14+11*Math.sin(t*4)**2}" fill="#2376ee48"/><circle cx="84" cy="308" r="11" fill="#1a67dd" stroke="white" stroke-width="5"/>
    <circle cx="707" cy="65" r="13" fill="#232639" stroke="white" stroke-width="5"/>
    <g font-size="21" fill="#32343c" font-weight="600" stroke="#fff" stroke-width="5" paint-order="stroke"><text x="103" y="342">家</text><text x="730" y="71">公司</text><text x="342" y="133">滨河路</text></g>
    <g transform="translate(520 258)"><rect width="238" height="78" rx="16" fill="white"/><text x="22" y="49" font-size="31" font-weight="700" fill="#243858">${Math.round(25+15*slow)} 分钟</text><text x="146" y="48" fill="#b33826" font-size="20" opacity="${slow}">拥堵</text></g>
   </svg>`;
   pop("map",.76,7,800-353*dock,519,830,`<div class="source-window dayapp map-ui">${titleBar("地图　 /　 通勤路线","Pin")}${map}</div>`,"",0,80,1.18-.20*dock);
   const moved=step(t,3.78,1.06);
   pop("arrival",2.66,6.99,1210,469,579,`${header("Commute")}<div class="rule"></div><div class="spread"><span>到达公司</span><strong>09:00</strong></div><small style="margin:34px 0 4px">建议出门时间</small><div class="line"><s style="opacity:.55;font-size:37px">08:35</s>${icon("Arrow",34)}<b style="font-size:67px;color:#254f96;letter-spacing:-3px">08:${35-Math.round(15*moved)}</b></div>`,"glass box",145,0);
   transfer("40 min","Clock",3.18,660,616,1250,492);
   pop("earlier",4.91,7,1210,722,470,icon("Bell",29)+"出门提醒已提前 15 分钟","glass island",0,36);
 }
 function meeting(t){
   heading(0,"整理会议待办","从纪要里找出你负责的部分，附上要用的文件");
   const dock=step(t,2.23,.78);
   const paper=`<div class="source-window dayapp notes-ui">${titleBar("备忘录","Book")}
     <div style="display:flex;height:430px"><div class="notes-side">所有备忘录<b>夏日市集周会<small>今天　10:10</small></b>场地确认单<br>摄影社选片<br>周末行程</div>
     <div style="padding:32px 30px;text-align:left;flex:1"><strong style="font-size:32px">夏日市集周会</strong>
     <div style="color:#777;margin:9px 0 26px">5 月 14 日　·　宣传组</div>
     <div style="font-size:23px;line-height:2.25">小林负责摊位图，周一前交。<br>${bright("我来改海报",step(t,1.42,.36))}，${bright("今天 15:00 前",step(t,1.97,.36))}发预览。<br>阿远确认现场桌椅数量。</div>
     <div class="filetag">${icon("Book",26)} 市集海报_v3.pdf</div></div></div></div>`;
   pop("minutes",.81,7.98,800-348*dock,514,830,paper,"",0,85,1.15-.18*dock);
   pop("task",2.75,7.99,1211,489,598,`${header("My tasks")}<div class="rule"></div>
    <div class="line" style="${stagger(t,3.2)}">${icon("Check",30)}<strong style="font-size:31px">修改海报，发预览</strong></div>
    <div class="line" style="margin:26px 0;${stagger(t,3.97)}">${icon("Clock",29)}<b style="font-size:36px;color:#75401c">今天 15:00 前</b></div>
    <div style="${stagger(t,4.73)};background:#ffffffa8;border-radius:18px;padding:18px" class="line">${icon("Book",28)}市集海报_v3.pdf</div>`,"glass box",140,0);
   transfer("PDF","Book",4.26,534,620,1124,620);
   pop("owner",5.47,7.95,1210,741,409,check()+"已关联原始纪要和附件","glass island",0,44);
 }
 function spending(t){
   heading(0,"自动记账去重","小票和支付通知，指向同一笔午餐");
   const fold=step(t,3.45,.89),bill=(id,y,title,amount,d,color,ic)=>pop(id,d,7,800-352*fold,515+y*(1-fold),691,
    `<div class="slip" style="border-left:9px solid ${color}"><div class="line" style="color:${color};font-size:20px">${icon(ic,25)}<b>${title}</b><span style="margin-left:auto;color:#555">12:18</span></div>
    <div class="spread" style="margin:18px 0 12px"><b style="font-size:28px">青柠小馆</b><strong style="font-size:42px;letter-spacing:-2px">${amount}</strong></div><div style="font-size:20px;color:#54535c">订单号　${bright("LC-05268",step(t,2.46,.48))}</div></div>`,"",y*.57,50,1-.06*fold,`z-index:${y>0?1:2};opacity:${step(t,d,.35)*(1-step(t,6.57,.43))*(y>0?1-fold:1)}`,y*.016);
   bill("receipt",-122,"电子小票","¥ 36.00",.78,"#95542e","Book");
   bill("payment",122,"支付通知","− ¥ 36.00",1.51,"#13745c","Check");
   pop("merge",2.76,3.96,800,511,283,icon("Check",25)+"订单号相同","dark island",0,0,1,"z-index:4");
   pop("ledger",3.85,6.99,1189,520,615,`${header("Spending")}<div class="rule"></div><div class="spread"><b>餐饮　·　午餐</b>${pill("1 笔","Check")}</div><div style="font-size:73px;font-weight:650;letter-spacing:-.058em;margin:22px 0">¥36.00</div><div class="line" style="color:#166648;${stagger(t,4.62)}">${icon("Check",30)}已合并两条记录</div>`,"glass box",140,0);
 }

 function family(t){
   heading(0,"整理家庭采购","从家人留言中提取商品，付款前由你确认");
   source("family",.73,7.99,2.21);
   const goods=[["牛奶","Milk",4.20,"#5480b3"],["燕麦","Oats",3.50,"#a46a31"],["咖啡","Coffee",12,"#703c28"]];
   const sum=goods.reduce((v,g,i)=>v+g[2]*step(t,3.41+i*.64,.5),0);
   pop("basket",2.62,7.98,1210,500,612,`${header("Weekly shop")}<div style="margin:20px 0">${goods.map(([g,en,p,color],i)=>`<div class="spread" style="height:78px;border-top:1px solid #20234020;${stagger(t,3.41+i*.64)}"><div class="line"><div style="color:${color}">${icon("Bag",31)}</div><strong>${g}</strong> <small>${en}</small></div><span>¥${p.toFixed(2)}</span></div>`).join("")}</div><div class="spread"><h2>¥${sum.toFixed(2)}</h2>${pill("Review basket","Next",true)}</div>`,"glass box",140,0);
   goods.forEach(([g],i)=>transfer(g,"Bag",3.04+i*.64,542+i*54,598,1030,383+78*i));
   pop("guard",5.51,7.95,1210,788,356,icon("Clock",25)+"待确认，未下单","glass island");
 }
 function follow(t){
   heading(0,"到点再检查","照片已提交，原定的提醒就不用发了");
   const ok=step(t,2.47,.46);
   pop("submission",.79,5,451,504,775,`<div class="source-window dayapp gallery-ui">${titleBar("摄影社　 /　 作品提交回执","Grid")}
    <div class="spread" style="padding:41px;gap:32px">
    <svg width="276" height="280" viewBox="0 0 276 280" style="border-radius:7px"><rect width="276" height="280" fill="#f6dcbc"/><circle cx="177" cy="86" r="51" fill="#ff805a"/><path d="M0 122Q54 100 112 130T276 121V280H0Z" fill="#446782"/><path d="M0 152H276V280H0Z" fill="#76989c"/><path d="M145 159h61m-70 9h58m-41 10h58m-79 13h60m-33 10h44m-50 19h18" stroke="#ffdea9" stroke-width="4"/><path d="M0 230l79-29 33 15 104 64H0Z" fill="#192e39"/><path d="M41 225v-110h6v110M8 140l39-48 40 48Z" fill="#192e39"/></svg>
    <div style="flex:1;text-align:left"><b style="font-size:37px">海边日落</b><p style="margin:21px 0">摄影社春季征集</p><div class="line" style="font-size:24px;color:#14634e">${icon('Check',26)}16:12 提交成功</div><div style="margin-top:33px;color:#696970">sunset.jpg　·　4.6 MB</div></div></div></div>`,"",0,95,1);
   pop("recheck",1.38,5,1195,507,614,`${header("Reminders")}<div class="rule"></div><div class="line" style="opacity:${1-.49*ok};position:relative">${icon('Bell',32)}<strong style="font-size:30px">16:30　提交照片</strong><div style="position:absolute;left:0;top:51%;height:3px;background:#2d2a31;width:${ok*68}%"></div></div><div style="margin-top:32px;color:#155745;font-size:29px;font-weight:600" class="line">${ok>.55?check()+"已完成，取消提醒":icon("Clock",31)+"正在核对回执"}</div>`,"glass box",112,0);
   transfer("已提交","Check",2.07,523,546,1110,487);
 }
 function memory(t){
   heading(0,"留下可查的记录","晚上打开 Ivy，今天的进展和明天的安排都在这里");
   const rows=[["Book","市集海报","已关联会议纪要与附件","市集海报_v3.pdf"],["Check","摄影社投稿","已提交，提醒已取消","查看回执"],["Travel","明天去札幌","11:00 出发，14:30 起飞","查看航班邮件"]];
   pop("journal",.72,5,800,530,1160,`${header("Daily summary")}<div style="margin-top:28px">${rows.map(([ic,n,desc,link],i)=>`<div class="line" style="height:109px;border-top:1px solid #24263720;gap:24px;${stagger(t,1.08+i*.47)}">${symbol(ic,33)}<strong style="width:184px;font-size:29px">${n}</strong><span class="grow" style="color:#464755">${desc}</span>${pill(link,"Next")}</div>`).join("")}</div>`,"glass box",0,100);
 }

 function trip(t){
   heading(1,"联动更新行程","明天的航班延误了，出发和接机时间一起调整");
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


 function adapt(t){
   heading(0,"自动适配陌生应用","首次接入，Ivy 自动提取事件流并配置 Trigger");
   const dock=step(t,1.91,.86),on=step(t,2.15,.31);
   const states=["洗涤中","漂洗中","脱水中","可取衣"];
   const moments=[2.36,3.7,5.61,7.52],i=Math.max(0,moments.findLastIndex(a=>t>=a));
   const picked=states[i],ready=i===3,show=step(t,7.52,.44);
   const rule=window.IvyAdapter.propose({kind:"state",options:states});
   const drum=`<svg viewBox="0 0 250 250" width="228" height="228"><defs><clipPath id="glassDrum"><circle cx="125" cy="125" r="89"/></clipPath></defs>
    <circle cx="125" cy="125" r="116" fill="#fff" stroke="#bbe2ed" stroke-width="12"/>
    <circle cx="125" cy="125" r="101" fill="#101f49"/>
    <g clip-path="url(#glassDrum)"><circle cx="125" cy="125" r="91" fill="#244c91"/>
     <g transform="rotate(${Math.min(t,7.52)*110} 125 125)"><path d="M24 86Q110 72 137 130T245 110V232H20Z" fill="#54a8ef"/>
     <path d="M10 130Q102 77 158 144T245 123V247H14Z" fill="#80d7e4"/>
     <path d="M0 166Q118 100 153 169T270 140V277H0Z" fill="#def7f9"/>
     <g fill="#fff9"><circle cx="115" cy="82" r="9"/><circle cx="94" cy="65" r="5"/><circle cx="172" cy="126" r="7"/></g></g>
     <circle cx="125" cy="125" r="92" opacity="${show}" fill="#16836f"/><path d="M76 128l30 30 66-68" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${show}"/></g></svg>`;
   const sourceUI=`<div class="source-window dayapp spin-source" style="width:697px;background:#f5fbff">
     ${titleBar("Suds　/　自助洗衣","Home")}
     <div style="padding:30px 36px 35px">
      <div class="spread"><b style="font-size:27px;color:#204e92">Suds</b><span style="color:#44607a">${on>.5?"已授权 · 仅读取状态":"新应用 · 无专用适配器"}</span></div>
      <div class="line" style="gap:43px;margin:27px 0">${drum}<div><div style="font-size:24px;color:#506588">3 号洗衣机</div><div style="font-size:54px;font-weight:700;color:${ready?"#157561":"#16355e"};margin:11px 0">${picked}</div><div style="font-size:21px;color:#4d6485">${ready?"本轮已结束":"标准模式　·　运行中"}</div></div></div>
      <div style="display:flex;gap:8px">${states.map((v,j)=>`<div style="flex:1;font-size:21px;text-align:center;border-top:6px solid ${j<=i?(ready?"#148573":"#3576dc"):"#d4e0ed"};padding-top:11px;color:${j===i?"#102840":"#6c7d91"};font-weight:${j===i?700:400}">${v}</div>`).join("")}</div>
     </div></div>`;
   pop("suds",.78,10.35,800-390*dock,509+7*dock,697,sourceUI,"",0,91,1.15-.18*dock);
   const stream=states.map((v,j)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:12px;flex:1;${stagger(t,moments[j]+.12)}"><div style="width:15px;height:15px;border-radius:50%;background:${j===3?"#0a8165":"#3662ad"};box-shadow:0 0 0 5px #ffffffb0"></div><b style="font-size:23px">${v}</b></div>`).join("");
   pop("adaptfeed",2.42,10.35,1150,366,709,`${header("Event stream")}<div style="position:relative;margin-top:39px;display:flex"><div style="position:absolute;top:6px;left:12.5%;width:${25*(step(t,3.68,.37)+step(t,5.57,.37)+step(t,7.48,.37))}%;height:3px;background:#3867a4"></div>${stream}</div>`,"glass box",120,0);
   pop("condition",4.12,10.35,1150,591,709,`<div class="spread"><strong style="font-size:24px">Trigger　·　自动配置</strong><span style="font-size:21px;color:#11624f">${ready?"已触发 1 次":"已启用"}</span></div>
     <div class="line" style="margin-top:23px;font-size:28px;font-weight:600"><span style="background:#d3eee7;color:#146451;border-radius:15px;padding:11px 20px">进入「${rule}」</span>${icon("Arrow",32)}${icon("Bell",29)}提醒取衣</div>`,"glass box",0,-41);
   pop("pickup",7.98,10.35,1150,762,655,logo(42)+"3 号机洗好了，现在可以取衣。","glass island",0,39,1,"font-size:26px;font-weight:600");
 }
 function schedule(t){
   const shift=step(t,25.98,.44),ride=step(t,26.2,.69),move=step(t,26.83,.94);
   if(t<25.98)heading(5,"发现日程冲突","Mia 在微信约七点吃饭，撞上了攀岩课");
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
     const a=35.84+i*.119,enter=spring((t-a)/1.05);
     const contract=step(t,39.92+(7-i)*.057,.73);
     const k=(1-contract)*(1+(1-enter)*.45);
     place('tile'+i,800+(x-800)*k,450+(y-450)*k,w,`<div class="tilehead">${title}</div>${inner}`,step(t,a,.3)*(1-contract),(.57+.43*enter)*(1-.9*contract),0,`height:${h}px`,"glass board");
   };
   tile(0,286,208,420,256,"自动适配新应用",`<div class="line" style="gap:9px;font-size:25px">${icon("Clock",30)} 事件流 ${icon("Arrow",31)} <b>Trigger</b></div>`);
   tile(1,800,194,562,228,"主动避开冲突",`<div class="line" style="font-size:47px;letter-spacing:-.05em"><s style="opacity:.48">19:00</s>${icon("Arrow",48)}<b style="color:#146c60">20:00</b></div>`);
   tile(2,1314,192,420,224,"通勤与出行",`<div class="line">${icon("Pin",39)}<b style="font-size:35px">08:20 出发</b></div>`);
   tile(7,1314,452,420,252,"会议待办",`<div class="line">${icon("Book",38)}<b>海报预览　15:00</b></div>`);
   tile(8,1314,711,420,220,"账单去重",`<div class="line">${icon("Check",38)}<b style="font-size:37px">¥36.00</b></div>`);
   tile(3,286,467,420,222,"主动回查",`<div class="line" style="color:#544277;font-size:41px">${icon("Bell",45)}<b style="font-size:32px">投稿已完成</b></div>`);
   tile(6,286,710,420,222,"生成购物清单",`<div class="line">${icon("Basket",38)}<strong>3 items</strong> ${pill("¥19.70")}</div>`);
   tile(4,800,708,562,224,"代拟回复",`<div class="answer">八点见可以吗？</div>`);
   const arrived=spring((t-35.74)/1.05);
   const bar=step(t,40.38,.51),settle=step(t,41.45,.24);
   place("menubar",800,24-52*(1-bar),1600,`<b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span><div style="flex:1"></div>${icon("Settings",22)}<svg width="30" height="20" viewBox="0 0 30 20"><rect x="1" y="3" width="24" height="14" rx="4" fill="none" stroke="#252631"/><rect x="3" y="5" width="18" height="10" rx="2" fill="#252631"/><path d="M27 8v4" stroke="#252631" stroke-width="2"/></svg><svg width="25" height="20" viewBox="0 0 25 20"><path d="M2 6Q12 -2 23 6M5 10Q12 4 20 10M8 14Q12 10 17 14M12 17h1" fill="none" stroke="#252631" stroke-width="2.6" stroke-linecap="round"/></svg><span>Fri　9:40 PM</span>`,bar,1,0,"z-index:4","menu");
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
     pop("intro",.3,2.36,800,568,900,'<div style="text-align:center;font-size:49px;font-weight:600">与你一起度过每一天</div>',"",0,48);
   }
   const idx=beats.findLastIndex(a=>t>=a);
   if(idx>0){
     const [start,scene,offset]=reels[idx];
     duration=scene===adapt?10.35:(beats[idx+1]??85)-start;
     time=t-start+offset;
     scene(time);
   }
   for(let [k,el] of cache)if(el.frame!==frame){el.remove();cache.delete(k)}
 };
};
