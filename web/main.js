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
const paint=window.createIvyFilm({film,icon,logo,symbol,pill,channels,clamp,smooth,spring});
function size(){film.style.transform="translate("+Math.max(0,(innerWidth-innerHeight*16/9)/2)+"px,"+Math.max(0,(innerHeight-innerWidth*9/16)/2)+"px) scale("+Math.min(innerWidth/1600,innerHeight/900)+")"}
size();window.addEventListener("resize",size);
const fx=$("#fx");
$("#sound").onclick=()=>{fx.muted=!fx.muted;$("#sound").textContent=fx.muted?"Unmute":"Mute";$("#sound").setAttribute("aria-pressed",String(fx.muted))};
let start=0,at=0,playing=false,raf;
function frame(){if(!playing)return;at=Math.min(85,(performance.now()-start)/1000);if(!fx.paused&&Math.abs(fx.currentTime-at)>.12)fx.currentTime=at;paint(at);$("#seek").value=at;if(at>=85){fx.pause();playing=false;$("#toggle").textContent="Replay"}else raf=requestAnimationFrame(frame)}
function play(){if(at>=85)at=0;playing=true;fx.currentTime=at;fx.play().catch(()=>{});start=performance.now()-at*1000;$("#toggle").textContent="Pause";frame()}
function pause(){fx.pause();playing=false;cancelAnimationFrame(raf);$("#toggle").textContent="Play"}
$("#seek").oninput=e=>{pause();at=+e.target.value;fx.currentTime=at;paint(at)};
$("#toggle").onclick=()=>playing?pause():play();
function movie(record=false){$("#mac").hidden=true;desk.hidden=true;film.hidden=false;controls.hidden=record;at=0;if(!record)play()}
function back(){pause();$("#mac").hidden=false;film.hidden=true;desk.hidden=false;controls.hidden=true;$("#wall").style.transform="scale(1.08)"}
$("#exit").onclick=back;

document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!film.hidden)back()});

window.paint=paint;
window.ivyUI={logo,icon,symbol,pill,channels,movie};
if(location.hash==="#capture")movie(true);else back();
}
