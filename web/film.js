/* One timeline, sampled by the interactive viewer and offline renderer. */
window.createIvyFilm=({film,icon,logo,symbol,pill,channels,clamp,smooth,spring})=>{
 const canvas=document.createElement('canvas');
 canvas.width=1920;canvas.height=1080;
 canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
 film.appendChild(canvas);
 const ctx=canvas.getContext("2d"),cache=new Map();
 const mix=(x,y,k)=>x+(y-x)*k,step=(t,a,d)=>smooth((t-a)/d);
 const cuts=[0,2.25,6.55,13.25,18.95,24.25,30.65,37.35];
 const colors=[246,221,246,196,263,25,220,246];
 const accents=["#343477","#3c5899","#5245ae","#007084","#76479d","#924721","#3558a3","#49468c"];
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
   const a=cuts[n],b=cuts[n+1]+.1;
   const settle=step(time,a+.34,.76);
   const x=side?mix(800,422,settle):800,y=mix(425,side?310:130,settle);
   let title=[...words].map((s,j)=>{const t=time-a-.034*j;return `<span style="display:inline-block;opacity:${step(t,0,.19)};transform:translateY(${(1-spring(t/.81))*55}px)">${s}</span>`}).join("");
   place("heading"+n,x,y,1450,`<div class="headline">${title}</div><div class="hint" style="opacity:${settle}">${hint}</div>`,1-step(time,b-.52,.47),mix(1.24,side?.82:.86,settle),0,"text-align:center;z-index:3;pointer-events:none")
 }
 const name=(ic,txt)=>`<div class="line minor">${icon(ic,29)}${txt}</div>`;
 const emphasis=(txt,t)=>`<span class="highlight" style="white-space:nowrap;background-size:${100*step(time,t,.4)}% 100%">${txt}</span>`;
 const label=(a,b)=>`<div class="eyebrow">${a}</div><div class="metric">${b}</div>`;
 const check=()=>`<span class="badge">${icon("Check",23)}</span>`;
 function cursor(x,y,a){
   let u=(time-a)/.65;
   if(u<=0||u>1.75)return;
   let s=smooth(u),v=clamp((u-1)*1.5);
   place("pointer",x+155*(1-s),y+104*(1-s),90,`<svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="${6+37*v}" fill="none" stroke="white" opacity="${1-v}" stroke-width="3"/><path d="M45 45L46 76 54 68 61 82 68 78 60 65 72 64Z" stroke="white" stroke-width="2.7" fill="#11121a"/></svg>`,step(u,0,.24)*(1-step(u,1.35,.4)),1-.2*Math.sin(v*Math.PI),0,"z-index:9")
 }
 function connect(t){
   heading(1,"跨应用联动","从授权的消息和邮件中发现日程变化");
   const join=step(t,5.88,.76);
   pop("hub",2.84,6.69,800,507,138,logo(138),"",0,70,1,"z-index:4",-17);
   channels.forEach((key,i)=>{
     const a=3.04+i*.165;
     let v=spring((t-a)/.9),k=(1-join)*(.48+.52*v);
     let theta=i*Math.PI/3+.045*Math.sin(t*2);
     let x=800+512*Math.cos(theta)*k,y=507+248*Math.sin(theta)*k;
     let alpha=step(t,a,.24)*(1-join);
     if(!alpha)return;
     let f=step(t,a+.28,.71);
     const dx=x-800,dy=y-507;
     place("wire"+i,800+dx/2,507+dy/2,Math.hypot(dx,dy),`<div style="position:relative;height:2px;background:#ffffffd9"><div style="position:absolute;left:${100*(1-f)}%;width:13px;height:13px;top:-6px;border-radius:50%;background:var(--ink);box-shadow:0 0 13px white"></div></div>`,alpha,1,Math.atan2(dy,dx)*180/Math.PI,"z-index:1")
     place("app"+i,x,y,212,icon(key,33)+key,alpha,.66+.34*v,0,"z-index:2;font-size:25px","glass island")
   })
   pop("linked",4.76,6.48,800,797,360,check()+"6 sources connected","glass island",0,35)
 }
 function dinner(t){
   heading(2,"自动调整日程","改约时，出发提醒也一起变");
   let slide=step(t,8.42,.69),move=spring((t-9.38)/1.42),reveal=step(t,9.44,.44);
   pop('chat',7.11,13.18,800-386*slide,469-36*slide,630,name("WeChat","WeChat　·　Mia")+`<div class="quote">Dinner at ${emphasis('7 PM',7.89)} instead?</div>`,"glass box",30,127,1.22-.25*slide);
   pop("calendar",8.48,13.29,1128,496,655,`<div class="spread">${name('Calendar','Friday, May 14')}${reveal>.55?check():''}</div><div style="position:relative;height:303px;margin-top:46px">${[5,6,7,8].map(h=>`<div class="line" style="height:83px"><div class="minor" style="width:77px">${h} PM</div><div style="flex:1;background:#1d23442b;height:1px"></div></div>`).join("")}<div class="slot ghost" style="opacity:${reveal}">6:00 PM</div><div class="slot" style="top:${87+83*move}px;transform:scale(${1+.053*Math.sin(clamp(move)*Math.PI)})">Dinner with Mia <b>${move>.55?'7:00':'6:00'} PM</b></div></div>`,"glass box",240,0,1,"",9);
   const travel=step(t,9.27,.55);
   if(travel>0&&travel<1)place("handoff",610+657*travel,476+156*travel-180*Math.sin(travel*Math.PI),164,pill("7 PM","Clock",true),Math.sin(Math.PI*travel),1.24,0,"z-index:8");
   pop("leave",10.62,13.13,414,650,565,symbol('Bell')+'<div class="grow"><small>Leave for dinner</small><h3>6:30 PM</h3></div>'+check(),"glass msg line",0,-62);
   pop("dinnerDone",11.19,13.2,800,811,338,logo(42)+"2 changes applied","glass island",0,50)
 }
 function trip(t){
   heading(3,"联动更新行程","航班延误，出发和接机安排跟着调整",true);
   let u=step(t,14.98,1.04);
   pop("ticket",13.95,18.94,423,570,633,`${name("Mail","Mail　·　Flight delayed")}<div class="spread" style="margin:28px 0"><h2>HND</h2><div style="position:relative;width:285px;border-top:2px dashed #6264796b"><div style="position:absolute;top:-23px;left:${u*241}px;transform:rotate(90deg);color:var(--ink)">${icon("Travel",44)}</div></div><h2>CTS</h2></div><div class="line"><s class="minor" style="font-size:35px">12:10</s>${icon("Arrow",38)}<b style="font-size:55px;color:var(--ink)">14:30</b></div>`,"glass box",-120,36,1,"",-7);
   const rows=[["Travel","Leave for Haneda","11:00 AM"],["Calendar","Flight to Sapporo","2:30 PM"],["Bell","Airport pickup","4:00 PM"]];
   rows.forEach(([ic,title,when],i)=>{
     let a=15.17+i*.58;
     pop("trip"+i,a,18.94,1140,276+181*i,624,symbol(ic)+`<div class="grow"><small>${title}</small><h3>${when}</h3></div><span style="opacity:${step(t,a+.32,.23)}">${check()}</span>`,"glass box line",176,18)
   })
 }
 function deadline(t){
   heading(4,"提取截止时间","群里的通知，自动变成提醒");
   let s=step(t,20.96,.65);
   pop("qq",19.51,24.25,800-365*s,500,656,name("QQ","QQ　·　Photo club")+`<div class="quote">Submit your photos by <br>${emphasis('Friday, 5 PM',20.22)}.</div>`,"glass box",-120,0,1.15-.18*s);
   const k=clamp((t-21.36)/1.25);
   pop("dial",21.1,24.25,1135,498,680,`<div class="line" style="gap:36px"><div style="position:relative;width:238px;height:238px"><svg width="238" height="238" viewBox="0 0 240 240"><circle cx="120" cy="120" r="103" fill="#ffffff9d" stroke="#46435f20" stroke-width="12"/><circle cx="120" cy="120" r="103" fill="none" stroke="var(--ink)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${323*smooth(k)} 648" transform="rotate(-90 120 120)"/><path d="M120 120V49" stroke="#242431" stroke-width="7" stroke-linecap="round" transform="rotate(${-180*smooth(k)} 120 120)"/><path d="M120 120V74" stroke="#242431" stroke-width="9" stroke-linecap="round" transform="rotate(${150-15*smooth(k)} 120 120)"/></svg></div><div>${name("Bell","Remind me")}<div class="metric" style="font-size:55px">${k<.56?"5:00":"4:30"} PM</div><small>30 minutes early</small></div></div>`,"glass box",155,0);
   pop("scheduled",22.6,24.24,800,764,369,check()+"Reminder scheduled","glass island",0,48)
 }
 function shop(t){
   heading(5,"生成购物清单","从家庭留言中提取商品，购买前由你确认",true);
   const goods=["Milk","Oats","Coffee"],prices=["$4.20","$3.50","$12.00"];
   pop("pantry",24.95,30.59,423,551,661,name("Home","Home　·　Shared list")+`<div class="quote" style="font-size:35px">Could you pick these up?</div><div class="line" style="margin-top:25px">${goods.map((g,i)=>`<span class="chip" style="opacity:${1-.57*step(t,26.04+i*.48,.3)}">${g}</span>`).join("")}</div>`,"glass box",0,126);
   const sum=prices.reduce((v,p,i)=>v+Number(p.slice(1))*step(t,26.18+i*.48,.39),0);
   pop("basket",25.59,30.61,1138,456,636,`<div class="spread"><h2>Weekly shop</h2>${icon("Basket",40)}</div><div style="margin:30px 0">${goods.map((g,i)=>`<div class="spread" style="height:93px;border-top:1px solid #20234020"><div class="line" style="transform:translateX(${-70*(1-spring((t-26.16-i*.48)/.75))}px);opacity:${step(t,26.13+i*.48,.26)}">${symbol("Bag",29)}<strong>${g}</strong></div><span style="opacity:${step(t,26.35+i*.48,.22)}">${prices[i]}</span></div>`).join("")}</div><div class="spread"><h2>$${sum.toFixed(2)}</h2>${pill(t>=29.1?"Saved for review":"Review basket",t>=29.1?"Check":"Next",true)}</div>`,"glass box",210,0);
   goods.forEach((g,i)=>{
     const u=clamp((t-25.91-i*.48)/.58);
     if(u>0&&u<1)place('flying'+i,mix(210+i*122,971,smooth(u)),mix(620,353+93*i,step(u,.43,.57))-32*Math.sin(u*Math.PI),148,pill(g,'Bag',true),Math.sin(u*Math.PI),1.08,0,'z-index:6');
   });
   cursor(1286,662,28.45);
   pop("guard",29.12,30.57,1138,804,431,icon("Clock",25)+"No payment made","glass island")
 }
 function reply(t){
   heading(6,"代拟消息回复","结合日程起草，发送前由你确认");
   const txt="7 works for me. See you there!";
   pop("chat2",31.38,37.18,752,342,859,name("WeChat","WeChat　·　Mia")+'<div class="quote" style="margin-top:16px">Does 7 still work for you?</div>',"glass box",-160,0);
   pop("ref",32.02,37.12,1121,451,421,icon("Calendar",26)+"Dinner with Mia　·　7 PM","glass island",160,0,1,"z-index:4");
   const count=clamp((t-32.93)/1.65),sent=t>=35.99;
   pop("draft",32.56,37.3,842,637,944,`<div class="line">${logo(42)}<b>Suggested reply</b></div><div class="quote" style="height:57px">${txt.slice(0,Math.round(count*txt.length))}<span style="opacity:${count<1?1:0};color:var(--ink)">│</span></div><div class="spread" style="margin-top:25px"><small>${sent?'Nothing sent':'Waiting for approval'}</small>${pill(sent?'Draft saved':'Save draft',sent?'Check':'Book',true)}</div>`,"glass box",110,80);
   cursor(1188,729,35.34);
 }
 function bento(t){
   const close=step(t,42.61,.94);
   const tile=(i,x,y,w,h,title,inner,style="")=>{
     let a=37.44+i*.142,enter=spring((t-a)/1.08);
     let contract=step(t,42.5+(5-i)*.052,.78);
     const k=(1-contract)*(1+(1-enter)*.61);
     place('tile'+i,800+(x-800)*k,450+(y-450)*k,w,`<div class="tilehead">${title}</div>${inner}`,step(t,a,.3)*(1-contract),(.57+.43*enter)*(1-.83*contract),0,`height:${h}px;${style}`,"glass board")
   };
   const graphic=(ic,txt)=>`<div class="line" style="justify-content:center">${symbol(ic,38)}<strong>${txt}</strong></div>`;
   tile(0,286,271,420,382,"跨应用联动",`<div style="display:grid;grid-template-columns:repeat(3,80px);gap:20px 23px">${channels.map((ic,j)=>`<div style="transform:translateY(${5*Math.sin(2.3*t+j)}px)">${symbol(ic,39)}</div>`).join("")}</div>`);
   tile(1,800,194,562,228,"自动调整日程",`<div class="line" style="font-size:46px;letter-spacing:-.05em"><s style="opacity:.47">6:00</s>${icon("Arrow",48)}<b style="color:#5641b8">7:00 PM</b></div>`);
   tile(2,1314,281,420,402,"联动更新行程",`<div style="width:88%"><div class="spread" style="font-size:42px"><b>HND</b><div style="transform:translateX(${9*Math.sin(t*3)}px) rotate(90deg)">${icon('Travel',49)}</div><b>CTS</b></div><div class="rule"></div><div class="line" style="justify-content:center">${check()}Trip updated</div></div>`);
   tile(3,286,653,420,334,"提取截止时间",`<div style="transform:rotate(${Math.sin(t*6)*6}deg);color:#754085">${icon("Bell",66)}</div><b style="font-size:43px;margin-top:-12px">4:30 PM</b>`);
   tile(4,800,708,562,224,"代拟消息回复",`<div class="answer">7 works for me. See you there!</div>`);
   tile(5,1314,663,420,314,"生成购物清单",graphic("Basket","3 items")+'<div class="minor" style="margin-top:-10px">Ready for review</div>');
   const arrived=spring((t-37.26)/1.05);
   place("central",800,450,533,`<div class="line" style="gap:25px;justify-content:center">${logo(117)}<b style="font-size:104px;letter-spacing:-.08em">Ivy</b></div>`,step(t,37.26,.28),.22+.78*arrived+close*.22,0,"z-index:6");
   pop("endline",43.24,46,800,607,900,'<div style="text-align:center;font-size:40px;font-weight:550;letter-spacing:-.05em">Your personal agent.</div>',"",0,31);
 }
 return t=>{
   frame++;time=t;liquid(t);
   if(t<2.51){
     pop('open',-.14,2.51,800,394,580,`<div class="line" style="justify-content:center;gap:27px">${logo(149)}<b style="font-size:147px;letter-spacing:-.084em">Ivy</b></div>`,"",0,98,.98,"",-9);
     pop("intro",.3,2.36,800,568,900,'<div style="text-align:center;font-size:49px;font-weight:600">从消息到行动</div>',"",0,48);
   }
   [connect,dinner,trip,deadline,shop,reply,bento].forEach((fn,i)=>{
     if(t>=cuts[i+1]&&t<(cuts[i+2]||46)+.12)fn(t)
   });
   for(let [k,el] of cache)if(el.frame!==frame){el.remove();cache.delete(k)}
 };
};
