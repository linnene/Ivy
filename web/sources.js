/* Fictional desktop conversations. No network or account access. */
window.ivyDesktop=({icon})=>{
 const shapes={
   people:'M16 21v-2a6 6 0 0 0-12 0v2M14 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0M17 4q6 4 0 7m1 3q4 2 3 6',
   smile:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8.5 9h.1m6.8 0h.1M8 14q4 5 8 0',
   cut:'M9 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 10l12 10M8 15 20 4',
   pic:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
   heart:'M12 21 3 12C-3 4 8 1 12 7c4-6 15-3 9 5z',
   folder:'M2 6h8l2 2h10v12H2zM2 6V4h7l2 2',
   phone:'M3 5l4-2 4 5-3 3 5 5 3-3 5 4-2 4C11 22 2 13 3 5Z',
   video:'M2 6h13v12H2zM15 10l7-4v12l-7-4',
   dots:'M4 12h.5m7 0h.5m7 0h.5',menu:'M4 6h16M4 12h16M4 18h16',
   search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0M14 14l6 6',
   chat:'M21 11c0-11-18-11-18 0q0 5 4 6l-1 4 6-3q9 0 9-7z',
   comp:'M2 4h20v13H2zM12 17v3M7 20h10',cloud:'M6 19c-6 0-6-9 0-9 1-8 12-8 12 0 6 0 6 9 0 9z'
 };
 const glyph=(n,w=21)=>shapes[n]?`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${n==='dots'?3.4:1.65}" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[n]}"/></svg>`:icon(n,w);
 const traffic='<div class="traffic"><i></i><i></i><i></i></div>';
 function avatar(i,size=38){
   const palette=[['#def2fb','#3597b7','#215578'],['#ffd8bd','#e58178','#6b4658'],['#dcead0','#71a78c','#335d61'],['#d2daff','#988bc9','#483f6c'],['#ffe79b','#ff9947','#9a5649'],['#cbe7ff','#488bcf','#0f527d']][i%6];
   const [sky,mid,deep]=palette;
   const art=i===1||i===3?`<path fill="${deep}" d="M7 39C6 11 12 7 21 7s13 13 12 31z"/><circle cx="20" cy="19" r="9" fill="#ffe0ba"/><path d="M9 19Q15 0 26 9L31 20Q21 17 18 12L16 18Z" fill="${deep}"/><path fill="${mid}" d="M6 40q14-25 28 0"/><path d="M17 28l3 4 3-4" fill="white"/>`:
    `<circle cx="${9+i*4}" cy="10" r="6" fill="#fff8dd"/><path fill="${mid}" d="M0 23L14 10l11 13 8-8 7 6V40H0Z"/><path fill="${deep}" d="M0 26q9-8 20 0t20-4v18H0Z"/><path stroke="white" opacity=".6" d="M1 30h11m9 5h14"/>`;
   return `<svg class="portrait" width="${size}" height="${size}" viewBox="0 0 40 40"><rect width="40" height="40" fill="${sky}"/>${art}</svg>`;
 }
 const mark=(s,v)=>`<b class="picked" style="background-size:${100*v}% 100%">${s}</b>`;
 const line=(s,i=0,by="",anim=1)=>`<div class="native-line ${i===0?'outgoing':''}" style="opacity:${anim};transform:translateY(${(1-anim)*18}px)">${avatar(i,36)}<div>${by?`<div class="by">${by}</div>`:''}<div class="chat-text">${s}</div></div></div>`;
 function chat(scene,u,v){
   const q=scene==='qq',fam=scene==='family',reply=scene==='reply';
   const title=q?'摄影社 (36)':fam?'我们一家人 (4)':'Mia';
   const latest=q?'周五 17:00 前交照片':fam?'牛奶、燕麦和咖啡':reply?'今晚七点一起吃饭吗？':'晚饭改到七点吧';
   const contacts=q?[[5,'摄影社','林夏：'+latest],[1,'林夏','相册发给你啦'],[2,'校园生活','明天图书馆见'],[3,'设计小组','[图片]'],[4,'小杨','好呀！'],[0,'我的手机','[文件]']]:
    [[fam?2:1,fam?'我们一家人':'Mia',latest],[fam?1:2,fam?'Mia':'我们一家人','[图片]'],[3,'小林','明天见'],[4,'旅行计划','机票订好了'],[5,'阿远','好，收到'],[0,'文件传输助手','[文件]']];
   let body=q?line("今天拍的照片都可以投吗？",0)+line("可以呀，记得附上作品名。",1,"林夏")+
     line("请在"+mark("周五 17:00",v)+"前交照片。",1,"林夏",u):
     fam?line("我一会儿去超市。",0)+line("好呀，家里的咖啡快没了。",3,"姐姐")+
     line("记得买"+mark("牛奶、燕麦和咖啡",v)+"。",1,"妈妈",u):
     reply?line("上次那家小馆又开了！",1)+line("好想再去一次。",0)+line("今晚"+mark("七点",v)+"一起吃饭吗？",1,"",u):
     line("今晚一起吃饭吧。",1)+line("好呀，还是六点吗？",0)+line("晚饭改到"+mark("晚上七点",v)+"吧。",1,"",u);
   return `<div class="source-window ${q?'qq-ui':'wx-ui'}">
     <div class="native-rail">${traffic}${avatar(0,38)}
       <div class="rail-active">${glyph('chat',27)}</div>${glyph("people",25)}${glyph(q?"cloud":"folder",24)}${glyph(q?"Grid":"Book",23)}
       <div style="flex:1"></div>${glyph("comp",22)}${glyph("menu",22)}
     </div>
     <div class="native-list">
       <div class="native-search"><div>${glyph('search',17)}搜索</div>${glyph("Add",21)}</div>
       ${contacts.map(([pic,n,desc],j)=>`<div class="native-contact ${j===0?'current':''}">${avatar(pic,39)}<div><div class="contact-title">${n}<time>${j===0?'刚刚':j===1?'12:06':j===2?'11:23':'昨天'}</time></div><div class="snippet">${j===0&&u<.4?'[聊天记录]':desc}</div></div></div>`).join("")}
     </div>
     <div class="native-thread">
       <div class="native-header"><strong>${title}</strong><div class="native-tools">${q?glyph("phone")+glyph("video")+glyph("folder"):""}${glyph("dots")}</div></div>
       <div class="history"><div class="stamp">${reply?'16:05':fam?'15:18':q?'14:05':'12:28'}</div>${body}</div>
       <div class="compose"><div class="native-tools">${['smile',q?'pic':'heart','folder','cut','Clock'].map(k=>glyph(k)).join('')}<div style="flex:1"></div>${q?glyph('people'):glyph('phone')+glyph('video')}</div>
       <div class="send-sample">发送${q?'　⌄':''}</div></div>
     </div>
     <div class="source-caption">${q?"QQ":"微信"}</div>
   </div>`
 }
 function mail(u,v){
   return `<div class="source-window mail-ui">
    <div class="mail-bar">${traffic}<span>${icon("Mail",21)} 收件箱</span><div class="native-tools">${['Undo','folder','Bell','dots','search'].map(k=>glyph(k)).join('')}</div></div>
    <div class="mail-index">${[["North Air","航班时间调整通知","东京 → 札幌"],["海岸酒店","预订已确认","感谢您的预订"],["Mia","周末出行","这是我们的行程单"],["摄影社","春季摄影展","邀请你参观摄影展"]].map(([a,b,c])=>`<div><b>${a}</b><div>${b}</div><span>${c}</span></div>`).join('')}</div>
    <div class="mail-reader">
      <div class="mail-from"><span>${icon("Travel",26)}</span><div><b>North Air</b><div>发送至　我</div></div><time>08:56</time></div>
      <div class="mail-title">航班时间调整通知</div>
      <div style="font-size:18px;line-height:1.7">您好，您明天的航班起飞时间已有调整。</div>
      <div class="airline"><div class="spread"><strong>HND</strong><div class="flightline"><div style="transform:translateX(${u*157}px) rotate(90deg)">${icon("Travel",31)}</div></div><strong>CTS</strong></div>
       <div class="spread"><span>东京羽田</span><span>札幌新千岁</span></div>
       <div class="flighttime">起飞时间　<s>12:10</s>　→　${mark('14:30',v)}</div></div>
    </div>
   </div>`;
 }

 function peak(scan,marks){
   const field=(i,s)=>`<span style="background:rgba(199,240,99,${marks[i]*.63});box-shadow:0 0 0 5px rgba(199,240,99,${marks[i]*.63});border-radius:3px">${s}</span>`;
   return `<div class="source-window peak">
    <div class="peakbar">${traffic}<b style="font-size:23px;letter-spacing:-1px">▲ PEAK</b><span>课程</span><strong>我的预约</strong><span style="margin-left:auto">${glyph('people',21)}</span></div>
    <div class="pass"><div class="peakposter"><svg viewBox="0 0 290 335" width="100%" height="100%">
      <rect width="290" height="335" fill="#d5edbb"/><circle cx="206" cy="88" r="50" fill="#fd7954"/>
      <path fill="#fbfae8" d="M0 169L69 74l30 29 38-56 73 115 40-27 40 42v160H0Z"/>
      <path fill="#719876" d="M0 176L69 74l-9 54 39-25 38-56-8 60 47 35 34 20 40-27-36 86L0 284Z"/>
      <path fill="#24504a" d="M0 148l62 26 64-39 55 60 109-35v175H0Z"/>
      <path fill="#142e32" d="M0 239l106-37 121 41 63-36v128H0Z"/>
      <g fill="none" stroke="#c7f063" stroke-width="2">${[0,1,2,3,4,5,6].map(i=>`<path transform="translate(0 ${i*8})" d="M-40 251Q105 160 152 225T332 173"/>`).join("")}</g>
      <text x="19" y="310" font-weight="700" font-size="22" fill="#f8fff7">BOULDERING</text>
    </svg></div><div class="passinfo">
     <div class="spread"><span>今日预约</span><b style="color:#226042">已确认</b></div>
     <h2>${field(0,"室内攀岩")}</h2>
     <div>课程时间</div><h3>${field(1,"18:30 – 19:30")}</h3>
     <div>上课地点</div><strong>${field(2,"江畔馆")}</strong>
    </div></div>
    <div style="margin:0 38px;display:flex;align-items:center;gap:12px;color:#656660">${icon("Calendar",20)}预约详情　 /　 仅本次课程</div>
    <div class="scan" style="top:${75+scan*350}px;opacity:${Math.sin(scan*Math.PI)}"></div>
   </div>`;
 }
 return {chat,mail,peak,avatar};

};
