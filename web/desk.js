(()=>{
const {logo,icon,symbol,pill,channels,movie}=window.ivyUI;
const desk=document.querySelector("#desk"), $=s=>desk.querySelector(s);
const sources=[...channels,"Peak","Maps","Notes","Wallet","Gallery"];
const items=[
 ["WeChat","Dinner with Mia","今晚七点一起吃饭吗？","19:00 · Schedule conflict","Climbing until 19:30","Calendar"],
 ["Mail","Flight to Sapporo","您的航班起飞时间调整至 14:30。","Tomorrow · 12:10 → 14:30","Leave at 11:00 AM","Travel"],
 ["QQ","Photo club","请在周五 17:00 前交照片。","Friday · 5:00 PM","Remind me at 4:30 PM","Bell"],
 ["Home","Weekly shop","记得买牛奶、燕麦和咖啡。","Basket · ¥19.70","Milk, rolled oats, coffee beans","Basket"],
 ["WeChat","Reply to Mia","今晚七点一起吃饭吗？","Reply draft","七点我还在攀岩，八点见可以吗？","Send"]];
const views={Today:"Grid",Daybook:"Book",Calendar:"Calendar",Reminders:"Bell",Review:"Book",Sources:"Settings"};
const escape=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const button=(id,label,ic="",dark=false)=>`<button class="pill ${dark?"dark":""}" data-action="${id}">${ic?icon(ic,18):""}${label}</button>`;
const row=(ic,title,text,right)=>`<div class="entry">${symbol(ic,24)}<div class="grow"><strong>${escape(title)}</strong><small>${escape(text)}</small></div>${right}</div>`;
let minutes,submitted,done,page="Today",disabled,status,count,auto,draft,travel;
const access=()=>!disabled.has("Peak")&&!disabled.has("Calendar");
const suggestion=()=>{const minutes=19*60+30+travel;return Math.floor(minutes/60)+":"+String(minutes%60).padStart(2,"0")};
const suggestedReply=()=>travel===30?items[4][4]:"七点我还在攀岩，"+suggestion()+" 见可以吗？";
function reset(){minutes=40;submitted=false;done=false;disabled=new Set();status={};count=5;auto=true;travel=30;draft=items[4][4];page="Today"}
reset();
const visible=i=>i<count&&!disabled.has(items[i][0])&&(i!==4||access());
const ready=i=>i===0?access():i===1&&!disabled.has("Calendar")&&!disabled.has("Travel")&&auto;
const received=()=>submitted&&!disabled.has("Gallery");
const active=i=>visible(i)&&status[i]!=="Dismissed"&&status[i]!=="Undone";
function draw(){
 let cards="",title="",subtitle="";
 const list=items.map((_,i)=>i).filter(visible);
 const pending=list.filter(i=>i>=3&&!status[i]);
 const event=(i,info)=>row(items[i][5],items[i][1],info,button("detail"+i,"Details","Next"));
 const queue=pending.map(i=>row(items[i][5],items[i][1],i===4?draft:items[i][3],button("detail"+i,"Review","Next",true))).join("")||"<p>All caught up.</p>";
 if(page==="Today"){
   title="Friday, May 14";subtitle="You have "+pending.length+" items to review.";
   cards=`<div class="grid"><div><div class="spread"><h2>What changed</h2>${button("replay",count===5?"Start over":"Next event",count===5?"Undo":"Next")}</div>`+
   list.map(i=>event(i,status[i]||(i===2&&received()?"Submitted · Reminder cleared":i<2&&!ready(i)?"Check source settings":i===0?"19:00 busy · Try "+suggestion():items[i][3]))).join("")+
   `</div><div class="tile"><h2>For your review</h2>${queue}<hr><div class="spread"><b>Daily record</b>${button("Daybook","Daybook","Book")}</div><hr><div class="spread"><b>Sources</b>${button("Sources",(sources.length-disabled.size)+" enabled","Settings")}</div></div></div>`

 }else if(page==="Daybook"){
   title="Daybook";subtitle="Friday, May 14 · Sample events on this device";
   const leave="08:"+String(60-minutes).padStart(2,"0");
   const maps=!disabled.has("Maps")&&!disabled.has("Calendar");
   cards="<h2>Morning</h2>";
   if(maps)cards+=row("Pin","Leave at "+leave,"Office by 09:00 · "+minutes+" min commute",button("traffic",minutes===40?"Clear traffic":"Add traffic","Clock"));
   if(!disabled.has("Notes"))cards+=row("Book","市集海报_v3.pdf",done?"Preview ready":"夏日市集周会 · 15:00 前发预览",button("work",done?"Reopen":"Mark done",done?"Undo":"Check"));
   cards+="<h2>Afternoon</h2>";
   if(!disabled.has("Wallet"))cards+=row("Basket","Lunch · ¥36.00","One order · Two records",button("receipt","View match","Next"));
   if(visible(2)&&!disabled.has("Gallery")&&active(2))cards+=row("QQ","Photo club",received()?"16:12 · Submitted, reminder cleared":"16:30 · Reminder scheduled",button("submit",received()?"Reset receipt":"Simulate receipt",received()?"Undo":"Check"));
   if(visible(3))cards+=event(3,status[3]||items[3][3]);
   cards+="<h2>Evening & tomorrow</h2>";
   if(visible(0))cards+=event(0,access()?"Proposed · "+suggestion():"Awaiting access");
   if(active(1)&&ready(1))cards+=event(1,"Tomorrow · 11:00 departure for Haneda");
   cards+="<hr>"+button("Sources","Manage sources","Settings");
 }else if(page==="Sources"){

   title="Connected sources";subtitle="Sample inputs only. Switching a source off hides its records from this demo.";
   cards=sources.map((key,i)=>row(({Peak:"Book",Notes:"Book",Wallet:"Basket",Gallery:"Grid",Maps:"Pin"})[key]||key,key,["Personal messages","Group messages","Trip updates","Local schedule","Local itinerary","Shared shopping list","Climbing booking · concept preview","Commute estimate","Meeting minutes","Fictional receipt and payment","Photo submission receipt"][i],button("src"+i,disabled.has(key)?"Enable":"Enabled",disabled.has(key)?"Add":"Check",!disabled.has(key)))).join("")+row("Clock","Auto-reschedule","Applies to trusted changes in this demo.",button("auto",auto?"On":"Off","",auto));
 }else if(page==="Review"){
   title="Review";subtitle="Review drafts on this device. No messages or orders will be sent.";
   cards="<h2>Needs approval</h2>"+queue+"<h2>Decisions</h2>"+(list.filter(i=>status[i]).map(i=>event(i,status[i])).join("")||"<p>Nothing reviewed yet.</p>")
 }else{
   title=page;subtitle="Friday, May 14";
   cards=list.filter(i=>i>0&&i<=2&&active(i)&&!(i===2&&received())&&(i===2||ready(i))).sort((a,b)=>[3,1,2][a]-[3,1,2][b]).map(i=>event(i,page==="Calendar"?items[i][3]:items[i][4])).join("")||"<h2>No scheduled items</h2>";
   if(page==="Calendar"&&access()){
     if(cards.startsWith("<h2>"))cards="";
     cards+=row("Book","Indoor climbing","Peak · 18:30 – 19:30",visible(0)?button("detail0","Check plans","Next"):"");
   }
   if(page==="Calendar"&&disabled.has("Calendar"))cards="<h2>Calendar is disabled.</h2>"+button("Sources","Manage sources","Settings");
 }
 desk.innerHTML=`<div class="app glass"><aside><div class="line brand">${logo(40)} Ivy</div>${Object.entries(views).map(([v,ic])=>`<button class="nav line ${page===v?"active":""}" data-action="${v}">${icon(ic,20)}${v}</button>`).join("")}<div class="grow"></div><div class="footer">${button("reset","Reset demo","Undo")}<small style="padding:10px">Local preview</small></div></aside><main><div class="spread"><span class="line">${icon("leaf",21)} Personal agent</span>${button("film","Watch 85s","Play",true)}</div><h1>${title}</h1><p>${subtitle}</p>${cards}</main></div><dialog class="glass"></dialog>`;
}
function detail(i){
 const [src,title,body,value,next]=items[i],dialog=$("dialog");
 if(i===2&&received()&&!status[i]){
   dialog.innerHTML='<h2>Photo submitted</h2><p>16:12 · sunset.jpg<br>Submission confirmed. The 16:30 reminder was cleared.</p>'+button("close","Close","Close");
   dialog.showModal();return;
 }
 let body2=`<div class="spread"><h2>${title}</h2>${button("close","Close","Close")}</div><p>${src} · “${body}”</p>`;
 if(i===0&&access()){
   body2+=`<div class="tile"><b>Peak · Indoor climbing</b><p>江畔馆　18:30 – 19:30<br>19:00 与攀岩课重叠 30 分钟</p>
   <small>Travel time</small><div class="line" style="gap:8px;flex-wrap:wrap;margin-top:10px">${[15,30,45].map(v=>button("ride"+v,v+" min","",travel===v)).join("")}</div>
   <p>Earliest dinner</p><h1>${suggestion()}</h1></div><p>日程未改动，消息未发送。</p>`+(count===5?button("draftReply","Review reply","Send",true):button("close","Back to events","Next"));
   dialog.innerHTML=body2;dialog.showModal();return;
 }
 if(i===0)body2+='<p>Enable Peak and Calendar to check for conflicts.</p>';
 else if(i===4)body2+='<label>Draft reply<textarea id="draft">'+escape(draft)+'</textarea></label>';
 else body2+=`<p>${value}<br>${i===3?"Milk · ¥4.20<br>Rolled oats · ¥3.50<br>Coffee beans · ¥12.00":next}</p>`;
 if(status[i])body2+=button("restore"+i,"Reopen","Undo");
 else if(i>=3)body2+='<small>This is a simulation. Nothing will be sent or purchased.</small><hr><div class="spread">'+button("reject"+i,"Dismiss")+button("approve"+i,i===4?"Save draft":"Approve list","Check",true)+'</div>';
 else if(i===2||ready(i))body2+=button("undo"+i,"Undo change","Undo");
 else body2+=button("Sources","Manage access","Settings");
 dialog.innerHTML=body2;dialog.showModal();
}
function action(key){
 let i=Number(key.match(/\d+$/)?.[0]);
 if(key==="traffic")minutes=minutes===40?25:40;
 if(key==="work")done=!done;
 if(key==="submit")submitted=!submitted;
 if(key==="receipt"){
   const dialog=$("dialog");
   dialog.innerHTML='<h2>青柠小馆 · ¥36.00</h2><p>12:18　电子小票　LC-05268<br>12:18　支付通知　LC-05268</p><p>同一商户、金额及订单号，计入一次午餐支出。</p>'+button("close","Close","Close");
   dialog.showModal();return;
 }
 if(key in views)page=key;
 if(key==="film"){movie();return}
 if(key==="reset")reset();
 if(key==="replay"){if(count===5){reset();count=1}else count++}
 if(key==="auto")auto=!auto;
 if(key.startsWith("src")){let s=sources[i];if(disabled.has(s))disabled.delete(s);else disabled.add(s)}
 if(key.startsWith("ride")){
   const edited=draft!==suggestedReply()||status[4]==="Draft saved";
   travel=Number(key.slice(4));
   if(!edited)draft=suggestedReply();
   $("dialog").close();draw();detail(0);return;
 }
 if(key==="draftReply"){$("dialog").close();draw();detail(4);return}
 if(key.startsWith("detail")){detail(i);return}
 if(key.startsWith("approve")){if(i===4){draft=$("#draft").value.trim();if(!draft){$("#draft").focus();return}}status[i]=i===4?"Draft saved":"List approved locally"}
 if(key.startsWith("undo"))status[i]="Undone";
 if(key.startsWith("reject"))status[i]="Dismissed";
 if(key.startsWith("restore"))delete status[i];
 draw()
}
desk.onclick=e=>{const k=e.target.closest("[data-action]")?.dataset.action;if(k)action(k)};
window.ivyDesk={action,state:()=>({minutes,submitted,done,page,disabled,status,travel,draft,auto,at:suggestion(),received:received(),count})};
draw();
})();
