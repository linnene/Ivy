(()=>{

 const mac=document.querySelector("#mac"),desk=document.querySelector("#desk");
 if(location.hash==="#capture")return;
 const {logo,icon,movie}=window.ivyUI,{state,action}=window.ivyDesk;
 const {chat,mail,peak,avatar}=window.ivyDesktop({icon});
 const $=s=>mac.querySelector(s);
 const clean=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
 const btn=(key,text,cl="",tip="")=>`<button class="${cl}" data-m="${key}" ${tip?`aria-label="${tip}" title="${tip}"`:""}>${text}</button>`;
 const act=(k,t,dark=false)=>btn(k,t,"act"+(dark?" primary":""));
 const apps={Maps:["Pin","#4bd2bd","#2668dd"],Mail:["Mail","#41c7fb","#135fef"],WeChat:["WeChat","#63e95a","#02b544"],QQ:["QQ","#4ed5ff","#1e84ff"],Calendar:["Calendar","white","white"],Notes:["Book","#ffce41","#f08917"],Peak:["Pin","#507762","#123e39"],Ivy:["leaf","#43444c","#090911"]};
 const menuList=Object.keys(apps),windows=new Map(),drafts={};
 let stopAdapter=null;
 let top=12,current="",tid=0,mid=0,menu="",drag=null;
 const badge=k=>{
   const [im,a,b]=apps[k];
   let art=icon(im,42);
   if(k==="WeChat")art='<svg viewBox="0 0 44 44"><path fill="white" d="M4 34l2-6C-6 11 17-3 31 11c10 11-1 22-14 21l-6-1z"/><ellipse cx="30" cy="28" rx="14" ry="12" stroke="#19c64b" fill="white"/><path fill="white" d="M32 37l9 5-2-8"/><g fill="#238747"><circle cx="12" cy="16" r="2"/><circle cx="24" cy="16" r="2"/><circle cx="25" cy="26" r="1.7"/><circle cx="35" cy="26" r="1.7"/></g></svg>';
   if(k==="Peak")art='<svg viewBox="0 0 40 40"><path d="M2 33L20 5l18 28Z" fill="#def6a0"/><path d="M20 19l8 14H12Z" fill="#295749"/></svg>';
   if(k==="Calendar")art='14';
   if(k==="Notes")art='<svg viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="6" fill="#fff"/><path stroke="#d8d8dc" d="M2 11h36M2 19h36M2 27h36"/><path stroke="#ef8d54" stroke-dasharray="2 2" d="M3 6h34"/></svg>';
   return `<span class="dico ${k.toLowerCase()}" style="background:linear-gradient(${a},${b})">${art}</span>`;
 };
 mac.innerHTML=`<canvas id="land" width="1920" height="1200"></canvas><div id="bar"></div><div id="dock">${menuList.map(k=>(k==="Ivy"?'<span class="cut"></span>':'')+btn("app:"+k,badge(k),"",k)).join("")}</div><div id="notice"></div><div id="drop"></div>`;
 // A deterministic alpine sunset. Reflected ridges and fine ripples are drawn once.
 function landscape(){
   const c=$("#land").getContext("2d");
   let seed=5139;
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   const gradient=(a,b,stops)=>{let g=c.createLinearGradient(0,a,0,b);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g};
   c.fillStyle=gradient(0,720,["#668bc3","#a2b5e3","#efbdbc","#ffdbac"]);c.fillRect(0,0,1920,1200);
   const glow=c.createRadialGradient(1554,454,17,1554,454,648);
   glow.addColorStop(0,"#fffbca");glow.addColorStop(.17,"#ffd39990");glow.addColorStop(1,"#ffe2cf00");c.fillStyle=glow;c.fillRect(0,0,1920,770);
   c.fillStyle="#fff8d4";c.beginPath();c.arc(1554,454,62,0,Math.PI*2);c.fill();
   function ridge(points,colors,amount){
     c.beginPath();c.moveTo(0,751);
     let jitter=0;
     for(let x=0;x<1920;x++){
       const u=x*(points.length-1)/1920,p=u|0;
       jitter=.94*jitter+amount*(rand()-.5);
       c.lineTo(x,points[p]+(points[p+1]-points[p])*(u-p)+jitter+Math.sin(x/20)*4);
     }
     c.lineTo(1920,751);c.fillStyle=gradient(Math.min(...points),751,colors);c.fill();
   }
   ridge([366,294,375,351,444,390,506,427,499,549,516,573,470,491,343],["#7177a9","#e59997","#ffcdab"],4);
   ridge([345,422,391,503,537,524,588,555,630,561,588,514,454,489,384,351],["#555d9b","#a07daf","#efacac"],3);
   ridge([264,345,416,523,530,614,563,653,614,678,699,654,623,632,538,482,397],["#263d75","#6869a2","#bb84a6"],3);
   ridge([430,514,562,638,652,714,711,766,755,698,633,591,468],["#222f62","#50629c"],4);
   c.save();c.translate(0,1500);c.scale(1,-1);c.drawImage(c.canvas,0,0,1920,750,0,0,1920,750);c.restore();
   c.fillStyle=gradient(750,1200,["#ffe6cd42","#9886c457","#112354a3"]);c.fillRect(0,750,1920,450);
   for(let i=0;i<13500;i++){
     const x=rand()*1920,y=750+rand()*450;
     c.fillStyle=Math.abs(x-1554)<(rand()*130+22)?"#ffdfa449":rand()>.5?"#37457118":"#ffffff14";
     c.fillRect(x,y,3+rand()*57,rand()*2);
   }
 }
 landscape();
 function menuBar(){
   $("#bar").innerHTML=btn("menu:Apps",icon("leaf",20),"","Applications")+btn("menu:Apps","<b>"+(current||"Desktop")+"</b>")+btn("menu:Window","Window","wide")+btn("menu:Demo","Demo","narrow")+btn("app:Adapt",icon("Add",15)+"新应用","newApp","适配新应用")+'<div class="spacer"></div>'+btn("film",icon("Play",14)+"Watch 85s","watch")+btn("menu:Ivy",icon("leaf",19)+"Ivy","","Ivy menu")+btn("view:Sources",icon("Settings",17),"wide","Sources")+btn("app:Calendar","Fri May 14　4:05 PM","narrow");
   $("#dock").querySelectorAll("button").forEach(b=>b.classList.toggle("on",windows.has(b.dataset.m.split(":")[1])));
 }
 function down(which){
   const entries=which==="Apps"?[["app:Adapt","适配新应用"],...menuList.map(k=>["app:"+k,k])]:which==="Ivy"?[["view:Today","Open Ivy"],["view:Daybook","Daybook"],["view:Review","Review drafts"],["view:Sources","Connected sources"]]:which==="Window"?[["desktop","Show desktop"],...Array.from(windows.keys(),k=>["app:"+k,k])]:[["film","Watch 85s"],["reset","Reset desktop"],["view:Daybook","Daily record"]];
   menu=menu===which?"":which;
   $("#drop").innerHTML=menu?`<div class="popmenu" style="${which==="Ivy"?"":"left:14px"}">${entries.map(([k,t])=>btn(k,t)).join("")}</div>`:"";
 }
 const contacts=[["Mia","今晚七点一起吃饭吗？",1],["我们一家人","记得买牛奶、燕麦和咖啡。",2],["小林","市集的海报改好了吗？",3],["旅行计划","明天航班延误了。",4],["阿远","投稿记得附上作品名。",5]];
 function chatBody(q){
   const index=q?0:tid,list=q?[["摄影社 (36)","周五 17:00 前交照片",5]]:contacts;
   const tmp=document.createElement("div");
   tmp.innerHTML=chat(q?"qq":index===1?"family":"reply",1,0);
   const [n,desc,p]=list[index],key=q?"qq":index;
   const log=index<2?tmp.querySelector(".history").innerHTML:`<div class="stamp">今天</div><div class="native-line">${avatar(p,36)}<div class="chat-text">${desc}</div></div>`;
   return `<div class="mchat ${q?"qq-ui":""}"><div class="rail">${avatar(0,33)}${btn("app:"+(q?"QQ":"WeChat"),icon(q?"QQ":"WeChat",25),"","Messages")}${btn("view:Sources",icon("Settings",22),"","Sources")}</div><div class="people"><input placeholder="搜索" aria-label="Search contacts">${list.map(([title,excerpt,i],j)=>btn(q?"app:QQ":"thread:"+j,avatar(i,35)+`<span>${title}<small>${excerpt}</small></span>`,j===index?"pickedThread":"")).join("")}</div><div class="thread"><div class="who">${n}${btn("notify",icon("leaf",22),"","Ivy")}</div><div class="history">${log}</div><div class="composer"><textarea data-draft="${key}" placeholder="输入消息…" aria-label="Message">${clean(drafts[key]||"")}</textarea><div class="spread"><span>Local demo</span>${btn("save","保存草稿")}</div></div></div></div>`;
 }

 function notice(title,info,buttons=""){
   $("#notice").innerHTML=`<div class="toast"><div class="line">${logo(26)}<b>Ivy</b><small>Personal agent</small>${btn("dismiss",icon("Close",15),"x","Dismiss")}</div><h3>${title}</h3><p>${info}</p>${buttons?`<div class="acts">${buttons}</div>`:""}</div>`;
 }
 function hint(k){
   if(k==="Adapt"){$("#notice").innerHTML="";return}
   const s=state(),open=act("view:Daybook","查看记录"),blocked=(...keys)=>keys.some(x=>s.disabled.has(x)),off=()=>notice("Ivy 暂停读取此来源","你可以在 Sources 管理演示授权。",act("view:Sources","管理来源"));
   if(!k){$("#notice").innerHTML="";return}
   if(blocked(k))return off();
   if(k==="WeChat"){
     if(tid===0){
       if(blocked("Calendar","Peak"))return off();
       notice("七点和攀岩课冲突了",`19:30 下课，路上还要 ${s.travel} 分钟。<br>建议和 Mia 约在 <b>${s.at}</b>。`,act("app:Calendar","查看日历")+act("fill","填入回复草稿",true));
     }else if(tid===1){
       if(blocked("Home"))return off();
       notice("家庭采购清单","牛奶、燕麦、咖啡，合计 ¥19.70。<br>已整理清单，未下单。",act("detail:3","核对清单",true));
     }else if(tid===2)hint("Notes");else if(tid===3)hint("Mail");else hint("QQ");
   }
   if(k==="Mail"){
     if(mid===2)return hint("QQ");
     if(mid===1)return notice("酒店预订","入住信息已确认，无需改动。",open);
     if(blocked("Travel","Calendar"))return off();
     const ready=s.auto&&s.status[1]!=="Undone";
     notice("明天的航班有变动",ready?"14:30 起飞，建议 11:00 出发。<br>已同步到演示日历。":"日历未更新，原定 12:10 起飞。",act("detail:1","查看变更")+act("app:Calendar","打开日历",true));
   }
   if(k==="Maps"){
     if(blocked("Calendar"))return off();
     notice("上班路线",`九点到公司。按 ${s.minutes} 分钟车程，建议 <b>${s.minutes===40?"08:20":"08:35"}</b> 出门。`,open);
   }
   if(k==="QQ")notice("摄影社投稿",s.received?"已收到提交回执，取消 16:30 提醒。":s.status[2]==="Undone"?"提醒已撤销。":"周五 17:00 截止，16:30 提醒你。",blocked("Gallery")||s.status[2]==="Undone"?open:act("submit",s.received?"重置回执":"模拟投稿成功",true));
   if(k==="Notes")notice("会议待办",s.done?"海报预览已完成。":"修改市集海报，15:00 前发预览。<br>已关联市集海报_v3.pdf。",act("work",s.done?"重新打开":"标为完成",true));
   if(k==="Calendar"||k==="Peak"){
     if(blocked("Calendar","Peak","WeChat"))return off();
     notice("晚餐时间建议",`攀岩结束后预留 ${s.travel} 分钟路程，最早 ${s.at} 见面。`,act("detail:0","调整路程")+act("app:WeChat","返回微信",true));
   }
 }
 function content(k){
   const s=state(),changed=s.auto&&!s.disabled.has("Mail")&&!s.disabled.has("Travel")&&s.status[1]!=="Undone";
   if(k==="WeChat"||k==="QQ")return chatBody(k==="QQ");
   if(k==="Mail"){
     const letters=[["North Air","航班时间调整通知"],["海岸酒店","预订已确认"],["摄影社","春季摄影展"]];
     const temp=document.createElement("div");temp.innerHTML=mail(0,1);
     return `<div class="msplit"><div class="people">${letters.map(([src,subject],i)=>btn("mail:"+i,`<span><b>${src}</b><small>${subject}</small></span>`,mid===i?"pickedThread":"")).join("")}</div><div class="mpage"><small>${letters[mid][0]}　 ·　 InBox</small><h2>${letters[mid][1]}</h2>${mid===0?'<p>您好，您明天的航班起飞时间已有调整。</p>'+temp.querySelector(".airline").outerHTML:mid===1?"<p>您的预订已确认。周六 15:00 起可办理入住。</p>":"<p>周五 17:00 前请提交照片，记得附上作品名。</p>"}<hr>${act("notify","查看 Ivy 建议")}</div></div>`;
   }
   if(k==="Peak"){
     const tmp=document.createElement("div");tmp.innerHTML=peak(1,[0,0,0]);
     return '<div class="peakcard">'+tmp.querySelector(".pass").outerHTML+"</div>";
   }
   if(k==="Notes")return `<div class="mpage"><small>备忘录　 /　 宣传组　 ·　 5 月 14 日</small><h2>夏日市集周会</h2><p>小林负责摊位图，周一前交。</p><p class="paper">${s.done?"✓ ":""}我来改海报，今天 15:00 前发预览。</p><p>阿远确认现场桌椅数量。</p><div class="spread"><div class="filetag">${icon("Book")}市集海报_v3.pdf</div>${act("work",s.done?"重新打开待办":"标为完成",true)}</div></div>`;
   if(k==="Calendar"){
     const event=(time,name,key)=>`<div class="event"><strong>${time}</strong><span>${name}</span>${act(key,"查看")}</div>`;
     return `<div class="mpage"><small>Friday　/　May 14</small><h2>今天的安排</h2>${event("09:00","到公司","app:Maps")}${event("18:30","室内攀岩　·　江畔馆","app:Peak")}${!s.disabled.has("WeChat")&&!s.disabled.has("Peak")&&!s.disabled.has("Calendar")?event(s.at,"与 Mia 晚餐　·　待确认","detail:0"):""}<h2>明天</h2>${event(changed?"14:30":"12:10","东京羽田 → 札幌新千岁","app:Mail")}</div>`;
   }
   return `<div class="mpage"><div class="spread"><h2>家 → 公司</h2>${act("traffic",s.minutes===40?"模拟恢复畅通":"模拟道路拥堵",true)}</div>
    <svg viewBox="0 0 700 280" width="100%" style="border-radius:14px"><rect width="700" height="280" fill="#eeece5"/><path d="M0 0h220l-42 113H0zm525 210h190v70H509Z" fill="#b4dfa3"/>${Array.from({length:12},(_,i)=>`<path d="M${i*94} 0l-120 300M0 ${i*57-145}l700 175" stroke="#fff" stroke-width="9"/>`).join('')}<path d="M375-5Q333 179 500 203T730 257" stroke="#a6d8fa" stroke-width="38" fill="none"/><path d="M64 200l153-70 136 17 186-97 78 18" fill="none" stroke="#2d6eed" stroke-width="14" stroke-linejoin="round"/><path d="M217 130l136 17" stroke="${s.minutes===40?"#f4613c":"#298e68"}" stroke-width="14"/><circle cx="64" cy="200" r="12" fill="#1f5afb" stroke="white" stroke-width="5"/><circle cx="617" cy="68" r="11" fill="#323248"/></svg><p>预计 ${s.minutes} 分钟　·　${s.minutes===40?"滨河路拥堵":"道路畅通"}</p></div>`;
 }

 function layout(w){
   const small=innerWidth<900;
   const h=Math.min(588,innerHeight-(small?120:163)),width=Math.min(880,innerWidth-(small?18:Math.min(400,innerWidth*.34)));
   const max=w.classList.contains("max");
   w.style.width=(max?innerWidth-24:width)+"px";w.style.height=(max?innerHeight-141:h)+"px";
   w.style.left=(max?12:Math.max(8,(innerWidth-width-(small?0:266))/2))+"px";
   w.style.top=(max?42:Math.max(39,(innerHeight-h-34)/2))+"px";
 }
 function focus(k){
   current=k;
   for(const [n,w] of windows)w.classList.toggle("sleep",k!==n);
   if(windows.has(k)){const w=windows.get(k);w.hidden=false;w.style.zIndex=++top}
   menuBar();
 }
 function paint(k){
   const w=windows.get(k);
   if(w && k==="Adapt"){
     if(!stopAdapter)stopAdapter=window.mountAdapterDemo(w.querySelector(".mbody"),logo,notice,()=>{$("#notice").innerHTML=""});
     return;
   }
   if(w)w.querySelector(".mbody").innerHTML=content(k);
 }
 function refresh(){
   for(const k of windows.keys())paint(k);
   hint(current);
 }
 function app(k){
   if(k==="Ivy"){openIvy("Today");return}
   if(!windows.has(k)){
     const w=document.createElement("section");w.dataset.win=k;w.className="mwin";
     w.innerHTML=`<div class="grip"><div class="lights">${[["close","×"],["min","−"],["zoom","+"]].map(([cmd,g])=>`<button data-m="${cmd}" data-glyph="${g}" aria-label="${cmd} ${k}"></button>`).join("")}</div>${k==="Adapt"?"新应用　·　柔性适配":k}</div><div class="mbody"></div>`;
     mac.append(w);windows.set(k,w);layout(w);
   }
   paint(k);focus(k);hint(k);
 }
 function openIvy(view){
   desk.classList.add("raised");
   action("Today");
   if(view!=="Today")action(view);
   const back=document.createElement("button");back.id="hideIvy";back.textContent="×  Desktop";back.onclick=hideIvy;
   if(!document.getElementById("hideIvy"))document.body.append(back);
 }
 function hideIvy(){
   desk.classList.remove("raised");document.getElementById("hideIvy")?.remove();refresh();
 }
 function zoom(w){w.classList.toggle("max");layout(w);$("#notice").innerHTML=""}
 function hideWindow(k,remove){
   const w=windows.get(k);if(!w)return;
   if(remove){if(k==="Adapt"){stopAdapter?.();stopAdapter=null}w.remove();windows.delete(k)}else w.hidden=true;
   const last=Array.from(windows.values()).filter(x=>!x.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];
   focus(last?.dataset.win||"");hint(current);
 }
 mac.addEventListener("click",e=>{
   const m=e.target.closest("[data-m]")?.dataset.m||"";
   const [cmd,arg]=m.split(":");
   if(cmd==="menu"){down(arg);return}
   $("#drop").innerHTML="";menu="";
   if(!cmd){if(e.target.id==="land")$("#notice").innerHTML="";return}
   if(cmd==="app"){if(arg==="WeChat"&&current!=="WeChat")tid=0;app(arg)}
   if(cmd==="view")openIvy(arg);
   if(cmd==="detail")openIvy("detail"+arg);
   if(cmd==="thread"){tid=+arg;app("WeChat")}
   if(cmd==="mail"){mid=+arg;app("Mail")}
   if(cmd==="film")movie();
   if(cmd==="notify")hint(current);
   if(cmd==="dismiss")$("#notice").innerHTML="";
   if(cmd==="min"||cmd==="close")hideWindow(current,cmd==="close");
   if(cmd==="zoom")zoom(windows.get(current));
   if(cmd==="desktop"){for(const w of windows.values())w.hidden=true;focus("");hint("")}
   if(cmd==="reset"){
     stopAdapter?.();stopAdapter=null;action("reset");tid=mid=0;
     for(const w of windows.values())w.remove();
     windows.clear();for(const k of Object.keys(drafts))delete drafts[k];
     app("WeChat");
   }
   if(["traffic","submit","work"].includes(cmd)){action(cmd);refresh()}
   if(cmd==="fill"){
     const s=state();if(s.disabled.has("WeChat")||s.disabled.has("Peak")||s.disabled.has("Calendar"))return;
     tid=0;drafts[0]=s.draft;app("WeChat");const text=windows.get("WeChat").querySelector("textarea");text.focus();
     notice("回复已填入","发送前可以继续编辑。这里只会保存本地演示草稿。",act("dismiss","知道了"));
   }
   if(cmd==="save"){
     const field=windows.get(current).querySelector("textarea");
     if(!field.value.trim()){field.focus();return}
     if(current==="WeChat"&&tid===0&&!state().disabled.has("WeChat")&&!state().disabled.has("Peak")&&!state().disabled.has("Calendar")){
       action("detail4");desk.querySelector("#draft").value=field.value;action("approve4");
     }
     notice("草稿已保存","仅当前演示有效，未发送任何消息。",act("dismiss","完成"));
   }
 });
 mac.addEventListener("input",e=>{
   if(e.target.dataset.draft!==undefined)drafts[e.target.dataset.draft]=e.target.value;
   if(e.target.matches(".people input"))for(const b of e.target.parentElement.querySelectorAll("button"))b.hidden=!b.textContent.toLowerCase().includes(e.target.value.toLowerCase());
 });
 mac.addEventListener("pointerdown",e=>{
   const w=e.target.closest(".mwin");if(!w)return;
   if(current!==w.dataset.win){focus(w.dataset.win);hint(current)}
   if(innerWidth<900&&innerWidth>620)$("#notice").innerHTML="";
   if(innerWidth<=620||!e.target.closest(".grip")||e.target.closest("button")||w.classList.contains("max"))return;
   drag={w,x:e.clientX-w.offsetLeft,y:e.clientY-w.offsetTop};e.target.setPointerCapture(e.pointerId);
 });
 mac.addEventListener("pointermove",e=>{
   if(!drag)return;
   drag.w.style.left=Math.max(0,Math.min(innerWidth-drag.w.offsetWidth,e.clientX-drag.x))+"px";
   drag.w.style.top=Math.max(34,Math.min(innerHeight-125,e.clientY-drag.y))+"px";
 });
 mac.onpointerup=mac.onpointercancel=()=>{drag=null};
 mac.ondblclick=e=>{if(e.target.matches(".grip"))zoom(e.target.parentElement)};
 window.addEventListener("resize",()=>{for(const w of windows.values())layout(w)});
 document.addEventListener("keydown",e=>{
   if(e.key!=="Escape"||!document.querySelector("#film").hidden)return;
   if(desk.querySelector("dialog[open]"))return;
   if(desk.classList.contains("raised"))hideIvy();
   else{$("#drop").innerHTML="";menu="";$("#notice").innerHTML=""}
 });
 app("WeChat");

})();
