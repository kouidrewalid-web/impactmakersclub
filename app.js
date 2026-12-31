"use strict";
/* نادي صُنّاع الأثر – Impact Makers Club
   Standalone (no-server) edition. All data lives in this browser's localStorage.
   Passwords are stored only as salted SHA-256 hashes. See README for limits. */

const DB_KEY = "imc_db_v1";
const LANG_KEY = "imc_lang";
const CATEGORIES = [
  ["course","دورات تكوينية","Formations"],["workshop","ورشات تدريبية","Ateliers"],
  ["campaign","حملات تطوعية","Campagnes"],["social","مبادرات اجتماعية","Initiatives sociales"],
  ["cultural","أنشطة ثقافية","Activités culturelles"],["competition","مسابقات شبابية","Concours jeunes"],
  ["meeting","لقاءات وندوات","Rencontres"]
];
const I18N = {
  ar:{club:"نادي صُنّاع الأثر",home:"الرئيسية",news:"الأخبار",activities:"الأنشطة",initiatives:"المبادرات",
    gallery:"المعرض",account:"حسابي",admin:"الإدارة",notifications:"الإشعارات",login:"دخول",logout:"خروج",
    stats:"إحصائيات الأثر",latestNews:"آخر الأخبار والإعلانات",upcoming:"الأنشطة القادمة",
    members:"الأعضاء",initiativesDone:"مبادرات منجزة",beneficiaries:"المستفيدون",volHours:"ساعات التطوع",
    courses:"الدورات والورشات",certificates:"الشهادات",register:"التسجيل في النشاط",seatsLeft:"مقاعد متاحة",
    joinTeam:"الانضمام لفريق العمل",propose:"اقتراح مبادرة",all:"الكل",readMore:"اقرأ المزيد",install:"تثبيت التطبيق"},
  fr:{club:"Club des Faiseurs d'Impact",home:"Accueil",news:"Actualités",activities:"Activités",
    initiatives:"Initiatives",gallery:"Galerie",account:"Mon compte",admin:"Admin",notifications:"Notifications",
    login:"Connexion",logout:"Déconnexion",stats:"Statistiques d'impact",latestNews:"Dernières actualités",
    upcoming:"Activités à venir",members:"Membres",initiativesDone:"Initiatives réalisées",
    beneficiaries:"Bénéficiaires",volHours:"Heures de bénévolat",courses:"Formations et ateliers",
    certificates:"Certificats",register:"S'inscrire",seatsLeft:"places restantes",
    joinTeam:"Rejoindre l'équipe",propose:"Proposer une initiative",all:"Tout",readMore:"Lire la suite",install:"Installer l'app"}
};
let lang = localStorage.getItem(LANG_KEY) || "ar";
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl2br = s => esc(s).replace(/\n/g,"<br>");
const fmtDate = iso => iso ? new Intl.DateTimeFormat(lang==="fr"?"fr-DZ":"ar-DZ",
  {weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(iso)) : "";
const catName = c => { const f=CATEGORIES.find(x=>x[0]===c); return f ? (lang==="fr"?f[2]:f[1]) : c; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);

function seed(){
  return {
    users:[], sessionUserId:null,
    seq:{user:0,post:2,activity:3,initiative:2,certificate:0,notification:1,media:1,log:0},
    settings:{about:"نادي صُنّاع الأثر – Impact Makers Club نادٍ شبابي جزائري يجمع الشباب حول المبادرات التطوعية والأنشطة الثقافية والتوعوية والتكوينية، لصناعة أثر إيجابي حقيقي في المجتمع. نؤمن أن كل شاب قادر على أن يكون صانع أثر في حيّه وولايته ووطنه.",
      facebook:"",instagram:"",youtube:"",tiktok:"",whatsapp:"",email:"",phone:"",address:"",joinOpen:true},
    posts:[
      {id:1,type:"announcement",pinned:true,published:true,createdAt:"2026-12-31T11:11:00",
       title:"إطلاق تطبيق نادي صُنّاع الأثر",
       body:"بسم الله نبدأ.\n\nيسرّ نادي صُنّاع الأثر – Impact Makers Club أن يعلن إطلاق تطبيقه الرسمي، منصة شبابية جزائرية تجمع الأعضاء حول المبادرات التطوعية والأنشطة الثقافية والتوعوية والتكوينية.\n\nمن خلال التطبيق يمكنكم:\n• إنشاء حساب وطلب الانضمام إلى النادي\n• متابعة الأنشطة والتسجيل فيها\n• اقتراح مبادرات تطوعية والانضمام إلى فرق العمل\n• تتبّع ساعات التطوع وشهادات المشاركة\n• متابعة أخبار النادي وإعلاناته وإحصائيات أثره\n\nنصنع اليوم... لنترك أثرًا يدوم.\nمرحبًا بكل شاب وشابة يؤمنان أن الأثر يبدأ بخطوة."},
      {id:2,type:"news",pinned:false,published:true,createdAt:"2026-12-31T11:12:00",
       title:"فتح باب الانضمام واستقبال أفكار المبادرات",
       body:"يفتح نادي صُنّاع الأثر باب الانضمام أمام الشباب الراغبين في التطوع وصناعة أثر إيجابي في مجتمعهم.\n\nأنشئ حسابك من التطبيق وأرسل طلب الانضمام، وستراجع الإدارة الطلبات وتتواصل مع المقبولين.\n\nكما نستقبل أفكاركم للمبادرات التطوعية والثقافية والتوعوية: فكرة صغيرة في حيّك قد تتحول إلى أثر يدوم. شاركنا فكرتك من قسم المبادرات بعد قبول عضويتك."}
    ],
    activities:[
      {id:1,title:"اللقاء التعريفي الافتتاحي لنادي صُنّاع الأثر",category:"meeting",
       startsAt:"2027-01-09T10:00",endsAt:"2027-01-09T12:00",deadline:"2027-01-08T20:00",
       location:"يُعلن المكان النهائي قريبًا عبر إشعارات التطبيق",capacity:50,volunteerHours:0,beneficiaries:0,status:"published",
       description:"لقاء افتتاحي للتعريف بالنادي ورؤيته وبرامجه، والتعرف على الأعضاء الجدد وفرق العمل. سيتم تأكيد المكان النهائي قبل الموعد عبر إشعار داخل التطبيق.",
       program:"10:00 الاستقبال والتعارف\n10:15 كلمة افتتاحية والتعريف بالنادي\n10:40 عرض أقسام التطبيق وكيفية الانضمام والمشاركة\n11:10 نقاش مفتوح: أفكار الأعضاء لأولى المبادرات\n11:45 تشكيل فرق العمل الأولية والختام",
       registrations:[]},
      {id:2,title:"ورشة مهارات العمل التطوعي وإدارة المبادرات",category:"workshop",
       startsAt:"2027-01-16T09:30",endsAt:"2027-01-16T12:30",deadline:"2027-01-15T20:00",
       location:"يُعلن المكان النهائي قريبًا عبر إشعارات التطبيق",capacity:30,volunteerHours:3,beneficiaries:0,status:"published",
       description:"ورشة تكوينية للأعضاء الجدد حول أساسيات العمل التطوعي: كيف تولد الفكرة، وكيف تتحول إلى مبادرة منظمة بفريق عمل وأهداف واضحة وأثر قابل للقياس.",
       program:"09:30 مدخل إلى العمل التطوعي وأخلاقياته\n10:15 من الفكرة إلى المبادرة: التخطيط وتحديد الأهداف\n11:00 إدارة فريق العمل وتوزيع المهام\n11:45 تطبيق عملي: تصميم مبادرة مصغرة\n12:15 عرض النتائج والختام",
       registrations:[]},
      {id:3,title:"حملة تشجير وتنظيف محيط الحي",category:"campaign",
       startsAt:"2027-01-23T09:00",endsAt:"2027-01-23T12:00",deadline:"2027-01-22T20:00",
       location:"يُحدَّد الحي ونقطة التجمع قريبًا عبر إشعارات التطبيق",capacity:40,volunteerHours:3,beneficiaries:0,status:"published",
       description:"أول حملة ميدانية للنادي: تنظيف محيط الحي وغرس شتلات، بمشاركة الأعضاء وسكان الحي. تُحتسب ساعات المشاركة في سجل التطوع لكل عضو.",
       program:"09:00 التجمع وتوزيع الفرق والمهام\n09:15 انطلاق حملة التنظيف\n10:30 غرس الشتلات وسقيها\n11:30 توثيق النتائج وصورة جماعية\n12:00 الختام",
       registrations:[]}
    ],
    initiatives:[
      {id:1,title:"مبادرة «أثر في حيّي»",category:"تطوعية",status:"approved",progress:0,beneficiaries:0,
       location:"أحياء الأعضاء المشاركين",team:[],updates:[],createdBy:null,
       description:"مبادرة مفتوحة تستقبل أفكار الأعضاء لتحسين أحيائهم: تنظيف وتشجير، صيانة مرافق، دعم كبار السن، أو أي فكرة صغيرة بأثر كبير. تُدرس الأفكار وتُحوَّل الأفضل منها إلى مشاريع ميدانية بفرق عمل من الأعضاء.",
       goals:"• جمع أفكار الأعضاء وتصنيفها حسب الحي والحاجة\n• اختيار أولى المشاريع القابلة للتنفيذ\n• تشكيل فرق عمل ميدانية وتوثيق النتائج بالصور",results:""},
      {id:2,title:"مبادرة دعم التلاميذ ومرافقتهم دراسيًا",category:"اجتماعية",status:"approved",progress:0,beneficiaries:0,
       location:"يُعلن مكان الحصص قريبًا",team:[],updates:[],createdBy:null,
       description:"مبادرة لمرافقة التلاميذ في دراستهم: حصص دعم ومراجعة، توجيه في اختيار الشعب والمسارات، وتشجيع على القراءة والمطالعة، بإشراف أعضاء النادي من الطلبة والأساتذة المتطوعين.",
       goals:"• تنظيم حصص دعم دورية في المواد الأساسية\n• مرافقة تلاميذ الأقسام النهائية في التحضير للامتحانات\n• غرس حب القراءة عبر أنشطة مطالعة شبابية",results:""}
    ],
    certificates:[], volunteerLogs:[],
    notifications:[{id:1,title:"مرحبًا بكم في نادي صُنّاع الأثر",audience:"all",userId:null,readBy:[],
      body:"انطلق تطبيق النادي رسميًا. تصفّحوا الأنشطة الافتتاحية، سجّلوا في اللقاء التعريفي، وشاركونا أفكاركم لأولى المبادرات. نصنع اليوم... لنترك أثرًا يدوم.",
      createdAt:"2026-12-31T11:12:00"}],
    media:[{id:1,title:"الشعار الرسمي للنادي",type:"image",url:"__LOGO__",caption:"نصنع اليوم... لنترك أثرًا يدوم"}]
  };
}
let db;
try{ db = JSON.parse(localStorage.getItem(DB_KEY)) || seed(); }catch(e){ db = seed(); }
const save = () => localStorage.setItem(DB_KEY, JSON.stringify(db));
save();

const me = () => db.users.find(u=>u.id===db.sessionUserId) || null;
const isAdmin = () => { const u=me(); return !!u && u.role==="admin" && u.status==="active"; };
const userName = id => { const u=db.users.find(x=>x.id===id); return u?u.name:"عضو"; };
const userHours = id => db.volunteerLogs.filter(l=>l.userId===id).reduce((s,l)=>s+(+l.hours||0),0);
function stats(){
  return {
    members: db.users.filter(u=>u.status==="active").length,
    initiativesDone: db.initiatives.filter(i=>i.status==="completed").length,
    beneficiaries: db.initiatives.reduce((s,i)=>s+(+i.beneficiaries||0),0)
                 + db.activities.reduce((s,a)=>s+(+a.beneficiaries||0),0),
    volHours: db.volunteerLogs.reduce((s,l)=>s+(+l.hours||0),0),
    courses: db.activities.filter(a=>["course","workshop"].includes(a.category)).length,
    certificates: db.certificates.length
  };
}
async function hashPassword(password, salt){
  const data = new TextEncoder().encode(salt + ":" + password);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function toast(msg){
  const el=document.getElementById("toast"); el.textContent=msg; el.classList.remove("hidden");
  clearTimeout(toast._h); toast._h=setTimeout(()=>el.classList.add("hidden"),3400);
}
function openModal(html){
  document.getElementById("modalBody").innerHTML=html;
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal(){ document.getElementById("modal").classList.add("hidden"); }

/* ---------- Navigation ---------- */
let route = "home", routeArg = null, activityFilter = "all", adminTab = "users";
const NAV = [["home","🏠"],["news","📰"],["activities","📅"],["initiatives","🌱"],["gallery","🖼️"],["account","👤"]];
function renderNav(){
  const items = NAV.slice();
  if(isAdmin()) items.push(["admin","🛠️"]);
  document.getElementById("bottomnav").innerHTML = items.map(([r,ic])=>
    `<button data-nav="${r}" class="${route===r?"active":""}"><span class="ic">${ic}</span>${esc(t(r))}</button>`).join("");
  document.querySelector("[data-i18n=club]").textContent = t("club");
  document.querySelector("[data-i18n=install]").textContent = t("install");
  document.getElementById("langBtn").textContent = lang==="ar" ? "FR" : "عربي";
  const u=me();
  document.getElementById("authBtn").textContent = u ? u.name.split(" ")[0] : t("login");
  const unread = u ? db.notifications.filter(n=>(n.audience==="all"||n.userId===u.id) && !n.readBy.includes(u.id)).length : 0;
  const badge=document.getElementById("bellBadge");
  badge.textContent=unread; badge.classList.toggle("hidden",!unread);
}
function go(r,arg){ route=r; routeArg=arg??null; render(); window.scrollTo({top:0}); }
function render(){
  renderNav();
  const v=document.getElementById("view");
  const views={home:viewHome,news:viewNews,activities:viewActivities,initiatives:viewInitiatives,
    gallery:viewGallery,account:viewAccount,admin:viewAdmin,notifications:viewNotifications,
    activity:viewActivityDetail,initiative:viewInitiativeDetail,post:viewPostDetail};
  v.innerHTML=(views[route]||viewHome)() + footerHtml();
  document.querySelectorAll(".logo-img").forEach(img=>{ if(!img.src) img.src=window.IMC_LOGO; });
}
function footerHtml(){
  const s=db.settings, links=[];
  const add=(url,label)=>{ if(url) links.push(`<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`); };
  add(s.facebook,"Facebook"); add(s.instagram,"Instagram"); add(s.youtube,"YouTube"); add(s.tiktok,"TikTok");
  if(s.whatsapp) links.push(`<a href="https://wa.me/${esc(s.whatsapp.replace(/[^\d]/g,""))}" target="_blank" rel="noopener">WhatsApp</a>`);
  add("https://github.com/kouidrewalid-web/impactmakersclub","GitHub");
  return `<footer class="site pattern"><strong>${esc(t("club"))}</strong> — Impact Makers Club<br>
    نصنع اليوم... لنترك أثرًا يدوم<br>${links.join("")}
    ${s.email?`<div dir="ltr">${esc(s.email)}</div>`:""}${s.phone?`<div dir="ltr">${esc(s.phone)}</div>`:""}
    ${s.address?`<div>${esc(s.address)}</div>`:""}</footer>`;
}
function postCard(p){
  return `<article class="card">${p.pinned?`<span class="tag gold">📌 مثبّت</span>`:""}
    <span class="tag">${p.type==="announcement"?"إعلان رسمي":p.type==="coverage"?"تغطية إعلامية":"خبر"}</span>
    <h3>${esc(p.title)}</h3><p class="meta">${fmtDate(p.createdAt)}</p>
    <p>${esc(p.body.slice(0,180))}${p.body.length>180?"…":""}</p>
    <button class="btn btn-ghost btn-sm" data-nav="post" data-arg="${p.id}">${esc(t("readMore"))}</button></article>`;
}
function activityCard(a){
  const reg=a.registrations.filter(r=>r.status==="registered").length;
  const left=Math.max(0,(a.capacity||0)-reg);
  return `<article class="card"><span class="tag">${esc(catName(a.category))}</span>
    <h3>${esc(a.title)}</h3>
    <p class="meta">📅 ${fmtDate(a.startsAt)}<br>📍 ${esc(a.location||"—")}<br>
    🎟️ ${a.capacity?`${left} ${esc(t("seatsLeft"))} من ${a.capacity}`:"مفتوح"}</p>
    <p>${esc(a.description.slice(0,150))}${a.description.length>150?"…":""}</p>
    <button class="btn btn-sm" data-nav="activity" data-arg="${a.id}">التفاصيل والتسجيل</button></article>`;
}
function initiativeCard(i){
  return `<article class="card"><span class="tag">${esc(i.category)}</span>
    <span class="tag gold">${({proposed:"قيد المراجعة",approved:"معتمدة",in_progress:"قيد التنفيذ",completed:"منجزة",rejected:"مرفوضة"})[i.status]||i.status}</span>
    <h3>${esc(i.title)}</h3><p>${esc(i.description.slice(0,150))}${i.description.length>150?"…":""}</p>
    <div class="progress" aria-label="التقدم ${i.progress||0}%"><i style="width:${i.progress||0}%"></i></div>
    <p class="meta">التقدم ${i.progress||0}% • فريق العمل ${i.team.length} • المستفيدون ${i.beneficiaries||0}</p>
    <button class="btn btn-sm" data-nav="initiative" data-arg="${i.id}">التفاصيل والانضمام</button></article>`;
}
function viewHome(){
  const s=stats(), now=Date.now();
  const upcoming=db.activities.filter(a=>a.status==="published"&&new Date(a.startsAt)>=now)
    .sort((a,b)=>new Date(a.startsAt)-new Date(b.startsAt)).slice(0,3);
  const posts=db.posts.filter(p=>p.published)
    .sort((a,b)=>(b.pinned-a.pinned)||new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3);
  const stat=(v,k)=>`<div class="stat"><b>${v}</b><span>${esc(t(k))}</span></div>`;
  return `<section class="hero pattern">
      <img class="logo-img" alt="شعار نادي صُنّاع الأثر">
      <h1>${esc(t("club"))}</h1><div class="en">Impact Makers Club</div>
      <div class="slogan">نصنع اليوم... لنترك أثرًا يدوم</div>
      <p class="about">${esc(db.settings.about)}</p>
      <div class="row" style="justify-content:center">
        <button class="btn btn-gold" data-nav="account">انضم إلى النادي</button>
        <button class="btn btn-ghost" data-nav="activities">${esc(t("activities"))}</button>
        <button class="btn btn-ghost" data-nav="initiatives">${esc(t("initiatives"))}</button>
      </div></section>
    <h2 class="section">${esc(t("stats"))}</h2>
    <div class="stats">${stat(s.members,"members")}${stat(s.initiativesDone,"initiativesDone")}
      ${stat(s.beneficiaries,"beneficiaries")}${stat(s.volHours,"volHours")}
      ${stat(s.courses,"courses")}${stat(s.certificates,"certificates")}</div>
    <h2 class="section">${esc(t("upcoming"))}</h2>
    ${upcoming.length?`<div class="grid">${upcoming.map(activityCard).join("")}</div>`:`<div class="empty">لا أنشطة قادمة حاليًا.</div>`}
    <h2 class="section">${esc(t("latestNews"))}</h2>
    ${posts.length?`<div class="grid">${posts.map(postCard).join("")}</div>`:`<div class="empty">لا أخبار بعد.</div>`}
    <h2 class="section">${esc(t("initiatives"))}</h2>
    <div class="grid">${db.initiatives.filter(i=>i.status!=="rejected").slice(0,3).map(initiativeCard).join("")}</div>`;
}
function viewNews(){
  const posts=db.posts.filter(p=>p.published||isAdmin())
    .sort((a,b)=>(b.pinned-a.pinned)||new Date(b.createdAt)-new Date(a.createdAt));
  return `<h2 class="section">${esc(t("news"))}</h2>
    ${posts.length?`<div class="grid">${posts.map(postCard).join("")}</div>`:`<div class="empty">لا أخبار بعد.</div>`}`;
}
function viewPostDetail(){
  const p=db.posts.find(x=>x.id==routeArg);
  if(!p) return `<div class="empty">المنشور غير موجود.</div>`;
  return `<article class="card"><span class="tag">${p.type==="announcement"?"إعلان رسمي":p.type==="coverage"?"تغطية إعلامية":"خبر"}</span>
    <h2>${esc(p.title)}</h2><p class="meta">${fmtDate(p.createdAt)}</p><div>${nl2br(p.body)}</div></article>`;
}

/* ---------- Activities ---------- */
function viewActivities(){
  const chips=[["all",t("all")],...CATEGORIES.map(c=>[c[0],catName(c[0])])];
  const list=db.activities.filter(a=>(a.status==="published"||isAdmin()) &&
    (activityFilter==="all"||a.category===activityFilter))
    .sort((a,b)=>new Date(a.startsAt)-new Date(b.startsAt));
  return `<h2 class="section">${esc(t("activities"))}</h2>
    <div class="chips">${chips.map(([k,label])=>
      `<button class="chip ${activityFilter===k?"active":""}" data-filter="${k}">${esc(label)}</button>`).join("")}</div>
    ${list.length?`<div class="grid">${list.map(activityCard).join("")}</div>`:`<div class="empty">لا أنشطة في هذه الفئة بعد.</div>`}`;
}
function myReg(a){ const u=me(); return u?a.registrations.find(r=>r.userId===u.id):null; }
function viewActivityDetail(){
  const a=db.activities.find(x=>x.id==routeArg);
  if(!a) return `<div class="empty">النشاط غير موجود.</div>`;
  const u=me(), reg=myReg(a);
  const confirmed=a.registrations.filter(r=>r.status==="registered").length;
  const waiting=a.registrations.filter(r=>r.status==="waitlist").length;
  let action="";
  if(!u) action=`<button class="btn btn-gold" data-nav="account">سجّل دخولك للتسجيل في النشاط</button>`;
  else if(u.status!=="active") action=`<p class="tag gold">حسابك بانتظار قبول الإدارة — التسجيل في الأنشطة متاح للأعضاء المقبولين.</p>`;
  else if(reg) action=`<p class="tag">${reg.status==="registered"?"✅ أنت مسجّل في هذا النشاط":"⏳ أنت في قائمة الانتظار"}</p>
    <button class="btn btn-danger btn-sm" data-action="cancel-reg" data-id="${a.id}">إلغاء التسجيل</button>`;
  else action=`<button class="btn btn-gold" data-action="register-activity" data-id="${a.id}">${esc(t("register"))}</button>`;
  return `<article class="card"><span class="tag">${esc(catName(a.category))}</span>
    <h2>${esc(a.title)}</h2>
    <p class="meta">📅 ${fmtDate(a.startsAt)}${a.endsAt?` ← ${fmtDate(a.endsAt)}`:""}<br>
    📍 ${esc(a.location||"—")}${a.wilaya?` — ${esc(a.wilaya)}`:""}<br>
    🎟️ المسجّلون ${confirmed}${a.capacity?` / ${a.capacity}`:""} • قائمة الانتظار ${waiting}
    ${a.volunteerHours?`<br>🤝 ساعات تطوع عند الحضور: ${a.volunteerHours}`:""}
    ${a.deadline?`<br>⏰ آخر أجل للتسجيل: ${fmtDate(a.deadline)}`:""}</p>
    <div>${nl2br(a.description)}</div>
    ${a.program?`<h3>البرنامج</h3><div>${nl2br(a.program)}</div>`:""}
    <div class="row" style="margin-top:16px">${action}</div></article>`;
}
function registerActivity(id){
  const u=me(), a=db.activities.find(x=>x.id==id);
  if(!u||!a) return;
  if(u.status!=="active") return toast("حسابك بانتظار قبول الإدارة.");
  if(myReg(a)) return toast("أنت مسجّل أصلًا.");
  if(a.deadline && new Date(a.deadline)<Date.now()) return toast("انتهى أجل التسجيل.");
  const confirmed=a.registrations.filter(r=>r.status==="registered").length;
  const status=(!a.capacity||confirmed<a.capacity)?"registered":"waitlist";
  a.registrations.push({userId:u.id,status,attended:false,at:new Date().toISOString()});
  save(); render();
  toast(status==="registered"?"تم تسجيلك في النشاط ✅":"المقاعد مكتملة — أُضفت إلى قائمة الانتظار ⏳");
}
function cancelRegistration(id){
  const u=me(), a=db.activities.find(x=>x.id==id);
  if(!u||!a) return;
  const was=myReg(a);
  a.registrations=a.registrations.filter(r=>r.userId!==u.id);
  if(was&&was.status==="registered"){
    const next=a.registrations.find(r=>r.status==="waitlist");
    if(next){ next.status="registered";
      notify(next.userId,"تحرّر مقعد لك",`أصبحت مسجّلًا في نشاط «${a.title}».`); }
  }
  save(); render(); toast("أُلغي تسجيلك.");
}

/* ---------- Initiatives ---------- */
function viewInitiatives(){
  const list=db.initiatives.filter(i=>i.status!=="rejected"||isAdmin());
  return `<div class="row between"><h2 class="section" style="margin:0">${esc(t("initiatives"))}</h2>
    <button class="btn btn-gold btn-sm" data-action="propose-open">💡 ${esc(t("propose"))}</button></div>
    <div style="height:14px"></div>
    ${list.length?`<div class="grid">${list.map(initiativeCard).join("")}</div>`:`<div class="empty">لا مبادرات بعد.</div>`}`;
}
function viewInitiativeDetail(){
  const i=db.initiatives.find(x=>x.id==routeArg);
  if(!i) return `<div class="empty">المبادرة غير موجودة.</div>`;
  const u=me(), inTeam=u&&i.team.includes(u.id);
  let action="";
  if(!u) action=`<button class="btn btn-gold" data-nav="account">سجّل دخولك للانضمام</button>`;
  else if(u.status!=="active") action=`<p class="tag gold">الانضمام لفرق العمل متاح للأعضاء المقبولين.</p>`;
  else if(inTeam) action=`<p class="tag">✅ أنت في فريق العمل</p>
    <button class="btn btn-danger btn-sm" data-action="leave-team" data-id="${i.id}">مغادرة الفريق</button>`;
  else if(i.status==="approved"||i.status==="in_progress")
    action=`<button class="btn btn-gold" data-action="join-team" data-id="${i.id}">${esc(t("joinTeam"))}</button>`;
  return `<article class="card"><span class="tag">${esc(i.category)}</span>
    <h2>${esc(i.title)}</h2>
    <p class="meta">📍 ${esc(i.location||"—")} • المستفيدون ${i.beneficiaries||0}</p>
    <div>${nl2br(i.description)}</div>
    ${i.goals?`<h3>الأهداف</h3><div>${nl2br(i.goals)}</div>`:""}
    <h3>تقدم المبادرة: ${i.progress||0}%</h3>
    <div class="progress"><i style="width:${i.progress||0}%"></i></div>
    ${i.results?`<h3>النتائج</h3><div>${nl2br(i.results)}</div>`:""}
    <h3>فريق العمل (${i.team.length})</h3>
    <p>${i.team.length?i.team.map(id=>`<span class="tag">${esc(userName(id))}</span>`).join(" "):"لم ينضم أحد بعد — كن أول المنضمين."}</p>
    <div class="row">${action}
      ${(inTeam||isAdmin())?`<button class="btn btn-ghost btn-sm" data-action="update-open" data-id="${i.id}">توثيق تقدم</button>`:""}
    </div>
    ${i.updates.length?`<h3>آخر التحديثات</h3>${i.updates.slice().reverse().map(up=>
      `<div class="card" style="margin-bottom:8px"><p class="meta">${fmtDate(up.at)} — ${esc(userName(up.by))}</p>${nl2br(up.text)}</div>`).join("")}`:""}
    </article>`;
}
function proposeForm(){
  const u=me();
  if(!u) return go("account");
  if(u.status!=="active") return toast("اقتراح المبادرات متاح للأعضاء المقبولين.");
  openModal(`<h3>💡 اقتراح مبادرة</h3><form data-form="propose">
    <div class="field"><label>عنوان المبادرة</label><input name="title" required minlength="3" maxlength="140"></div>
    <div class="field"><label>الصنف</label><select name="category">
      <option>تطوعية</option><option>اجتماعية</option><option>ثقافية</option><option>توعوية</option><option>تكوينية</option><option>بيئية</option></select></div>
    <div class="field"><label>وصف الفكرة</label><textarea name="description" rows="4" required></textarea></div>
    <div class="field"><label>الأهداف</label><textarea name="goals" rows="3"></textarea></div>
    <div class="field"><label>المكان / الحي</label><input name="location"></div>
    <button class="btn btn-gold">إرسال لمراجعة الإدارة</button></form>`);
}

/* ---------- Gallery & notifications ---------- */
function viewGallery(){
  if(!db.media.length) return `<h2 class="section">${esc(t("gallery"))}</h2><div class="empty">المعرض فارغ بعد.</div>`;
  return `<h2 class="section">${esc(t("gallery"))}</h2><div class="gallery">${db.media.map(m=>{
    const url=m.url==="__LOGO__"?window.IMC_LOGO:m.url;
    const yt=String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
    const media=m.type==="video"
      ? (yt?`<iframe src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen loading="lazy" title="${esc(m.title)}"></iframe>`
           :`<video src="${esc(url)}" controls preload="metadata"></video>`)
      : `<img src="${esc(url)}" alt="${esc(m.title)}" loading="lazy">`;
    return `<figure>${media}<figcaption>${esc(m.title)}${m.caption?`<div class="meta" style="font-weight:400">${esc(m.caption)}</div>`:""}</figcaption></figure>`;
  }).join("")}</div>`;
}
function notify(userId,title,body){
  db.notifications.push({id:++db.seq.notification,title,body,audience:userId?"user":"all",
    userId:userId||null,readBy:[],createdAt:new Date().toISOString()});
}
function viewNotifications(){
  const u=me();
  if(!u) return `<div class="empty">سجّل دخولك لعرض إشعاراتك.<br><br>
    <button class="btn btn-gold" data-nav="account">${esc(t("login"))}</button></div>`;
  const list=db.notifications.filter(n=>n.audience==="all"||n.userId===u.id)
    .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  return `<div class="row between"><h2 class="section" style="margin:0">${esc(t("notifications"))}</h2>
    <button class="btn btn-ghost btn-sm" data-action="mark-read">تعليم الكل كمقروء</button></div>
    <div style="height:14px"></div>
    ${list.length?list.map(n=>`<div class="card notif ${n.readBy.includes(u.id)?"":"unread"}" style="margin-bottom:10px">
      <strong>${esc(n.title)}</strong><p class="meta">${fmtDate(n.createdAt)}</p><div>${nl2br(n.body)}</div></div>`).join("")
      :`<div class="empty">لا إشعارات بعد.</div>`}`;
}

/* ---------- Account ---------- */
const STATUS_AR={pending:"بانتظار قبول الإدارة",active:"عضو نشط",rejected:"طلب مرفوض",suspended:"موقوف"};
function viewAccount(){
  const u=me();
  if(!u){
    return `<div class="grid" style="align-items:start">
    <section class="card form-card"><h2>تسجيل الدخول</h2>
      <form data-form="login">
        <div class="field"><label>البريد الإلكتروني أو رقم الهاتف</label><input name="login" required autocomplete="username"></div>
        <div class="field"><label>كلمة المرور</label><input name="password" type="password" required autocomplete="current-password"></div>
        <button class="btn" style="width:100%">${esc(t("login"))}</button>
      </form>
      ${db.users.length===0?`<p class="tag gold" style="margin-top:12px">أنت أول من يفتح هذه النسخة: أول حساب يُنشأ هنا يصبح حساب المسؤول في هذه النسخة المحلية.</p>`:""}
    </section>
    <section class="card form-card"><h2>طلب الانضمام إلى النادي</h2>
      ${db.settings.joinOpen?`<form data-form="register">
        <div class="field"><label>الاسم الكامل</label><input name="name" required minlength="3" autocomplete="name"></div>
        <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" required autocomplete="email"></div>
        <div class="field"><label>رقم الهاتف</label><input name="phone" autocomplete="tel"></div>
        <div class="field"><label>الولاية</label><input name="wilaya"></div>
        <div class="field"><label>كلمة المرور</label><input name="password" type="password" required minlength="6" autocomplete="new-password"></div>
        <button class="btn btn-gold" style="width:100%">إنشاء حسابي وطلب الانضمام</button>
        <p class="meta">يُحفظ حسابك في هذا المتصفح فقط في النسخة المستقلة الحالية.</p>
      </form>`:`<div class="empty">باب الانضمام مغلق حاليًا.</div>`}
    </section></div>`;
  }
  const myActs=db.activities.filter(a=>a.registrations.some(r=>r.userId===u.id));
  const myInits=db.initiatives.filter(i=>i.team.includes(u.id));
  const myCerts=db.certificates.filter(c=>c.userId===u.id);
  const myLogs=db.volunteerLogs.filter(l=>l.userId===u.id).slice().reverse();
  return `<section class="member-card pattern">
      <div class="row between"><img class="logo-img" alt="">
        <div><div class="no">${esc(u.memberNo)}</div><small>بطاقة عضوية رقمية — Digital Membership Card</small></div></div>
      <h2 style="margin:10px 0 2px;color:#fff">${esc(u.name)}</h2>
      <div>${u.role==="admin"?"مسؤول النادي":"عضو"} • ${esc(STATUS_AR[u.status]||u.status)}${u.wilaya?` • ${esc(u.wilaya)}`:""}</div>
      <small>عضو منذ ${fmtDate(u.createdAt)}</small>
    </section>
    ${u.status==="pending"?`<p class="tag gold" style="margin-top:12px">طلب انضمامك بانتظار قبول الإدارة. بعد القبول يمكنك التسجيل في الأنشطة والانضمام لفرق المبادرات.</p>`:""}
    <div class="stats" style="margin-top:16px">
      <div class="stat"><b>${userHours(u.id)}</b><span>${esc(t("volHours"))}</span></div>
      <div class="stat"><b>${myActs.length}</b><span>أنشطة مسجّل فيها</span></div>
      <div class="stat"><b>${myInits.length}</b><span>فرق مبادرات</span></div>
      <div class="stat"><b>${myCerts.length}</b><span>${esc(t("certificates"))}</span></div>
    </div>
    <h2 class="section">مشاركاتي</h2>
    ${myActs.length?`<div class="grid">${myActs.map(activityCard).join("")}</div>`:`<div class="empty">لم تسجّل في أي نشاط بعد.</div>`}
    <h2 class="section">سجل ساعات التطوع</h2>
    ${myLogs.length?`<div class="table-wrap"><table><tr><th>التاريخ</th><th>الساعات</th><th>السبب</th></tr>
      ${myLogs.map(l=>`<tr><td>${fmtDate(l.at)}</td><td>${l.hours}</td><td>${esc(l.reason)}</td></tr>`).join("")}</table></div>`
      :`<div class="empty">لا ساعات تطوع مسجلة بعد — تُضاف عند حضور الأنشطة والمبادرات.</div>`}
    <h2 class="section">${esc(t("certificates"))}</h2>
    ${myCerts.length?`<div class="grid">${myCerts.map(c=>`<div class="card"><span class="tag gold">${esc(c.type)}</span>
      <h3>${esc(c.title)}</h3><p class="meta">${fmtDate(c.at)} • رمز التحقق: <b dir="ltr">${esc(c.code)}</b></p>
      <button class="btn btn-sm" data-action="show-cert" data-id="${c.id}">عرض وطباعة الشهادة</button></div>`).join("")}</div>`
      :`<div class="empty">لا شهادات بعد.</div>`}
    <h2 class="section">الملف الشخصي</h2>
    <section class="card form-card"><form data-form="profile">
      <div class="field"><label>الاسم الكامل</label><input name="name" value="${esc(u.name)}" required></div>
      <div class="field"><label>رقم الهاتف</label><input name="phone" value="${esc(u.phone||"")}"></div>
      <div class="field"><label>الولاية</label><input name="wilaya" value="${esc(u.wilaya||"")}"></div>
      <div class="field"><label>نبذة عني</label><textarea name="bio" rows="3">${esc(u.bio||"")}</textarea></div>
      <button class="btn">حفظ التعديلات</button></form></section>
    <div class="row" style="margin-top:18px">
      ${isAdmin()?`<button class="btn btn-gold" data-nav="admin">🛠️ لوحة الإدارة</button>`:""}
      <button class="btn btn-danger" data-action="logout">${esc(t("logout"))}</button>
    </div>`;
}
async function doRegister(fd){
  const name=fd.get("name").trim(), email=fd.get("email").trim().toLowerCase();
  if(db.users.some(u=>u.email===email)) return toast("يوجد حساب بهذا البريد أصلًا.");
  const salt=uid()+uid();
  const first=db.users.length===0;
  const user={id:++db.seq.user,name,email,phone:(fd.get("phone")||"").trim(),
    wilaya:(fd.get("wilaya")||"").trim(),bio:"",salt,
    passHash:await hashPassword(fd.get("password"),salt),
    role:first?"admin":"member",status:first?"active":"pending",
    memberNo:"IMC-"+String(db.seq.user).padStart(4,"0"),createdAt:new Date().toISOString()};
  db.users.push(user); db.sessionUserId=user.id; save(); go("account");
  toast(first?"مرحبًا بك! أنت مسؤول هذه النسخة المحلية 👑":"تم إنشاء حسابك — طلبك بانتظار قبول الإدارة.");
}
async function doLogin(fd){
  const login=fd.get("login").trim().toLowerCase();
  const u=db.users.find(x=>x.email===login||x.phone===login);
  if(!u) return toast("لا يوجد حساب بهذه البيانات في هذا المتصفح.");
  const h=await hashPassword(fd.get("password"),u.salt);
  if(h!==u.passHash) return toast("كلمة المرور غير صحيحة.");
  db.sessionUserId=u.id; save(); go("account"); toast(`مرحبًا ${u.name.split(" ")[0]} 👋`);
}
function showCertificate(id){
  const c=db.certificates.find(x=>x.id==id); if(!c) return;
  const html=`<div class="certificate"><img class="logo-img" src="${window.IMC_LOGO}" alt="">
    <div>نادي صُنّاع الأثر — Impact Makers Club</div>
    <h2>${esc(c.type)}</h2>
    <p>تُمنح هذه الشهادة إلى</p><div class="name">${esc(userName(c.userId))}</div>
    <p>${esc(c.title)}</p>
    <p class="meta">${fmtDate(c.at)} • رمز التحقق: <b dir="ltr">${esc(c.code)}</b></p>
    <p>نصنع اليوم... لنترك أثرًا يدوم</p></div>`;
  openModal(html+`<div class="row" style="margin-top:14px;justify-content:center">
    <button class="btn btn-gold" data-action="print-cert" data-id="${c.id}">🖨️ طباعة / حفظ PDF</button></div>`);
}
function printCertificate(id){
  const c=db.certificates.find(x=>x.id==id); if(!c) return;
  document.getElementById("printArea").innerHTML=
    document.querySelector("#modalBody .certificate").outerHTML;
  window.print();
}

/* ---------- Admin ---------- */
function viewAdmin(){
  if(!isAdmin()) return `<div class="empty">لوحة الإدارة متاحة للمسؤول فقط.<br><br>
    <button class="btn btn-gold" data-nav="account">${esc(t("login"))}</button></div>`;
  const tabs=[["users","الأعضاء وطلبات الانضمام"],["activities","الأنشطة"],["initiatives","المبادرات"],
    ["posts","الأخبار"],["certificates","الشهادات"],["notify","الإشعارات"],["media","المعرض"],["settings","الإعدادات"]];
  const body={users:adminUsers,activities:adminActivities,initiatives:adminInitiatives,posts:adminPosts,
    certificates:adminCertificates,notify:adminNotify,media:adminMedia,settings:adminSettings}[adminTab]();
  return `<h2 class="section">🛠️ لوحة تحكم الإدارة</h2>
    <div class="tabs">${tabs.map(([k,label])=>
      `<button class="chip ${adminTab===k?"active":""}" data-admin-tab="${k}">${label}</button>`).join("")}</div>${body}`;
}
function adminUsers(){
  if(!db.users.length) return `<div class="empty">لا أعضاء بعد.</div>`;
  return `<div class="table-wrap"><table><tr><th>العضو</th><th>الحالة</th><th>الساعات</th><th>إجراءات</th></tr>
  ${db.users.map(u=>`<tr><td><b>${esc(u.name)}</b><br><span class="meta" dir="ltr">${esc(u.email)}</span><br>
      <span class="meta">${esc(u.memberNo)}${u.role==="admin"?" • مسؤول":""}</span></td>
    <td>${esc(STATUS_AR[u.status]||u.status)}</td><td>${userHours(u.id)}</td>
    <td><div class="row">
      ${u.status!=="active"?`<button class="btn btn-sm" data-action="user-status" data-id="${u.id}" data-v="active">قبول</button>`:""}
      ${u.status==="pending"?`<button class="btn btn-danger btn-sm" data-action="user-status" data-id="${u.id}" data-v="rejected">رفض</button>`:""}
      ${u.status==="active"&&u.id!==me().id?`<button class="btn btn-ghost btn-sm" data-action="user-status" data-id="${u.id}" data-v="suspended">إيقاف</button>`:""}
      ${u.role!=="admin"?`<button class="btn btn-gold btn-sm" data-action="user-role" data-id="${u.id}">ترقية لمسؤول</button>`:""}
      <button class="btn btn-ghost btn-sm" data-action="hours-open" data-id="${u.id}">+ ساعات تطوع</button>
    </div></td></tr>`).join("")}</table></div>`;
}
const field=(label,input)=>`<div class="field"><label>${label}</label>${input}</div>`;
const inp=(name,val="",extra="")=>`<input name="${name}" value="${esc(val)}" ${extra}>`;
const area=(name,val="",rows=3)=>`<textarea name="${name}" rows="${rows}">${esc(val)}</textarea>`;
function activityForm(a={}){
  return `<h3>${a.id?"تعديل نشاط":"إضافة نشاط"}</h3><form data-form="activity" data-id="${a.id||""}">
    ${field("العنوان",inp("title",a.title,"required maxlength=140"))}
    ${field("الفئة",`<select name="category">${CATEGORIES.map(c=>
      `<option value="${c[0]}" ${a.category===c[0]?"selected":""}>${c[1]}</option>`).join("")}</select>`)}
    ${field("تاريخ ووقت البداية",inp("startsAt",(a.startsAt||"").slice(0,16),'type="datetime-local" required'))}
    ${field("تاريخ ووقت النهاية",inp("endsAt",(a.endsAt||"").slice(0,16),'type="datetime-local"'))}
    ${field("آخر أجل للتسجيل",inp("deadline",(a.deadline||"").slice(0,16),'type="datetime-local"'))}
    ${field("المكان",inp("location",a.location))}
    ${field("الولاية",inp("wilaya",a.wilaya))}
    ${field("عدد المقاعد (0 = مفتوح)",inp("capacity",a.capacity??0,'type="number" min="0"'))}
    ${field("ساعات التطوع عند الحضور",inp("volunteerHours",a.volunteerHours??0,'type="number" min="0" step="0.5"'))}
    ${field("عدد المستفيدين",inp("beneficiaries",a.beneficiaries??0,'type="number" min="0"'))}
    ${field("الوصف",area("description",a.description,4))}
    ${field("البرنامج",area("program",a.program,5))}
    ${field("الحالة",`<select name="status">
      ${[["published","منشور"],["draft","مسودة"],["completed","منجز"],["cancelled","ملغي"]]
        .map(([v,l])=>`<option value="${v}" ${a.status===v?"selected":""}>${l}</option>`).join("")}</select>`)}
    <button class="btn btn-gold">حفظ النشاط</button></form>`;
}
function adminActivities(){
  return `<button class="btn btn-gold btn-sm" data-action="activity-open">➕ إضافة نشاط</button>
    <div style="height:12px"></div><div class="table-wrap"><table>
    <tr><th>النشاط</th><th>التاريخ</th><th>المسجّلون</th><th>إجراءات</th></tr>
    ${db.activities.map(a=>`<tr><td><b>${esc(a.title)}</b><br><span class="meta">${esc(catName(a.category))} • ${esc(a.status)}</span></td>
      <td>${fmtDate(a.startsAt)}</td>
      <td>${a.registrations.filter(r=>r.status==="registered").length}${a.capacity?"/"+a.capacity:""}
        (انتظار ${a.registrations.filter(r=>r.status==="waitlist").length})</td>
      <td><div class="row">
        <button class="btn btn-ghost btn-sm" data-action="attendance-open" data-id="${a.id}">الحضور</button>
        <button class="btn btn-ghost btn-sm" data-action="activity-open" data-id="${a.id}">تعديل</button>
        <button class="btn btn-danger btn-sm" data-action="activity-delete" data-id="${a.id}">حذف</button>
      </div></td></tr>`).join("")}</table></div>`;
}
function attendanceForm(a){
  const regs=a.registrations.filter(r=>r.status==="registered");
  openModal(`<h3>تسجيل حضور: ${esc(a.title)}</h3>
    ${regs.length?regs.map(r=>`<div class="row between card" style="margin-bottom:8px">
      <span><b>${esc(userName(r.userId))}</b> ${r.attended?'<span class="tag">حاضر ✅</span>':""}</span>
      ${r.attended?"":`<button class="btn btn-sm" data-action="attend" data-id="${a.id}" data-user="${r.userId}">تسجيل حضور (+${a.volunteerHours||0} ساعة)</button>`}
      </div>`).join(""):`<div class="empty">لا مسجّلين بعد.</div>`}`);
}
function initiativeForm(i={}){
  return `<h3>${i.id?"تعديل مبادرة":"إضافة مبادرة"}</h3><form data-form="initiative" data-id="${i.id||""}">
    ${field("العنوان",inp("title",i.title,"required maxlength=140"))}
    ${field("الصنف",inp("category",i.category||"تطوعية"))}
    ${field("الحالة",`<select name="status">
      ${[["proposed","قيد المراجعة"],["approved","معتمدة"],["in_progress","قيد التنفيذ"],["completed","منجزة"],["rejected","مرفوضة"]]
        .map(([v,l])=>`<option value="${v}" ${i.status===v?"selected":""}>${l}</option>`).join("")}</select>`)}
    ${field("التقدم %",inp("progress",i.progress??0,'type="number" min="0" max="100"'))}
    ${field("المستفيدون",inp("beneficiaries",i.beneficiaries??0,'type="number" min="0"'))}
    ${field("المكان",inp("location",i.location))}
    ${field("الوصف",area("description",i.description,4))}
    ${field("الأهداف",area("goals",i.goals,3))}
    ${field("النتائج",area("results",i.results,3))}
    <button class="btn btn-gold">حفظ المبادرة</button></form>`;
}
function adminInitiatives(){
  return `<button class="btn btn-gold btn-sm" data-action="initiative-open">➕ إضافة مبادرة</button>
    <div style="height:12px"></div><div class="table-wrap"><table>
    <tr><th>المبادرة</th><th>الحالة</th><th>الفريق</th><th>إجراءات</th></tr>
    ${db.initiatives.map(i=>`<tr><td><b>${esc(i.title)}</b>${i.createdBy?`<br><span class="meta">اقترحها ${esc(userName(i.createdBy))}</span>`:""}</td>
      <td>${esc(i.status)} • ${i.progress||0}%</td><td>${i.team.length}</td>
      <td><div class="row">
        ${i.status==="proposed"?`<button class="btn btn-sm" data-action="initiative-status" data-id="${i.id}" data-v="approved">اعتماد</button>
        <button class="btn btn-danger btn-sm" data-action="initiative-status" data-id="${i.id}" data-v="rejected">رفض</button>`:""}
        <button class="btn btn-ghost btn-sm" data-action="initiative-open" data-id="${i.id}">تعديل</button>
        <button class="btn btn-danger btn-sm" data-action="initiative-delete" data-id="${i.id}">حذف</button>
      </div></td></tr>`).join("")}</table></div>`;
}
function postForm(p={}){
  return `<h3>${p.id?"تعديل منشور":"نشر خبر / إعلان"}</h3><form data-form="post" data-id="${p.id||""}">
    ${field("العنوان",inp("title",p.title,"required maxlength=160"))}
    ${field("النوع",`<select name="type">
      ${[["news","خبر"],["announcement","إعلان رسمي"],["coverage","تغطية إعلامية"]]
        .map(([v,l])=>`<option value="${v}" ${p.type===v?"selected":""}>${l}</option>`).join("")}</select>`)}
    ${field("النص",area("body",p.body,7))}
    <label class="row"><input type="checkbox" name="pinned" style="width:auto" ${p.pinned?"checked":""}> تثبيت في الأعلى</label>
    <label class="row"><input type="checkbox" name="published" style="width:auto" ${p.published!==false?"checked":""}> منشور</label>
    <div style="height:10px"></div><button class="btn btn-gold">حفظ المنشور</button></form>`;
}
function adminPosts(){
  return `<button class="btn btn-gold btn-sm" data-action="post-open">➕ نشر خبر / إعلان</button>
    <div style="height:12px"></div><div class="table-wrap"><table>
    <tr><th>المنشور</th><th>النوع</th><th>إجراءات</th></tr>
    ${db.posts.map(p=>`<tr><td><b>${esc(p.title)}</b><br><span class="meta">${fmtDate(p.createdAt)}${p.published?"":" • مسودة"}</span></td>
      <td>${esc(p.type)}</td><td><div class="row">
        <button class="btn btn-ghost btn-sm" data-action="post-open" data-id="${p.id}">تعديل</button>
        <button class="btn btn-danger btn-sm" data-action="post-delete" data-id="${p.id}">حذف</button>
      </div></td></tr>`).join("")}</table></div>`;
}
function adminCertificates(){
  const actives=db.users.filter(u=>u.status==="active");
  return `<section class="card form-card"><h3>إصدار شهادة</h3>
    ${actives.length?`<form data-form="certificate">
      ${field("العضو",`<select name="userId">${actives.map(u=>
        `<option value="${u.id}">${esc(u.name)} (${esc(u.memberNo)})</option>`).join("")}</select>`)}
      ${field("نوع الشهادة",`<select name="type"><option>شهادة مشاركة</option><option>شهادة تقدير</option><option>شهادة تكوين</option></select>`)}
      ${field("نص الشهادة",area("title","",3))}
      <button class="btn btn-gold">إصدار الشهادة</button></form>`
      :`<div class="empty">لا أعضاء نشطون بعد.</div>`}</section>
    <h3>الشهادات الصادرة (${db.certificates.length})</h3>
    ${db.certificates.length?`<div class="table-wrap"><table><tr><th>العضو</th><th>الشهادة</th><th>الرمز</th><th></th></tr>
      ${db.certificates.map(c=>`<tr><td>${esc(userName(c.userId))}</td><td>${esc(c.type)} — ${esc(c.title)}</td>
        <td dir="ltr">${esc(c.code)}</td>
        <td><button class="btn btn-danger btn-sm" data-action="cert-delete" data-id="${c.id}">حذف</button></td></tr>`).join("")}
      </table></div>`:`<div class="empty">لا شهادات صادرة بعد.</div>`}`;
}
function adminNotify(){
  return `<section class="card form-card"><h3>إرسال إشعار داخل التطبيق</h3>
    <form data-form="notify">
      ${field("العنوان",inp("title","","required maxlength=140"))}
      ${field("النص",area("body","",4))}
      ${field("المستقبِل",`<select name="userId"><option value="">كل الأعضاء</option>
        ${db.users.filter(u=>u.status==="active").map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join("")}</select>`)}
      <button class="btn btn-gold">إرسال الإشعار</button></form></section>`;
}
function adminMedia(){
  return `<section class="card form-card"><h3>إضافة صورة / فيديو للمعرض</h3>
    <form data-form="media">
      ${field("العنوان",inp("title","","required"))}
      ${field("النوع",`<select name="type"><option value="image">صورة</option><option value="video">فيديو</option></select>`)}
      ${field("رابط الصورة أو الفيديو (YouTube أو رابط مباشر)",inp("url","","required dir=ltr"))}
      ${field("تعليق",inp("caption"))}
      <button class="btn btn-gold">إضافة للمعرض</button></form></section>
    <div style="height:12px"></div>
    ${db.media.map(m=>`<div class="row between card" style="margin-bottom:8px"><span>${esc(m.title)}</span>
      <button class="btn btn-danger btn-sm" data-action="media-delete" data-id="${m.id}">حذف</button></div>`).join("")}`;
}
function adminSettings(){
  const s=db.settings;
  return `<section class="card form-card"><h3>إعدادات النادي وروابط التواصل</h3>
    <form data-form="settings">
      ${field("نبذة النادي",area("about",s.about,5))}
      ${field("Facebook",inp("facebook",s.facebook,'dir="ltr"'))}
      ${field("Instagram",inp("instagram",s.instagram,'dir="ltr"'))}
      ${field("YouTube",inp("youtube",s.youtube,'dir="ltr"'))}
      ${field("TikTok",inp("tiktok",s.tiktok,'dir="ltr"'))}
      ${field("WhatsApp (رقم دولي)",inp("whatsapp",s.whatsapp,'dir="ltr"'))}
      ${field("البريد الإلكتروني",inp("email",s.email,'type="email" dir="ltr"'))}
      ${field("الهاتف",inp("phone",s.phone,'dir="ltr"'))}
      ${field("العنوان",inp("address",s.address))}
      <label class="row"><input type="checkbox" name="joinOpen" style="width:auto" ${s.joinOpen?"checked":""}> باب الانضمام مفتوح</label>
      <div style="height:10px"></div><button class="btn btn-gold">حفظ الإعدادات</button></form></section>`;
}

/* ---------- Events ---------- */
document.addEventListener("click", e=>{
  const nav=e.target.closest("[data-nav]");
  if(nav){ go(nav.dataset.nav, nav.dataset.arg?+nav.dataset.arg:null); return; }
  if(e.target.closest("[data-close-modal]")){ closeModal(); return; }
  const chip=e.target.closest("[data-filter]");
  if(chip){ activityFilter=chip.dataset.filter; render(); return; }
  const tab=e.target.closest("[data-admin-tab]");
  if(tab){ adminTab=tab.dataset.adminTab; render(); return; }
  const btn=e.target.closest("[data-action]"); if(!btn) return;
  const id=+btn.dataset.id, act=btn.dataset.action;
  const confirmDel=msg=>confirm(msg);
  switch(act){
    case "register-activity": registerActivity(id); break;
    case "cancel-reg": cancelRegistration(id); break;
    case "join-team": { const i=db.initiatives.find(x=>x.id===id);
      if(i&&!i.team.includes(me().id)){ i.team.push(me().id); save(); render(); toast("انضممت إلى فريق العمل 🌱"); } break; }
    case "leave-team": { const i=db.initiatives.find(x=>x.id===id);
      if(i){ i.team=i.team.filter(x=>x!==me().id); save(); render(); } break; }
    case "propose-open": proposeForm(); break;
    case "update-open": openModal(`<h3>توثيق تقدم المبادرة</h3><form data-form="initiative-update" data-id="${id}">
      ${field("نص التحديث",area("text","",4))}
      ${field("نسبة التقدم الجديدة % (اختياري)",inp("progress","","type=number min=0 max=100"))}
      <button class="btn btn-gold">نشر التحديث</button></form>`); break;
    case "logout": db.sessionUserId=null; save(); go("home"); toast("تم تسجيل الخروج."); break;
    case "mark-read": { const u=me();
      db.notifications.forEach(n=>{ if((n.audience==="all"||n.userId===u.id)&&!n.readBy.includes(u.id)) n.readBy.push(u.id); });
      save(); render(); break; }
    case "show-cert": showCertificate(id); break;
    case "print-cert": printCertificate(id); break;
    /* admin */
    case "user-status": { const u=db.users.find(x=>x.id===id);
      if(u){ u.status=btn.dataset.v; save();
        if(u.status==="active") notify(u.id,"تم قبول عضويتك 🎉","مرحبًا بك في نادي صُنّاع الأثر. يمكنك الآن التسجيل في الأنشطة والانضمام لفرق المبادرات.");
        save(); render(); toast("تم تحديث حالة العضو."); } break; }
    case "user-role": { const u=db.users.find(x=>x.id===id);
      if(u){ u.role="admin"; u.status="active"; save(); render(); toast("رُقّي العضو إلى مسؤول."); } break; }
    case "hours-open": openModal(`<h3>إضافة ساعات تطوع — ${esc(userName(id))}</h3>
      <form data-form="hours" data-id="${id}">
      ${field("عدد الساعات",inp("hours","","type=number min=0.5 step=0.5 required"))}
      ${field("السبب",inp("reason","","required"))}
      <button class="btn btn-gold">إضافة الساعات</button></form>`); break;
    case "activity-open": openModal(activityForm(db.activities.find(a=>a.id===id)||{})); break;
    case "activity-delete": if(confirmDel("حذف هذا النشاط وتسجيلاته؟")){
      db.activities=db.activities.filter(a=>a.id!==id); save(); render(); } break;
    case "attendance-open": attendanceForm(db.activities.find(a=>a.id===id)); break;
    case "attend": { const a=db.activities.find(x=>x.id===id), r=a.registrations.find(x=>x.userId===+btn.dataset.user);
      if(r&&!r.attended){ r.attended=true;
        if(a.volunteerHours) db.volunteerLogs.push({id:++db.seq.log,userId:r.userId,
          hours:+a.volunteerHours,reason:`حضور نشاط: ${a.title}`,at:new Date().toISOString()});
        save(); attendanceForm(a); renderNav(); toast("سُجّل الحضور وأُضيفت ساعات التطوع."); } break; }
    case "initiative-open": openModal(initiativeForm(db.initiatives.find(i=>i.id===id)||{})); break;
    case "initiative-delete": if(confirmDel("حذف هذه المبادرة؟")){
      db.initiatives=db.initiatives.filter(i=>i.id!==id); save(); render(); } break;
    case "initiative-status": { const i=db.initiatives.find(x=>x.id===id);
      if(i){ i.status=btn.dataset.v; save();
        if(i.createdBy) notify(i.createdBy, i.status==="approved"?"اعتُمدت مبادرتك 🎉":"تحديث حول مبادرتك",
          `مبادرة «${i.title}» أصبحت: ${i.status==="approved"?"معتمدة":"مرفوضة"}.`);
        save(); render(); } break; }
    case "post-open": openModal(postForm(db.posts.find(p=>p.id===id)||{})); break;
    case "post-delete": if(confirmDel("حذف هذا المنشور؟")){
      db.posts=db.posts.filter(p=>p.id!==id); save(); render(); } break;
    case "cert-delete": if(confirmDel("حذف هذه الشهادة؟")){
      db.certificates=db.certificates.filter(c=>c.id!==id); save(); render(); } break;
    case "media-delete": if(confirmDel("حذف هذا العنصر من المعرض؟")){
      db.media=db.media.filter(m=>m.id!==id); save(); render(); } break;
  }
});
document.addEventListener("submit", async e=>{
  const form=e.target.closest("[data-form]"); if(!form) return;
  e.preventDefault();
  const fd=new FormData(form), kind=form.dataset.form, id=+form.dataset.id||null;
  const num=k=>+(fd.get(k)||0), str=k=>(fd.get(k)||"").toString().trim();
  try{
    if(kind==="register") await doRegister(fd);
    else if(kind==="login") await doLogin(fd);
    else if(kind==="profile"){ const u=me();
      Object.assign(u,{name:str("name"),phone:str("phone"),wilaya:str("wilaya"),bio:str("bio")});
      save(); render(); toast("حُفظ ملفك الشخصي."); }
    else if(kind==="propose"){
      db.initiatives.push({id:++db.seq.initiative,title:str("title"),category:str("category"),
        description:str("description"),goals:str("goals"),location:str("location"),status:"proposed",
        progress:0,beneficiaries:0,team:[me().id],updates:[],results:"",createdBy:me().id});
      save(); closeModal(); render(); toast("أُرسلت فكرتك لمراجعة الإدارة 💡"); }
    else if(kind==="initiative-update"){ const i=db.initiatives.find(x=>x.id===id);
      i.updates.push({text:str("text"),by:me().id,at:new Date().toISOString()});
      if(fd.get("progress")!=="") i.progress=Math.min(100,Math.max(0,num("progress")));
      if(i.progress>=100) i.status="completed"; else if(i.progress>0&&i.status==="approved") i.status="in_progress";
      save(); closeModal(); render(); toast("نُشر التحديث."); }
    else if(kind==="activity"&&isAdmin()){
      const data={title:str("title"),category:str("category"),startsAt:str("startsAt"),endsAt:str("endsAt"),
        deadline:str("deadline"),location:str("location"),wilaya:str("wilaya"),capacity:num("capacity"),
        volunteerHours:num("volunteerHours"),beneficiaries:num("beneficiaries"),
        description:str("description"),program:str("program"),status:str("status")};
      if(id) Object.assign(db.activities.find(a=>a.id===id),data);
      else db.activities.push({id:++db.seq.activity,registrations:[],...data});
      save(); closeModal(); render(); toast("حُفظ النشاط."); }
    else if(kind==="initiative"&&isAdmin()){
      const data={title:str("title"),category:str("category"),status:str("status"),
        progress:Math.min(100,Math.max(0,num("progress"))),beneficiaries:num("beneficiaries"),
        location:str("location"),description:str("description"),goals:str("goals"),results:str("results")};
      if(id) Object.assign(db.initiatives.find(i=>i.id===id),data);
      else db.initiatives.push({id:++db.seq.initiative,team:[],updates:[],createdBy:null,...data});
      save(); closeModal(); render(); toast("حُفظت المبادرة."); }
    else if(kind==="post"&&isAdmin()){
      const data={title:str("title"),type:str("type"),body:str("body"),
        pinned:!!fd.get("pinned"),published:!!fd.get("published")};
      if(id) Object.assign(db.posts.find(p=>p.id===id),data);
      else db.posts.push({id:++db.seq.post,createdAt:new Date().toISOString(),...data});
      save(); closeModal(); render(); toast("حُفظ المنشور."); }
    else if(kind==="certificate"&&isAdmin()){
      const cert={id:++db.seq.certificate,userId:+fd.get("userId"),type:str("type"),
        title:str("title")||"تقديرًا لمشاركته الفعالة في أنشطة النادي وصناعة الأثر في المجتمع.",
        code:"IMC-CERT-"+uid().toUpperCase().slice(0,8),at:new Date().toISOString()};
      db.certificates.push(cert);
      notify(cert.userId,"شهادة جديدة 🏅",`صدرت لك ${cert.type} برمز تحقق ${cert.code}.`);
      save(); render(); toast("صدرت الشهادة."); }
    else if(kind==="notify"&&isAdmin()){
      notify(fd.get("userId")?+fd.get("userId"):null,str("title"),str("body"));
      save(); render(); toast("أُرسل الإشعار."); }
    else if(kind==="media"&&isAdmin()){
      db.media.push({id:++db.seq.media,title:str("title"),type:str("type"),url:str("url"),caption:str("caption")});
      save(); render(); toast("أُضيف إلى المعرض."); }
    else if(kind==="hours"&&isAdmin()){
      db.volunteerLogs.push({id:++db.seq.log,userId:id,hours:num("hours"),reason:str("reason"),
        at:new Date().toISOString()});
      save(); closeModal(); render(); toast("أُضيفت ساعات التطوع."); }
    else if(kind==="settings"&&isAdmin()){
      db.settings={about:str("about"),facebook:str("facebook"),instagram:str("instagram"),
        youtube:str("youtube"),tiktok:str("tiktok"),whatsapp:str("whatsapp"),email:str("email"),
        phone:str("phone"),address:str("address"),joinOpen:!!fd.get("joinOpen")};
      save(); render(); toast("حُفظت الإعدادات."); }
  }catch(err){ console.error(err); toast("حدث خطأ — حاول مرة أخرى."); }
});
document.getElementById("langBtn").addEventListener("click",()=>{
  lang = lang==="ar" ? "fr" : "ar";
  localStorage.setItem(LANG_KEY,lang);
  applyLang(); render(); refreshInstallBtn();
});
function applyLang(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang==="ar" ? "rtl" : "ltr";
}
/* ---------- PWA install ---------- */
let deferredInstallPrompt = null;
const isStandaloneApp = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIosDevice = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function refreshInstallBtn(){
  const btn = document.getElementById("installBtn");
  if(!btn) return;
  // Show when Chrome offers installation, or on iOS where install is manual.
  btn.classList.toggle("hidden", isStandaloneApp() || (!deferredInstallPrompt && !isIosDevice()));
}
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  refreshInstallBtn();
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  refreshInstallBtn();
  toast(lang==="fr" ? "Application installée ✅" : "تم تثبيت التطبيق ✅");
});
document.getElementById("installBtn").addEventListener("click", async () => {
  if(deferredInstallPrompt){
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => null);
    if(choice && choice.outcome === "accepted") deferredInstallPrompt = null;
    refreshInstallBtn();
    return;
  }
  // iOS Safari has no install prompt: explain the manual steps.
  openModal(lang==="fr"
    ? `<h3>📲 Installer l'application</h3>
       <p>Sur iPhone/iPad avec Safari :</p>
       <ol><li>Appuyez sur le bouton <strong>Partager</strong> ⬆️ en bas de l'écran.</li>
       <li>Choisissez <strong>« Sur l'écran d'accueil »</strong>.</li>
       <li>Appuyez sur <strong>Ajouter</strong> — l'icône du club apparaîtra sur votre écran d'accueil.</li></ol>`
    : `<h3>📲 تثبيت التطبيق</h3>
       <p>على آيفون/آيباد عبر متصفح Safari:</p>
       <ol><li>اضغط زر <strong>المشاركة</strong> ⬆️ أسفل الشاشة.</li>
       <li>اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</li>
       <li>اضغط <strong>إضافة</strong> — وستظهر أيقونة النادي على شاشتك الرئيسية.</li></ol>`);
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(err => console.warn("SW registration failed", err));
  });
}

/* ---------- Init ---------- */
document.querySelectorAll(".logo-img").forEach(img=>img.src=window.IMC_LOGO);
document.getElementById("favicon").href=window.IMC_LOGO;
applyLang(); render(); refreshInstallBtn();
setTimeout(()=>document.getElementById("splash").classList.add("done"),1600);
document.getElementById("splash").addEventListener("click",e=>e.currentTarget.classList.add("done"));
