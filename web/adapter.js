/* Generic event source. The caller grants one DOM subtree, never the desktop. */
window.IvyAdapter = (() => {
  const fold = text => text.trim().replace(/\s+/g," ").slice(0,80);
  function snapshot(root) {
    const widgets = root.querySelectorAll("select, progress, [role=progressbar], [aria-current=step]");
    if (widgets.length !== 1) return null;
    const node = widgets[0];
    const label = fold(root.getAttribute("aria-label") || "");
    if (!label) return null;
    if (node.matches("progress,[role=progressbar]")) {
      const max = node.matches("progress") ? node.max : Number(node.getAttribute("aria-valuemax") ?? 100);
      const raw = node.matches("progress") ? node.getAttribute("value") : node.getAttribute("aria-valuenow");
      if (raw===null || !Number.isFinite(max) || max<=0 || !(Number(raw)>=0 && Number(raw)<=max)) return null;
      return {label,kind:"progress",value:Number(raw),max,options:[]};
    }
    const select=node.matches("select");
    const list=select ? [...node.options] : [...node.parentElement.children];
    const options=list.map(el=>fold(el.textContent));
    const value=options[select ? node.selectedIndex : list.indexOf(node)];
    if (!value || options.some(v=>!v) || new Set(options).size!==options.length || options.length>32) return null;
    return {label,kind:"state",options,value};
  }
  function propose(sample) {
    if (sample.kind==="progress") return sample.max;
    // Only infer a handler when a single destination indicates readiness.
    const ready = sample.options.filter(v=>/^(可取.{0,5}|待取件|可领取|可下载|可入场|已就绪|已完成|已送达|完成|ready|completed|ready for pickup|delivered)$/i.test(v));
    return ready.length===1 ? ready[0] : null;
  }
  function start(root,onChange) {
    let grant=true, previous=null, signature="", target=null, armed=false, log=[], count=0;
    function publish(error=""){
      onChange({previous,target,armed,events:[...log],count,error});
    }
    function read(){
      if(!grant)return;
      const sample=snapshot(root);
      if(!sample){
        armed=false;target=null;signature="";previous=null;log=[];count=0;
        publish("无法唯一识别状态，已暂停");return;
      }
      const schema=JSON.stringify([sample.label,sample.kind,sample.max,sample.options]);
      const fresh=schema!==signature;
      if(fresh){
        signature=schema;target=propose(sample);armed=target!==null;
        previous=null;log=[];count=0;
      }
      if(previous && previous.value===sample.value)return;
      const fired=!!previous && armed && sample.value===target;
      if(fired)count++;
      log.push({from:previous?.value??null,to:sample.value,fired});
      if(log.length>32)log.shift();
      previous=sample;
      publish();
    }
    const observer=new MutationObserver(read);
    observer.observe(root,{subtree:true,childList:true,attributes:true,characterData:true});
    root.addEventListener("change",read);
    read();
    return {
      select(value){
        if(!grant || !previous)return;
        if(previous.kind==="state" && previous.options.includes(value))target=value;
        else if(previous.kind==="progress" && Number(value)>0 && Number(value)<=previous.max)target=Number(value);
        else return;
        armed=true;publish();
      },
      toggle(){if(grant && target!==null){armed=!armed;publish()}},
      stop(){grant=false;observer.disconnect();root.removeEventListener("change",read);log=[];previous=null;target=null;armed=false;count=0;publish("授权已撤销")}
    };
  }
  return {start,snapshot,propose};
})();

