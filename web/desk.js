(()=>{
const {logo,icon,symbol,pill,channels,movie}=window.ivyUI;
const desk=document.querySelector("#desk"), $=s=>desk.querySelector(s);
const items=[
 ["WeChat","Dinner with Mia","Can we move dinner to 7 PM?","6:00 PM → 7:00 PM","Leave at 6:30 PM","Calendar"],
 ["Mail","Flight to Sapporo","Your flight has been delayed until 14:30.","12:10 PM → 2:30 PM","Leave at 11:00 AM","Travel"],
 ["QQ","Photo club","Send your photos by Friday, 5 PM.","Friday · 5:00 PM","Remind me at 4:30 PM","Bell"],
 ["Home","Weekly shop","Could you pick up some milk, oats and coffee?","Basket · $19.70","Oat milk, rolled oats, coffee beans","Basket"],
 ["WeChat","Reply to Mia","Does 7 still work for you?","Reply draft","7 works for me. See you there!","Send"]];
const views={Today:"Grid",Calendar:"Calendar",Reminders:"Bell",Review:"Book",Sources:"Settings"};
const escape=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const button=(id,label,ic="",dark=false)=>`<button class="pill ${dark?"dark":""}" data-action="${id}">${ic?icon(ic,18):""}${label}</button>`;
const row=(ic,title,text,right)=>`<div class="entry">${symbol(ic,24)}<div class="grow"><strong>${escape(title)}</strong><small>${escape(text)}</small></div>${right}</div>`;
let page="Today",disabled,status,count,auto,draft;
function reset(){disabled=new Set();status={};count=5;auto=true;draft=items[4][4];page="Today"}
reset();
const visible=i=>i<count&&!disabled.has(items[i][0]);
const ready=i=>i<2&&!disabled.has("Calendar")&&(i!==1||!disabled.has("Travel"))&&auto;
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
   list.map(i=>event(i,status[i]||(i<2&&!ready(i)?"Waiting for calendar access":items[i][3]))).join("")+
   `</div><div class="tile"><h2>For your review</h2>${queue}<hr><div class="spread"><b>Sources</b>${button("Sources",(6-disabled.size)+" enabled","Settings")}</div></div></div>`
 }else if(page==="Sources"){
   title="Connected sources";subtitle="Sample inputs only. Switching a source off hides its records from this demo.";
   cards=channels.map((key,i)=>row(key,key,["Personal messages","Group messages","Trip updates","Local schedule","Local itinerary","Shared shopping list"][i],button("src"+i,disabled.has(key)?"Enable":"Enabled",disabled.has(key)?"Add":"Check",!disabled.has(key)))).join("")+row("Clock","Auto-reschedule","Applies to trusted changes in this demo.",button("auto",auto?"On":"Off","",auto));
 }else if(page==="Review"){
   title="Review";subtitle="Review drafts on this device. No messages or orders will be sent.";
   cards="<h2>Needs approval</h2>"+queue+"<h2>Decisions</h2>"+(list.filter(i=>status[i]).map(i=>event(i,status[i])).join("")||"<p>Nothing reviewed yet.</p>")
 }else{
   title=page;subtitle="Friday, May 14";
   cards=list.filter(i=>i<=2&&active(i)&&(i===2||ready(i))).sort((a,b)=>[3,1,2][a]-[3,1,2][b]).map(i=>event(i,page==="Calendar"?items[i][3]:items[i][4])).join("")||"<h2>No scheduled items</h2>";
   if(page==="Calendar"&&disabled.has("Calendar"))cards="<h2>Calendar is disabled.</h2>"+button("Sources","Manage sources","Settings");
 }
 desk.innerHTML=`<div class="app glass"><aside><div class="line brand">${logo(40)} Ivy</div>${Object.entries(views).map(([v,ic])=>`<button class="nav line ${page===v?"active":""}" data-action="${v}">${icon(ic,20)}${v}</button>`).join("")}<div class="grow"></div><div class="footer">${button("reset","Reset demo","Undo")}<small style="padding:10px">Local preview</small></div></aside><main><div class="spread"><span class="line">${icon("leaf",21)} Personal agent</span>${button("film","Watch 45s","Play",true)}</div><h1>${title}</h1><p>${subtitle}</p>${cards}</main></div><dialog class="glass"></dialog>`;
}
function detail(i){
 const [src,title,body,value,next]=items[i],dialog=$("dialog");
 let body2=`<div class="spread"><h2>${title}</h2>${button("close","Close","Close")}</div><p>${src} · “${body}”</p>`;
 if(i===4)body2+='<label>Draft reply<textarea id="draft">'+escape(draft)+'</textarea></label>';
 else body2+=`<p>${value}<br>${i===3?"Oat milk · $4.20<br>Rolled oats · $3.50<br>Coffee beans · $12.00":next}</p>`;
 if(status[i])body2+=button("restore"+i,"Reopen","Undo");
 else if(i>=3)body2+='<small>This is a simulation. Nothing will be sent or purchased.</small><hr><div class="spread">'+button("reject"+i,"Dismiss")+button("approve"+i,i===4?"Save draft":"Approve list","Check",true)+'</div>';
 else if(i===2||ready(i))body2+=button("undo"+i,"Undo change","Undo");
 else body2+=button("Sources","Manage access","Settings");
 dialog.innerHTML=body2;dialog.showModal();
}
desk.onclick=e=>{
 const key=e.target.closest("[data-action]")?.dataset.action;if(!key)return;
 let i=+key.slice(-1);
 if(key in views)page=key;
 if(key==="film"){movie();return}
 if(key==="reset")reset();
 if(key==="replay"){if(count===5){reset();count=1}else count++}
 if(key==="auto")auto=!auto;
 if(key.startsWith("src")){let s=channels[i];if(disabled.has(s))disabled.delete(s);else disabled.add(s)}
 if(key.startsWith("detail")){detail(i);return}
 if(key.startsWith("approve")){if(i===4){draft=$("#draft").value.trim();if(!draft){$("#draft").focus();return}}status[i]=i===4?"Draft saved":"List approved locally"}
 if(key.startsWith("undo"))status[i]="Undone";
 if(key.startsWith("reject"))status[i]="Dismissed";
 if(key.startsWith("restore"))delete status[i];
 draw()
};draw();
})();
