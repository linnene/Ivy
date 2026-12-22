"use strict";
{
const $=q=>document.querySelector(q),world=$("#world"),film=$("#film"),desk=$("#desk"),controls=$("#controls");
const paths={
leaf:"M12 21C12 14 13 10 18 6M12 16C4 13 5 7 4 5c4 0 7 1 8 4C14 4 19 4 22 3c-1 5-1 13-10 13ZM12 18C8 19 4 17 2 12c4 0 8 0 10 6",
WeChat:"M12 14H8l-4 2 1-3C0 10 2 4 9 4c4 0 7 2 7 5M22 15c0-6-12-6-12 0 0 3 3 5 7 4l4 1-1-2q2-1 2-3M7 8h.2M11 8h.2M14 14h.2M18 14h.2",
QQ:"M4 6Q4 2 12 2t8 6v5q0 5-8 5l-6 4 1-5q-3-1-3-5zM8 9h.1M12 9h.1M16 9h.1",
Mail:"M3 5h18v14H3zM3 6l9 7 9-7",Calendar:"M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2",
Home:"M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9",
Travel:"M3 11l7-2V4q2-5 4 0v5l8 3v2l-8-1v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 1z",
Bell:"M4 17h16q-2-2-2-7a6 6 0 0 0-12 0q0 5-2 7M10 20q2 3 4 0",
Basket:"M3 9h18l-2 11H5zM7 9l4-6m6 6-4-6M9 13v3m6-3v3",
Check:"M4 12l5 5L20 6",Clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2",
Mic:"M12 3v18M8 6v12M4 9v6M16 5v14M20 9v6",
Next:"M9 5l7 7-7 7",Send:"M3 11l18-8-7 18-3-8zM11 13 21 3",Play:"M7 4v16l13-8z",
Grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
Settings:"M2 7h6m5 0h9M2 17h10m5 0h5M8 5h5v4H8zM12 15h5v4h-5z",
Bag:"M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4",
Add:"M12 4v16M4 12h16",Close:"M6 6l12 12M6 18 18 6",
Undo:"M9 5 3 11l6 6M4 11h10q6 0 6 8",Arrow:"M3 12h18m-7-7 7 7-7 7",
Pin:"M19 10q0 4-7 12-7-8-7-12a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
Book:"M4 3h16v18H4zM8 3v18m3-13h5m-5 4h4"};
const icon=(n,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="${n==='leaf'?1.7:1.6}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const logo=(n=42)=>`<div class="logo" style="width:${n}px;height:${n}px">${icon("leaf",n*.73)}</div>`;
const symbol=(n,s=34)=>`<div class="symbol">${icon(n,s)}</div>`;
const pill=(label,ic="",dark=false)=>`<span class="pill ${dark?'dark':''}">${ic?icon(ic,21):''}${label}</span>`;
const channels=["WeChat","QQ","Mail","Calendar","Travel","Home"];
function wallpaper(){
 const a=document.createElement("canvas");a.width=2400;a.height=1600;const c=a.getContext("2d");c.scale(1.5,1.5);
 function grad(x,y,X,Y,k){let g=c.createLinearGradient(x,y,X,Y);k.forEach(([u,col])=>g.addColorStop(u,col));return g}
 c.fillStyle=grad(0,0,1400,910,[[0,"#cdcadd"],[.28,"#eee6e0"],[.63,"#ebe9f1"],[1,"#a2a7be"]]);c.fillRect(0,0,1600,1100);
 function ribbon(d,colors,from,to){const p=new Path2D(d);c.fillStyle=grad(...from,...to,colors);c.fill(p);c.strokeStyle="#ffffff94";c.lineWidth=1.4;c.stroke(p)}
 ribbon("M-20 820 C280 200 810 840 1290 -20 L1630 -20 L1630 1300 L-20 1300Z",[[0,"#d7cfee"],[.24,"#fcfaff"],[.45,"#b8b8ce"],[.67,"#9199b3"],[1,"#e6dfde"]],[610,300],[890,945]);
 ribbon("M-20 460 C280 890 960 360 1460 -20 L1630 -20 L1630 1300 L-20 1300Z",[[0,"#fdfdfd"],[.16,"#e7e0eb"],[.44,"#a8b3d2"],[.73,"#777e9b"],[1,"#d3d8e4"]],[580,325],[880,910]);
 ribbon("M-10 300 C240 570 690 1050 1640 240 L1640 1420 L-10 1420Z",[[0,"#9fa4bd"],[.27,"#dad7e6"],[.47,"#fdf2e9"],[.66,"#dfc4c2"],[.84,"#b5b3c6"],[1,"#a3acc3"]],[300,830],[1400,330]);
 ribbon("M-10 340 C380 1100 1160 920 1610 110 L1620 1120 L-10 1120Z",[[0,"#f6f1f4"],[.42,"#e1dde6"],[.78,"#a2a9bf"],[1,"#858caa"]],[820,620],[1510,830]);
 $("#wall").style.backgroundImage="url("+a.toDataURL("image/jpeg",.96)+")";
}
wallpaper();
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),spring=x=>x<=0?0:1-Math.exp(-7*x)*(Math.cos(8*x)+.4*Math.sin(8*x));
const layers=new Map();let tick=0;
function node(id,x,y,w,html,opacity=1,z=1,rot=0,kind=""){
 let el=layers.get(id);if(!el){el=document.createElement("div");film.appendChild(el);layers.set(id,el)}
 el.frame=tick;
 if(el.last!==html){el.innerHTML=html;el.last=html}
 el.className="node "+kind;el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;opacity:${clamp(opacity)};transform:translate(-50%,-50%) scale(${z}) rotate(${rot}deg)`;
}
const block=(title,desc,ic,right="")=>`<div class="row">${symbol(ic,30)}<div class="grow"><strong>${title}</strong><small>${desc}</small></div>${right}</div>`;
const msg=(ic,label,title,txt)=>`<div class="line">${symbol(ic)}<div class="grow"><div class="cap">${label}</div><h3 style="margin-top:5px">${title}</h3></div><small>now</small></div><div class="bubble">${txt}</div>`;
const top=(ic,title,label)=>`<div class="line">${symbol(ic)}<div class="grow"><small>${label}</small><h3>${title}</h3></div></div>`;
function paint(t){
 tick++;
 $("#wall").style.transform=`scale(1.11) translate(${3*Math.sin(t*.24)}%,${2.8*Math.cos(t*.34)}%)`;
 function show(id,start,end,x,y,w,html,kind="glass box",dx=0,dy=52,initial=.82,scale=1,rot=0){
   if(t<start||t>=end)return;
   const enter=spring((t-start)/.88),out=smooth((t-end+.38)/.38);
   node(id,x+dx*(1-enter),y+dy*(1-enter)-out*38,w,html,smooth((t-start)/.24)*(1-out),(initial+(1-initial)*enter)*scale*(1-.085*out),rot*(1-enter),kind)
 }
 function island(start,end,title,ic="Check",width=340){
   show("bar",start,end,800,116,width,logo(42)+`<span>${title}</span>`+icon(ic,25),"glass island",0,-70,.45)
 }
 function pointer(start,x,y,dx,dy,d=.72){
   let u=(t-start)/d;if(u<0||u>1.55)return;
   let z=smooth(u),p=clamp((u-1)*2.2);
   node("cursor",x+dx*(1-z),y+dy*(1-z),54,`<svg width="62" height="62" viewBox="0 0 62 62"><circle cx="27" cy="27" r="${3+24*p}" stroke="white" opacity="${1-p}" stroke-width="3" fill="none"/><path d="M25 22L26 50L33 43L40 56L46 52L39 40L50 39Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="#16161b"/></svg>`,smooth(u*5)*(1-smooth((u-1.25)*4)),1-.18*Math.sin(p*Math.PI))
 }
 if(t<5.5){
   const launch=smooth((t-1.35)/.65),exit=smooth((t-4.62)/.88);
   for(let i=0;i<3;i++){
     let v=clamp((t-.1-i*.15)/3);let n=150+v*630;
     node("ring"+i,800,415,n,`<div class="orb" style="width:${n}px;height:${n}px"></div>`,Math.sin(v*Math.PI)*.82,1,0,"line");
   }
   show("leaf",.04,5.45,800,366+launch*48,154,logo(154),"",0,90,.1,1-.33*launch+.48*exit,-20);
   show("title",.33,1.99,800,520,780,'<h1 style="text-align:center">Ivy</h1>',"");
   channels.forEach((s,i)=>{
     let a=i*Math.PI/3+.27*(t-2.2)-.58;
     let r=1-exit;
     show("orbit"+i,1.4+i*.095,5.27,800+r*Math.cos(a)*455,418+r*Math.sin(a)*255,174,icon(s,43)+`<strong style="font-size:21px">${s}</strong>`,"glass island",0,50,.2,1-.6*exit,i%2?10:-10)
   });
   show("scope",2.69,5.18,800,795,370,logo(42)+"6 sources connected"+icon('Check'),"glass island")
 }
 if(t>=5.1&&t<13.6){
   let dock=smooth((t-6.78)/.75);
   show("invite",5.12,13.03,800-388*dock,430-37*dock,620,msg("WeChat","WeChat · Mia","Friday dinner","Can we move dinner to <b>7 PM</b>?<br>Same place. See you there!"),"glass msg",0,-100,.48,1.15-.2*dock);
   island(7.02,9.7,"Checking your evening","Clock",390);
   const shift=spring((t-8.7)/1.2);
   show("schedule",6.94,13.43,1118,455,663,`<div class="spread"><h2>Friday, May 14</h2>${icon("Calendar",36)}</div><div style="position:relative;height:307px;margin-top:39px">${[5,6,7,8].map(n=>`<div class="line" style="height:81px;align-items:flex-start"><small style="width:75px;margin:0">${n} PM</small><div class="grow" style="height:1px;background:#21212521;margin-top:13px"></div></div>`).join("")}<div style="position:absolute;top:${79+81*shift}px;left:93px;right:0;background:#23232b;color:white;padding:15px 23px;border-radius:17px" class="spread"><b>Dinner with Mia</b>${shift>.5?"7:00":"6:00"} PM</div></div>`,"glass box",250,0,.7);
   island(9.72,13.32,"Calendar updated","Check",365);
   show("alarm",9.5,13.28,412,631,574,top("Bell","Leave at 6:30 PM","Travel time · 30 min"),"glass msg",0,80,.76)
 }
 if(t>=13&&t<20.55){
   let f=smooth((t-14.8)/.6);
   show("ticket",13.06,20.45,800-335*f,450,695,top("Mail","Your flight is delayed","Mail · Airline update")+'<div class="rule"></div><div class="spread"><h1>HND</h1>'+icon("Travel",60)+'<h1>CTS</h1></div><div class="spread"><small>Tokyo</small><small>Sapporo</small></div><div class="rule"></div><div class="spread"><small>New departure</small><h3><s style="color:#888;font-weight:400">12:10</s>　14:30</h3></div>',"glass box",-280,20,.82,1.16-.22*f,-9);
   island(15,17.25,"Replanning your trip","Travel",380);
   island(17.25,20.4,"Trip updated","Check",280);
   [["Leave for Haneda","11:00 AM","Travel"],["Flight to Sapporo","2:30 PM","Calendar"],["Pickup reminder","4:00 PM","Bell"]].forEach(([name,time,key],i)=>{
      let a=15.04+i*.65;
      show("trip"+i,a,20.4,1152,293+i*160,590,top(key,name,time)+`<span style="opacity:${smooth((t-a-.45)/.2)}">${icon("Check",33)}</span>`,"glass msg spread",160,10,.9)
   });
 }
 if(t>=20.05&&t<24.9){
   show("class",20.07,24.62,800,315,762,msg("QQ","QQ · Class group","Photo club","Send your photos by <b>Friday, 5 PM</b>."),"glass msg",0,75,.58);
   show("deadline",21.58,24.82,800,543,680,top("Bell","Submit photos","Friday · 4:30 PM")+pill("Added","Check",true),"glass msg spread",0,-60,.78);
   island(22.61,24.8,"30 min before the deadline","Clock",445)
 }
 if(t>=24.39&&t<31.84){
   const shrink=smooth((t-25.8)/.75);
   show("pantry",24.42,31.56,800-396*shrink,448,552,msg("Home","Home · Shared list","Running low","Could you pick up some milk, oats and coffee?"),"glass msg",0,-100,.67,1.15-.22*shrink);
   show("shop",25.93,31.78,1087,460,696,`<div class="spread"><h2>Weekly shop</h2>${icon('Basket',39)}</div><div style="height:309px">${[["Oat milk","1 litre","$4.20"],["Rolled oats","500 g","$3.50"],["Coffee beans","250 g","$12.00"]].map((r,i)=>`<div style="transform:translateX(${(1-spring((t-26.35-i*.36)/.74))*48}px);opacity:${smooth((t-26.35-i*.36)/.27)}">${block(r[0],r[1],"Bag",r[2])}</div>`).join('')}</div><div class="rule"></div><div class="spread"><h3>$19.70</h3>${pill(t<29.62?"Review basket":"Saved for review",t<29.62?"Next":"Check",true)}</div>`,"glass box",210,0,.73);
   island(27.45,31.67,"Approval required","Clock",340);
   pointer(28.86,1311,679,166,114);
   show("saved",29.68,31.69,406,663,405,'No payment made'+icon('Check'),"glass island")
 }
 if(t>=31.36&&t<38.97){
   const reply="7 works for me. See you there!";
   show("mia",31.4,38.73,800,302,832,msg("WeChat","WeChat · Mia","Dinner tonight","Does 7 still work for you?"),"glass msg",0,90,.68);
   let clip=Math.max(0,Math.floor((t-33.01)*17));
   const approval=smooth((t-36.61)/.35);
   show("reply",32.53,38.88,800,601,832,`<div class="line">${logo(45)}<b>Suggested reply</b></div><div style="margin:29px 0;height:41px;font-size:32px;">${reply.slice(0,clip)}<span style="opacity:${clip<reply.length?1:0}">│</span></div><div class="spread"><small>${approval>.5?'Saved locally':'Waiting for you'}</small>${pill(approval>.5?"Draft saved":"Save draft",approval>.5?"Check":"Book",true)}</div>`,"glass box",0,80,.78);
   pointer(35.9,1090,692,175,82);
   island(36.75,38.82,"Ready for your review","Check",385)
 }
 if(t>=38.48&&t<42.64){
   let done=smooth((t-41.83)/.71);
   show("recap",38.53,42.57,800,451,800,`<div class="line">${logo(69)}<h2>Today, with Ivy</h2></div><div class="rule"></div>${[["Calendar","Dinner rescheduled","7:00 PM"],["Travel","Trip updated","3 changes"],["Bell","Photos due Friday","4:30 PM"],["Basket","Basket & reply","Review"]].map(([key,label,desc],i)=>`<div class="spread" style="height:94px;opacity:${smooth((t-38.79-i*.33)/.25)};transform:translateY(${40*(1-spring((t-38.79-i*.33)/.8))}px)"><div class="line">${symbol(key)}${label}</div>${pill(desc)}</div>`).join('')}`,"glass box",0,68,.7,1-done*.72)
 }
 if(t>=42.05){
   show("fin",42.09,46,800,395,320,logo(135)+"<h1>Ivy</h1>","line",0,80,.32);
   show("slogan",42.59,46,800,552,980,'<div style="font-size:38px;letter-spacing:-.04em;text-align:center">A little more room in your day.</div>',"",0,26,.99)
 }
 for(let [k,el] of layers)if(el.frame!==tick){el.remove();layers.delete(k)}
}
function size(){film.style.transform="translate("+Math.max(0,(innerWidth-innerHeight*16/9)/2)+"px,"+Math.max(0,(innerHeight-innerWidth*9/16)/2)+"px) scale("+Math.min(innerWidth/1600,innerHeight/900)+")"}
size();window.addEventListener("resize",size);
let start=0,at=0,playing=false,raf;
function frame(){if(!playing)return;at=Math.min(45,(performance.now()-start)/1000);paint(at);$("#seek").value=at;if(at>=45){playing=false;$("#toggle").textContent="Replay"}else raf=requestAnimationFrame(frame)}
function play(){if(at>=45)at=0;playing=true;start=performance.now()-at*1000;$("#toggle").textContent="Pause";frame()}
function pause(){playing=false;cancelAnimationFrame(raf);$("#toggle").textContent="Play"}
$("#seek").oninput=e=>{pause();at=+e.target.value;paint(at)};
$("#toggle").onclick=()=>playing?pause():play();
function movie(record=false){desk.hidden=true;film.hidden=false;controls.hidden=record;at=0;if(!record)play()}
function back(){pause();film.hidden=true;desk.hidden=false;controls.hidden=true;$("#wall").style.transform="scale(1.08)"}
$("#exit").onclick=back;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!film.hidden)back()});

window.paint=paint;
window.ivyUI={logo,icon,symbol,pill,channels,movie};
if(location.hash==="#capture")movie(true);else back();
}