// Example sources are separate from the generic observer above.
window.mountAdapterDemo = (host,logo,notify,clearNotice)=>{

 // The source presents normal controls. The adapter is passed only its authorized root.
 const examples=[
   ["Suds","3 号洗衣机",["洗涤中","漂洗中","脱水中","可取衣"],"steps"],
   ["Relay","包裹 A15",["运输中","派送中","待取件","已签收"],"select"],
   ["Canvas","导出预览",["15","40","75","100"],"progress"]
 ];
 let sample,idx,session=null,timer=null,latest;
 const q=s=>host.querySelector(s);
 const esc=v=>String(v).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
 const button=(k,s,primary=false)=>`<button data-a="${k}" class="act${primary?" primary":""}">${s}</button>`;
 function pause(){
   clearInterval(timer);timer=null;
   if(q('[data-a="play"]'))q('[data-a="play"]').textContent="自动演示";
 }
 function stop(){
   pause();session?.stop();session=null;latest=null;
 }
 function load(data){
   stop();clearNotice();idx=0;sample=data;
   const [name,item,values,kind]=sample;
   host.innerHTML=`<div class="lab">
    <div class="lab-nav">${["洗衣房","快递","文件导出","自定义应用"].map((s,i)=>button("sample"+i,s,(examples.indexOf(sample)<0?3:examples.indexOf(sample))===i)).join("")}</div>
    <div class="lab-grid">
    <section class="lab-left"><small>首次接入　·　无专用适配器</small>
     <h2>${esc(name)}</h2>
     <div id="sample-app" aria-label="${esc(item)}">
      <b>${esc(item)}</b><span class="lab-now"></span>
      ${kind==="steps"?`<ol>${values.map(v=>`<li>${esc(v)}</li>`).join("")}</ol>`:
         kind==="select"?`<select aria-label="包裹状态">${values.map(v=>`<option>${esc(v)}</option>`).join("")}</select>`:
         '<progress max="100" aria-label="导出进度"></progress>'}
     </div>
     <div class="lab-nav">${button("step","下一状态",true)}${button("play","自动演示")}</div>
    </section>
    <section class="lab-right"><div class="line">${logo(32)}<b>Ivy　/　Event stream</b></div><div id="lab-panel"></div></section></div>
    <div class="spread lab-foot"><span>本地模拟　·　仅观察左侧应用</span>${button("grant","允许 Ivy 读取状态",true)}</div>
    </div>`;
   update(0);welcome();
   if(q("#sample-app select"))q("#sample-app select").onchange=e=>{if(idx!==e.target.selectedIndex){pause();idx=e.target.selectedIndex;q(".lab-now").textContent=sample[2][idx]}};
 }
 function welcome(){
   q("#lab-panel").innerHTML='<div class="lab-empty">等待授权</div><p>授权后，Ivy 会从界面识别状态，记录变化，并尝试生成提醒规则。</p>';
 }
 function update(n){
   idx=n;
   const v=sample[2][idx],numeric=sample[3]==="progress";
   q(".lab-now").textContent=v+(numeric?"%":"");
   q("#sample-app").querySelectorAll("li").forEach((li,i)=>{
     if(i===idx)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
   });
   if(numeric)q("#sample-app progress").value=Number(v);
   if(sample[3]==="select"){
     q("#sample-app select").selectedIndex=idx;
     q("#sample-app select").dispatchEvent(new Event("change",{bubbles:true}));
   }
   if(n===sample[2].length-1)pause();
 }
 function panel(info){
   const {previous,target,events,armed,count,error}=info;
   const justFired=count>(latest?.count||0);
   latest=info;
   if(!previous){q("#lab-panel").textContent=error;return}
   const fmt=v=>esc(v)+(previous.kind==="progress"?"%":"");
   const choices=previous.options.map(v=>`<option ${v===target?"selected":""}>${esc(v)}</option>`).join("");
   q("#lab-panel").innerHTML=`<div class="lab-flow">${events.slice(-5).map(e=>`<span class="${e.fired?"fire":""}">${fmt(e.to)}</span>`).join("")}</div>
     <div class="lab-rule"><strong>Trigger</strong><small>${target===null?"请选择触发条件":armed?"已启用":"已暂停"}</small></div>
     <p>进入 ${choices?`<select aria-label="触发条件" id="lab-target">${target===null?"<option selected disabled>选择状态</option>":""}${choices}</select>`:`<b>${fmt(target)}</b>`} 时提醒我</p>
     <div class="spread"><b>已触发 ${count} 次</b>${target===null?"":button("toggle",armed?"暂停":"启用")}</div>
     ${events.at(-1).fired?`<p class="lab-hit">${esc(previous.label)} · ${fmt(previous.value)}</p>`:""}`;
   if(q("#lab-target"))q("#lab-target").onchange=e=>session.select(e.target.value);
   if(justFired)notify(esc(previous.label)+" · "+fmt(previous.value),"事件符合 Trigger，已生成本地提醒。");
 }
 function custom(){
   stop();clearNotice();
   host.innerHTML=`<div class="lab lab-edit"><h2>模拟另一款新应用</h2>
    <p>给示例应用命名，列出它能显示的状态。Ivy 会尝试从中选出需要提醒的时机。</p>
    <label>应用名称<input id="lab-name" maxlength="28" value="Studio"></label>
    <label>跟踪对象<input id="lab-object" maxlength="32" value="陶艺作品"></label>
    <label>状态序列，用逗号分隔<input id="lab-values" maxlength="128" value="制作中，烧制中，可领取，已领取"></label>
    <div id="lab-error" role="alert"></div>
    <div class="lab-nav">${button("create","创建示例",true)}${button("sample0","返回")}</div></div>`;
 }
 function tick(){update((idx+1)%sample[2].length)}
 function play(){
   if(idx===sample[2].length-1)update(0);
   timer=setInterval(tick,1550);
   q('[data-a="play"]').textContent="停止演示";
 }
 host.onclick=e=>{
   const a=e.target.closest("[data-a]")?.dataset.a;
   if(!a)return;
   if(a==="sample3"){custom();return}
   if(a.startsWith("sample")){load(examples[Number(a.at(-1))]);return}
   if(a==="create"){
     const name=q("#lab-name").value.trim(),item=q("#lab-object").value.trim(),values=q("#lab-values").value.split(/[,，、]/).map(x=>x.trim().replace(/\s+/g," "));
     if(!name||!item||values.length<2||values.length>7||new Set(values).size!==values.length||values.some(v=>!v||v.length>14)){
       q("#lab-error").textContent="请填写名称和对象，并提供 2 至 7 个不同的短状态。";return;
     }
     load([name,item,values,"steps"]);return;
   }
   if(a==="grant"){
     if(session){stop();welcome();e.target.textContent="允许 Ivy 读取状态";notify("已停止读取","已清除本轮事件与 Trigger。");return}
     session=window.IvyAdapter.start(q("#sample-app"),panel);
     e.target.textContent="撤销授权";
     play();
   }
   if(a==="toggle")session?.toggle();
   if(a==="step"){pause();tick()}
   if(a==="play"){if(timer)pause();else play()}
 };
 load(examples[0]);
 return stop;

};
