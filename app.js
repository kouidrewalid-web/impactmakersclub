"use strict";
/* auto-update-all-v19: verified/strengthened automatic update for every
   installed user (version sync fix, 2-min checks, updated toast, manual
   check button + current version in Account, data preserved).
   notify-friends-v18: comment/reaction/friend notifications for every identity;
   anyone can comment/react and send friend requests to publisher/any user.
   everyone-visible-v17: EVERY visitor/installer (even anonymous, no
   account/name) broadcasts presence with a stable device identity and
   appears in the friends list of all users; installed-app + active-now
   badges, recently-active sorting, all-users count.
   auto-sync-v16: automatic public-relay sync of posts/members for everyone.
   auto-update-v15: installed PWA auto-updates (version.json check +
   service-worker updatefound/controllerchange, one guarded reload) and an
   honest local-mode banner until the central server is deployed.
   adhan-weather-v14: adhan icon/section with real adhan sound at prayer
   times for Ain El Hadjel, M'Sila (local solar calculation, Algeria
   method, offline) + temperature/weather measurement (Open-Meteo).
   central-backend-v13: central server (server/) + frontend sync; local fallback.
   members-visible-v12: every joined person (admin/member/pending/guest) visible in
   directory + search + chat contacts, wall defaults to "all" for everyone,
   guest profiles, share-app-link button.
   salat-reminder-v11: blessings-on-the-Prophet reminder alarm (interval, chime,
   vibration, snooze/stop-today, counters, optional browser notification) +
   developer credit bar at the very top of the app.
   naqel-style-v10: Naqel-Cargo-style home (curved dotted header, hero banner,
   two big action cards, 3 stat cards, services grid, latest, floating chat).
   facebook-social-v9: Facebook-like social bar, stories, reactions (like/love/support),
   people-you-may-know suggestions, big friend-request cards, presence (lastSeen).
   facebook-tasbih-v8: automatic tasbih counter, friend requests between members,
   Facebook-style posts wall (composer, feed filters, share, inline comments, profiles).
   dark-mode-v7: light/dark theme toggle (persisted, system-aware, no flash).
   open-chat-v6: Messenger-style 1-to-1 chat open to ANY person (guest, pending, member, admin) — no account needed.
   messenger-chat-v5: Messenger-style 1-to-1 chat for every registered person.
   open-publishing-v4: anyone (guest, pending, member, admin) can publish initiatives/posts and like/comment.
   نادي صُنّاع الأثر – Impact Makers Club
   Standalone (no-server) edition. All data lives in this browser's localStorage.
   Passwords are stored only as salted SHA-256 hashes. See README for limits. */

const DB_KEY = "imc_db_v1";
const LANG_KEY = "imc_lang";
const THEME_KEY = "imc_theme";
const CATEGORIES = [
  ["course","دورات تكوينية","Formations"],["workshop","ورشات تدريبية","Ateliers"],
  ["campaign","حملات تطوعية","Campagnes"],["social","مبادرات اجتماعية","Initiatives sociales"],
  ["cultural","أنشطة ثقافية","Activités culturelles"],["competition","مسابقات شبابية","Concours jeunes"],
  ["meeting","لقاءات وندوات","Rencontres"]
];
const I18N = {
  ar:{club:"نادي صُنّاع الأثر",home:"الرئيسية",news:"الأخبار",activities:"الأنشطة",initiatives:"المبادرات",
    gallery:"المعرض",messages:"المحادثات",account:"حسابي",admin:"الإدارة",notifications:"الإشعارات",login:"دخول",logout:"خروج",
    stats:"إحصائيات الأثر",latestNews:"آخر الأخبار والإعلانات",upcoming:"الأنشطة القادمة",
    members:"الأعضاء",initiativesDone:"مبادرات منجزة",beneficiaries:"المستفيدون",volHours:"ساعات التطوع",
    courses:"الدورات والورشات",certificates:"الشهادات",register:"التسجيل في النشاط",seatsLeft:"مقاعد متاحة",
    joinTeam:"الانضمام لفريق العمل",propose:"نشر مبادرة",all:"الكل",readMore:"اقرأ المزيد",install:"تثبيت التطبيق",
    search:"بحث",searchPlaceholder:"ابحث عن خبر، نشاط، مبادرة، منشور عضو…",officialNews:"أخبار النادي",memberPosts:"منشورات الأعضاء",
    publishPost:"نشر منشور",like:"إعجاب",comments:"التعليقات",noResults:"لا نتائج مطابقة لبحثك.",
    yourName:"اسمك (يظهر مع منشورك)",guest:"زائر",publishOpen:"النشر مفتوح للجميع — دون حاجة إلى حساب.",chatOpen:"المحادثات مفتوحة للجميع — دون حاجة إلى حساب.",darkMode:"الوضع الليلي",lightMode:"الوضع النهاري",
    wall:"المنشورات",people:"الأصدقاء",tasbih:"التسبيح",more:"المزيد",friends:"الأصدقاء",friendRequests:"طلبات الصداقة",
    discoverPeople:"اكتشاف الأعضاء",addFriend:"إضافة صديق",share:"مشاركة",whatsOnMind:"بم تفكر؟ شارك أثرًا أو فكرة…",stories:"قصص الأعضاء",suggestions:"أشخاص قد تعرفهم",recentlyActive:"نشط مؤخرًا",lastSeen:"آخر ظهور"},
  fr:{club:"Club des Faiseurs d'Impact",home:"Accueil",news:"Actualités",activities:"Activités",
    initiatives:"Initiatives",gallery:"Galerie",messages:"Messages",account:"Mon compte",admin:"Admin",notifications:"Notifications",
    login:"Connexion",logout:"Déconnexion",stats:"Statistiques d'impact",latestNews:"Dernières actualités",
    upcoming:"Activités à venir",members:"Membres",initiativesDone:"Initiatives réalisées",
    beneficiaries:"Bénéficiaires",volHours:"Heures de bénévolat",courses:"Formations et ateliers",
    certificates:"Certificats",register:"S'inscrire",seatsLeft:"places restantes",
    joinTeam:"Rejoindre l'équipe",propose:"Publier une initiative",all:"Tout",readMore:"Lire la suite",install:"Installer l'app",
    search:"Recherche",searchPlaceholder:"Rechercher une actualité, activité, initiative, publication…",officialNews:"Actualités du club",
    memberPosts:"Publications des membres",publishPost:"Publier",like:"J'aime",comments:"Commentaires",noResults:"Aucun résultat.",
    yourName:"Votre nom (affiché avec votre publication)",guest:"Visiteur",publishOpen:"Publication ouverte à tous — sans compte.",chatOpen:"Messagerie ouverte à tous — sans compte.",darkMode:"Mode sombre",lightMode:"Mode clair",
    wall:"Publications",people:"Amis",tasbih:"Tasbih",more:"Plus",friends:"Amis",friendRequests:"Demandes d'ami",
    discoverPeople:"Découvrir les membres",addFriend:"Ajouter un ami",share:"Partager",whatsOnMind:"À quoi pensez-vous ?",stories:"Stories des membres",suggestions:"Personnes que vous connaissez peut-être",recentlyActive:"Actif récemment",lastSeen:"Vu pour la dernière fois"}
};
let lang = localStorage.getItem(LANG_KEY) || "ar";
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl2br = s => esc(s).replace(/\n/g,"<br>");
const fmtDate = iso => iso ? new Intl.DateTimeFormat(lang==="fr"?"fr-DZ":"ar-DZ",
  {weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(iso)) : "";
const catName = c => { const f=CATEGORIES.find(x=>x[0]===c); return f ? (lang==="fr"?f[2]:f[1]) : c; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
/* ---------- Professional inline SVG icon set (no external dependency) ---------- */
const ICON_PATHS = {
  home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22v-8h6v8"/>',
  news:'<path d="M4 22h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0V9"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8z"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  sprout:'<path d="M7 20h10"/><path d="M12 20v-9"/><path d="M12 11a5 5 0 0 0-5-5H3v1a5 5 0 0 0 5 5h4z"/><path d="M12 8a5 5 0 0 1 5-5h4v1a5 5 0 0 1-5 5h-4z"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L6 21"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5 6.5-5s5.9 1.6 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.1"/><path d="M17.8 15.3c2 .7 3.3 2.2 3.7 4.7"/>',
  shield:'<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4.5"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  pin:'<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  ticket:'<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/><path d="M13 5v2"/><path d="M13 11v2"/><path d="M13 17v2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart:'<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4z"/>',
  thumbsUp:'<path d="M7 22V11"/><path d="M7 11l4.2-7.2c1.6 0 2.8 1.2 2.8 2.8L13.4 11H20a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 18.8 21H7"/><path d="M3 11v11"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>',
  comment:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  edit:'<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash:'<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
  plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-2 7 5.5-3 5.5 3-2-7"/>',
  trophy:'<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 0 4h3"/><path d="M17 6h3a2 2 0 0 1 0 4h-3"/>',
  graduation:'<path d="m12 4 10 5-10 5L2 9z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 9v5"/>',
  palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r=".6" fill="currentColor"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/><circle cx="16" cy="10" r=".6" fill="currentColor"/><path d="M12 21c4 0 2-4 5-4h1a3 3 0 0 0 3-3"/>',
  flag:'<path d="M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0"/>',
  lightbulb:'<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
  handshake:'<path d="m11 17 2 2a2.1 2.1 0 0 0 3-3"/><path d="m14 14 2.5-2.5a2.1 2.1 0 0 1 3 0l1.5 1.5a2.1 2.1 0 0 1 0 3L18 19"/><path d="M3 12l4.5-4.5a2.1 2.1 0 0 1 3 0L14 11"/><path d="m7 15-2.5 2.5a2.1 2.1 0 0 1-3 0L0 16" transform="translate(2 0)"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  printer:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download:'<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>',
  share:'<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  sparkles:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  send:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M9.9 4.6A10.6 10.6 0 0 1 12 4c6.5 0 10 8 10 8a17.6 17.6 0 0 1-3.2 3.9M6.6 6.9A16.8 16.8 0 0 0 2 12s3.5 8 10 8c1.5 0 2.9-.4 4.1-1"/><path d="m2 2 20 20"/><path d="M9.9 9.9a3 3 0 1 0 4.2 4.2"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  beads:'<circle cx="12" cy="12" r="8.2" stroke-dasharray="0.1 4.3" stroke-width="3.4" stroke-linecap="round"/><path d="M12 20.2v1.6"/><circle cx="12" cy="22.6" r="1" fill="currentColor"/>',
  userPlus:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.4 3.2-5 6.5-5 1.8 0 3.4.5 4.6 1.5"/><path d="M19 14v7"/><path d="M15.5 17.5h7"/>',
  userCheck:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.4 3.2-5 6.5-5 1.8 0 3.4.5 4.6 1.5"/><path d="m15.5 18 2 2 4-4.5"/>',
  userX:'<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.4 3.2-5 6.5-5 1.8 0 3.4.5 4.6 1.5"/><path d="m16 15 5 5"/><path d="m21 15-5 5"/>',
  ban:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  play:'<path d="m7 4.5 13 7.5-13 7.5z"/>',
  pause:'<path d="M8 5v14"/><path d="M16 5v14"/>',
  reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  volume:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  volumeX:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  idCard:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16.5c.6-1.7 1.7-2.5 3-2.5s2.4.8 3 2.5"/><path d="M15 9.5h4M15 13h4"/>',
  arrow:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  logout:'<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  mosque:'<path d="M12 2.5c.8 1.6 2.6 2.4 2.6 4.2H9.4C9.4 4.9 11.2 4.1 12 2.5z"/><path d="M7 21v-6.5a5 5 0 0 1 10 0V21"/><path d="M4 21h16"/><path d="M10.2 21v-3a1.8 1.8 0 0 1 3.6 0v3"/><path d="M4.5 21V9.5"/><path d="M19.5 21V9.5"/><circle cx="4.5" cy="7.8" r="1.1"/><circle cx="19.5" cy="7.8" r="1.1"/>',
  thermometer:'<path d="M14 4a2 2 0 1 0-4 0v9.3a4.5 4.5 0 1 0 4 0z"/><path d="M12 9v7"/><circle cx="12" cy="17.5" r="1.6" fill="currentColor"/>',
  cloud:'<path d="M17.5 19a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.2 11.6 4.2 4.2 0 0 0 7 19z"/>',
  cloudSun:'<path d="M12 3v1.6M5.6 5.6l1.1 1.1M3 12h1.6"/><path d="M8.5 8.2A3.4 3.4 0 0 1 15 9.4"/><path d="M18 20a3.6 3.6 0 0 0 .3-7.2A4.8 4.8 0 0 0 9 14.3 3.4 3.4 0 0 0 9.6 20z"/>',
  rain:'<path d="M17.5 15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.2 7.6 4.2 4.2 0 0 0 7 15z"/><path d="m8 18-1 2.5M12.5 18l-1 2.5M17 18l-1 2.5"/>',
  snow:'<path d="M17.5 15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.2 7.6 4.2 4.2 0 0 0 7 15z"/><path d="M8 18.5h.01M12 20h.01M16 18.5h.01M10 21.5h.01M14 21.5h.01" stroke-width="2.6"/>',
  storm:'<path d="M17.5 15a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.2 7.6 4.2 4.2 0 0 0 7 15z"/><path d="m12.5 15-2.2 3.6h3L11 22"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>'
};
const icon = (name, cls="") =>
  `<svg class="ic-svg ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]||""}</svg>`;
const CAT_ICON = {course:"graduation",workshop:"lightbulb",campaign:"flag",social:"heart",
  cultural:"palette",competition:"trophy",meeting:"users"};


function seed(){
  return {
    users:[], sessionUserId:null,
    seq:{user:0,post:2,activity:3,initiative:2,certificate:0,notification:1,media:1,log:0,memberPost:0,comment:0,message:0,friendRequest:0},
    settings:{about:"نادي صُنّاع الأثر – Impact Makers Club نادٍ شبابي جزائري يجمع الشباب حول المبادرات التطوعية والأنشطة الثقافية والتوعوية والتكوينية، لصناعة أثر إيجابي حقيقي في المجتمع. نؤمن أن كل شاب قادر على أن يكون صانع أثر في حيّه وولايته ووطنه.",
      facebook:"",instagram:"",youtube:"",tiktok:"",whatsapp:"",email:"",phone:"",address:"",joinOpen:true,
      leaderName:"قويدري وليد",deputyName:"معمري محمد"},
    posts:[
      {id:1,type:"announcement",pinned:true,published:true,createdAt:"2026-12-31T11:11:00",
       title:"إطلاق تطبيق نادي صُنّاع الأثر",
       body:"بسم الله نبدأ.\n\nيسرّ نادي صُنّاع الأثر – Impact Makers Club أن يعلن إطلاق تطبيقه الرسمي، منصة شبابية جزائرية تجمع الأعضاء حول المبادرات التطوعية والأنشطة الثقافية والتوعوية والتكوينية.\n\nمن خلال التطبيق يمكنكم:\n• إنشاء حساب وطلب الانضمام إلى النادي\n• متابعة الأنشطة والتسجيل فيها\n• نشر مبادرات تطوعية يراها الجميع والتفاعل معها والانضمام إلى فرق العمل\n• تتبّع ساعات التطوع وشهادات المشاركة\n• متابعة أخبار النادي وإعلاناته وإحصائيات أثره\n\nنصنع اليوم... لنترك أثرًا يدوم.\nمرحبًا بكل شاب وشابة يؤمنان أن الأثر يبدأ بخطوة."},
      {id:2,type:"news",pinned:false,published:true,createdAt:"2026-12-31T11:12:00",
       title:"فتح باب الانضمام واستقبال أفكار المبادرات",
       body:"يفتح نادي صُنّاع الأثر باب الانضمام أمام الشباب الراغبين في التطوع وصناعة أثر إيجابي في مجتمعهم.\n\nأنشئ حسابك من التطبيق وأرسل طلب الانضمام، وستراجع الإدارة الطلبات وتتواصل مع المقبولين.\n\nكما نستقبل أفكاركم للمبادرات التطوعية والثقافية والتوعوية: فكرة صغيرة في حيّك قد تتحول إلى أثر يدوم. شاركنا فكرتك من قسم المبادرات: النشر مفتوح للجميع، ويرى مبادرتك كل زوار التطبيق ويمكنهم التفاعل معها والتعليق عليها."}
    ],
    memberPosts:[],
    messages:[],
    groups:[],
    groupMessages:[],
    guests:[],
    friendRequests:[],
    blocks:[],
    tasbih:{},
    salat:{},
    adhan:{},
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
       location:"أحياء الأعضاء المشاركين",team:[],updates:[],createdBy:null,likes:[],comments:[],createdAt:"2026-12-31T11:12:00",
       description:"مبادرة مفتوحة تستقبل أفكار الأعضاء لتحسين أحيائهم: تنظيف وتشجير، صيانة مرافق، دعم كبار السن، أو أي فكرة صغيرة بأثر كبير. تُدرس الأفكار وتُحوَّل الأفضل منها إلى مشاريع ميدانية بفرق عمل من الأعضاء.",
       goals:"• جمع أفكار الأعضاء وتصنيفها حسب الحي والحاجة\n• اختيار أولى المشاريع القابلة للتنفيذ\n• تشكيل فرق عمل ميدانية وتوثيق النتائج بالصور",results:""},
      {id:2,title:"مبادرة دعم التلاميذ ومرافقتهم دراسيًا",category:"اجتماعية",status:"approved",progress:0,beneficiaries:0,
       location:"يُعلن مكان الحصص قريبًا",team:[],updates:[],createdBy:null,likes:[],comments:[],createdAt:"2026-12-31T11:12:00",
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
const save = () => { try{ localStorage.setItem(DB_KEY, JSON.stringify(db)); return true; }
  catch(e){ console.error(e); return false; } };
/* migrate older saved databases */
if(!Array.isArray(db.memberPosts)) db.memberPosts=[];
if(!Array.isArray(db.messages)) db.messages=[];
if(!Array.isArray(db.groups)) db.groups=[]; /* group-chat-v25 */
if(!Array.isArray(db.groupMessages)) db.groupMessages=[];
if(!Array.isArray(db.guests)) db.guests=[];
/* facebook-tasbih-v8 stores */
if(!Array.isArray(db.friendRequests)) db.friendRequests=[];
if(!Array.isArray(db.blocks)) db.blocks=[];
if(!db.tasbih||typeof db.tasbih!=="object"||Array.isArray(db.tasbih)) db.tasbih={};
if(!db.salat||typeof db.salat!=="object"||Array.isArray(db.salat)) db.salat={}; /* salat-reminder-v11 */
if(!db.adhan||typeof db.adhan!=="object"||Array.isArray(db.adhan)) db.adhan={}; /* adhan-weather-v14 */
db.settings=db.settings||{};
if(!db.settings.leaderName) db.settings.leaderName="قويدري وليد";
if(!db.settings.deputyName) db.settings.deputyName="معمري محمد";
/* adhan-weather-v14: automatic joining — pending members become active */
(db.users||[]).forEach(u=>{ if(u.status==="pending") u.status="active"; });
db.seq=db.seq||{};
db.seq.friendRequest=db.seq.friendRequest||db.friendRequests.reduce((m,x)=>Math.max(m,x.id||0),0);
/* notify-friends-v18: friendships/blocks keyed by identity (u:id or g:guest) */
db.friendRequests.forEach(r=>{ r.fromKey=r.fromKey||idKey(r.from); r.toKey=r.toKey||idKey(r.to); });
(db.blocks||[]).forEach(r=>{ r.fromKey=r.fromKey||idKey(r.from); r.toKey=r.toKey||idKey(r.to); });
db.memberPosts.forEach(p=>{ if(!p.authorKey) p.authorKey=p.authorId?("u:"+p.authorId):null;
  if(!Array.isArray(p.likes))p.likes=[]; if(!Array.isArray(p.comments))p.comments=[]; });
/* chat identity keys: "u:<userId>" for accounts, "g:<guestId>" for guests (open-chat-v6) */
const idKey = v => (typeof v==="number"||/^\d+$/.test(String(v))) ? "u:"+v : String(v);
db.messages.forEach(m=>{ m.from=idKey(m.from); m.to=idKey(m.to); });
(db.notifications||[]).forEach(n=>{ if(n.chatFrom!=null) n.chatFrom=idKey(n.chatFrom); });
db.seq.message = db.seq.message || db.messages.reduce((m,x)=>Math.max(m,x.id||0),0);
/* regression-fix-v26: sanitize possibly-corrupt records so one bad
   record can never break rendering, chat or posts */
db.groups=db.groups.filter(g=>g&&g.relayId).map(g=>({...g,name:String(g.name||"مجموعة"),
  members:Array.isArray(g.members)?g.members.filter(m=>m&&(m.identityKey||m.key)):[]}));
db.groupMessages=db.groupMessages.filter(m=>m&&m.groupId&&typeof m.text==="string");
db.messages=db.messages.filter(m=>m&&typeof m.text==="string");
db.memberPosts=db.memberPosts.filter(p=>p&&typeof p.body==="string");
db.seq.group=db.seq.group||db.groups.reduce((m,x)=>Math.max(m,x.id||0),0);
db.seq.groupMessage=db.seq.groupMessage||db.groupMessages.reduce((m,x)=>Math.max(m,x.id||0),0);
db.seq.memberPost = db.seq.memberPost || db.memberPosts.length;
db.seq.comment = db.seq.comment || 0;
/* initiatives: direct publishing + interaction (likes/comments) */
(db.initiatives||[]).forEach(i=>{
  if(!Array.isArray(i.likes)) i.likes=[];
  if(!Array.isArray(i.comments)) i.comments=[];
  if(!Array.isArray(i.team)) i.team=[];
  if(!Array.isArray(i.updates)) i.updates=[];
  if(i.status==="proposed") i.status="approved"; /* previously proposed = now published */
});
/* facebook-social-v9: reactions map + presence lastSeen */
function normalizeReactions(item){
  const hadReactions=item.reactions&&typeof item.reactions==="object"&&!Array.isArray(item.reactions);
  if(!hadReactions){ item.reactions={};
    (item.likes||[]).forEach(a=>{ item.reactions[String(a)]="like"; }); }
  Object.keys(item.reactions).forEach(k=>{
    if(!["like","love","support"].includes(item.reactions[k])) delete item.reactions[k]; });
  item.likes=Object.keys(item.reactions).map(k=>/^\d+$/.test(k)?+k:k);
  return item.reactions;
}
db.memberPosts.forEach(normalizeReactions);
(db.initiatives||[]).forEach(normalizeReactions);
(db.users||[]).forEach(u=>{ if(!u.lastSeen) u.lastSeen=u.createdAt||null; });
(db.guests||[]).forEach(g=>{ if(!g.lastSeen) g.lastSeen=g.createdAt||null; });
/* members-visible-v12: anyone who ever published/messaged as guest gets a
   visible guest profile so they appear in directory/search/contacts */
(function(){
  const seen=new Map((db.guests||[]).map(g=>[g.id,g]));
  const add=(key,name,at)=>{
    if(!key||!String(key).startsWith("g:")) return;
    const id=String(key).slice(2); if(!id) return;
    if(!seen.has(id)){ const g={id,name:name||"زائر",createdAt:at||new Date().toISOString(),lastSeen:at||null};
      db.guests.push(g); seen.set(id,g); }
    else if(name&&(!seen.get(id).name||seen.get(id).name==="زائر")) seen.get(id).name=name;
  };
  db.memberPosts.forEach(x=>add(x.authorKey,x.guestName,x.createdAt));
  (db.initiatives||[]).forEach(x=>add(x.authorKey,x.guestName,x.createdAt));
  (db.messages||[]).forEach(m=>{ add(m.from,null,m.at); add(m.to,null,m.at); });
})();
save();

const me = () => db.users.find(u=>u.id===db.sessionUserId) || null;
const isAdmin = () => { const u=me(); return !!u && u.role==="admin" && u.status==="active"; };
const userName = id => { const u=db.users.find(x=>x.id===id); return u?u.name:"عضو"; };
/* ---------- Open publishing: guests, pending users, members, admin ---------- */
const GUEST_ID_KEY="imc_guest_id", GUEST_NAME_KEY="imc_guest_name";
function guestId(){
  let g=localStorage.getItem(GUEST_ID_KEY);
  if(!g){ g="g_"+uid(); try{ localStorage.setItem(GUEST_ID_KEY,g); }catch(e){} }
  return g;
}
const actorId = () => { const u=me(); return u?u.id:guestId(); };
const savedGuestName = () => localStorage.getItem(GUEST_NAME_KEY)||"";
/* everyone-visible-v17: stable anonymous identity for every installer */
function deviceShortNo(id){ let h=0; const str=String(id||guestId());
  for(let i=0;i<str.length;i++) h=(h*31+str.charCodeAt(i))>>>0;
  return 1000+(h%9000); }
const anonDisplayName = id => lang==="fr" ? "Utilisateur du club "+deviceShortNo(id)
  : "مستخدم النادي "+deviceShortNo(id);
const isInstalledApp = () => { try{
  return window.matchMedia("(display-mode: standalone)").matches
    || window.navigator.standalone===true
    || localStorage.getItem("imc_installed")==="1"; }catch(e){ return false; } };
const myDisplayName = () => { const u=me(); return u?u.name:(savedGuestName()||anonDisplayName()); };
function rememberGuestName(name){ try{ localStorage.setItem(GUEST_NAME_KEY,name); }catch(e){} }
/* guest chat profile: stable guest id in this browser + editable display name */
function ensureGuestProfile(name){
  name=String(name||savedGuestName()||"").trim().slice(0,60);
  if(name.length<2) return null;
  const gid=guestId();
  let g=(db.guests||[]).find(x=>x.id===gid);
  if(!g){ g={id:gid,name,createdAt:new Date().toISOString()}; db.guests.push(g); }
  else if(g.name!==name){ g.name=name; g.updatedAt=new Date().toISOString(); }
  rememberGuestName(name); save();
  return g;
}
const myChatKey = () => { const u=me(); return u ? "u:"+u.id : "g:"+guestId(); };
function myIdentity(){
  const u=me();
  if(u) return {key:"u:"+u.id,kind:"user",id:u.id,name:u.name,role:u.role,status:u.status,wilaya:u.wilaya||"",lastSeen:u.lastSeen||null};
  const g=ensureGuestProfile();
  return g ? {key:"g:"+g.id,kind:"guest",id:g.id,name:g.name,lastSeen:g.lastSeen||null} : null;
}
function identityByKey(key){
  key=idKey(key);
  if(key.startsWith("u:")){ const u=db.users.find(x=>x.id===+key.slice(2));
    return u?{key,kind:"user",id:u.id,name:u.name,role:u.role,status:u.status,wilaya:u.wilaya||"",lastSeen:u.lastSeen||null}:null; }
  if(key.startsWith("g:")){ const g=(db.guests||[]).find(x=>x.id===key.slice(2));
    return {key,kind:"guest",id:key.slice(2),name:g?g.name:t("guest"),role:g?(g.relayRole||"guest"):"guest",installed:!!(g&&g.installed),anonymous:!!(g&&g.anonymous),gender:g?(g.gender||""):"",wilaya:g?(g.wilaya||""):"",lastSeen:g?(g.lastSeen||null):null,emailRegistered:!!(g&&g.emailRegistered),identityKey:g?(g.identityKey||""):"",publicKey:g?(g.publicKey||null):null,deviceId:g?(g.deviceId||""):""}; }
  return null;
}
const allIdentities = () => {
  /* chat-fix-v22: duplicate stale records for the same person (reinstall /
     new phone) made messages go to a dead device/key. Show only the
     freshest record per email-identity/device. */
  const byId=new Map();
  for(const g of (db.guests||[])){
    const k=g.identityKey||g.deviceId||g.id;
    const prev=byId.get(k);
    if(!prev||new Date(g.lastSeen||0)>new Date(prev.lastSeen||0)) byId.set(k,g);
  }
  return [
  ...db.users.map(u=>({key:"u:"+u.id,kind:"user",id:u.id,name:u.name,role:u.role,status:u.status,wilaya:u.wilaya||"",gender:u.gender||"",installed:!!u.installed,lastSeen:u.lastSeen||null})),
  ...[...byId.values()].map(g=>({key:"g:"+g.id,kind:"guest",id:g.id,name:g.name,role:g.relayRole||"guest",
    wilaya:g.wilaya||"",gender:g.gender||"",installed:!!g.installed,anonymous:!!g.anonymous,lastSeen:g.lastSeen||null,
    emailRegistered:!!g.emailRegistered,identityKey:g.identityKey||"",publicKey:g.publicKey||null,deviceId:g.deviceId||""}))
  ];
};
/* presence: honest lastSeen in this browser copy (not real cross-device online) */
function touchPresence(){
  const now=Date.now();
  const u=me();
  const rec=u || (db.guests||[]).find(g=>g.id===guestId());
  if(!rec) return;
  if(!rec.lastSeen || now-new Date(rec.lastSeen).getTime()>60000){
    rec.lastSeen=new Date(now).toISOString(); save();
  }
}
const isRecentlyActive = x => !!(x&&x.lastSeen&&Date.now()-new Date(x.lastSeen).getTime()<5*60000);
function presenceLabel(x){
  if(!x||!x.lastSeen) return "";
  if(isRecentlyActive(x)) return t("recentlyActive");
  return t("lastSeen")+" "+fmtDate(x.lastSeen);
}
const presenceDot = x => isRecentlyActive(x)
  ? `<span class="presence-dot" title="${esc(t("recentlyActive"))}" aria-label="${esc(t("recentlyActive"))}"></span>` : "";
/* author display name for initiatives / member posts / comments (account or guest) */
const authorNameOf = (accountId, guestName) =>
  accountId ? userName(accountId) : (guestName || t("guest"));
const initiativeAuthor = i => authorNameOf(i.createdBy, i.guestName);
const postAuthor = p => authorNameOf(p.authorId, p.guestName);
const commentAuthor = c => authorNameOf(c.userId, c.guestName);
const guestNameField = () => me() ? "" :
  `<div class="field"><label>${esc(t("yourName"))}</label>
   <input name="guestName" maxlength="60" autocomplete="name" value="${esc(myDisplayName())}"></div>`;
function readGuestName(str){
  if(me()) return "";
  let name=str("guestName").slice(0,60).trim();
  if(name.length<2) name=myDisplayName(); /* anonymous installers can interact too */
  ensureGuestProfile(name); return name;
}
const myKey = () => myChatKey();
const itemAuthorKey = item => item.authorKey || (item.authorId?("u:"+item.authorId):(item.createdBy?("u:"+item.createdBy):null));
const commenterKey = c => c.authorKey || (c.userId?("u:"+c.userId):null);
/* simple anti-spam: minimum interval between guest posts / comments in this browser */
function guestRateOk(kind){
  if(me()) return true;
  const key="imc_last_guest_"+kind, wait=kind==="comment"?5000:10000;
  const last=+(localStorage.getItem(key)||0), now=Date.now();
  if(now-last<wait){
    toast(lang==="fr"?"Veuillez patienter quelques secondes avant de publier à nouveau."
                     :"انتظر بضع ثوانٍ قبل النشر مرة أخرى.");
    return false;
  }
  try{ localStorage.setItem(key,String(now)); }catch(e){}
  return true;
}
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
let route = "home", routeArg = null, activityFilter = "all", adminTab = "users", newsTab = "official", searchQuery = "";
let wallFilter = "all", peopleTab = "discover", peopleQuery = "";
const expandedComments = new Set();
const NAV = [["home","home"],["wall","news"],["people","users"],["messages","chat"],["tasbih","beads"],["more","grid"]];
function renderNav(){
  const items = NAV.slice();
  const chatUnread = unreadChatCount();
  const friendBadge = pendingIncomingCount();
  document.getElementById("bottomnav").innerHTML = items.map(([r,ic])=>
    `<button data-nav="${r}" class="${(route===r||(r==="messages"&&(route==="chat"||route==="groupchat"))||(r==="people"&&route==="profile")||(r==="more"&&["news","activities","initiatives","gallery","account","admin","notifications","search","activity","initiative","post","adhan"].includes(route)))?"active":""}" aria-label="${esc(t(r))}"><span class="ic">${icon(ic)}${r==="messages"&&chatUnread?`<span class="nav-badge">${chatUnread>99?"99+":chatUnread}</span>`:""}${r==="people"&&friendBadge?`<span class="nav-badge">${friendBadge>99?"99+":friendBadge}</span>`:""}</span>${esc(t(r))}</button>`).join("");
  document.querySelector("[data-i18n=club]").textContent = t("club");
  document.querySelector("[data-i18n=install]").textContent = t("install");
  const sb=document.getElementById("searchBtn"); if(sb){ sb.setAttribute("aria-label",t("search")); sb.title=t("search"); }
  document.getElementById("langBtn").textContent = lang==="ar" ? "FR" : "عربي";
  const u=me();
  document.getElementById("authBtn").textContent = u ? t("account") : t("login");
  const hu=document.getElementById("headerUserName"), ha=document.getElementById("headerAvatar");
  if(hu&&ha){ const nm=u?u.name:(savedGuestName()||t("guest"));
    hu.textContent=nm.split(" ").slice(0,2).join(" ");
    ha.textContent=initials(nm);
    const hs=document.getElementById("headerUserSub");
    if(hs) hs.textContent=u?(u.role==="admin"?(lang==="fr"?"Administrateur":"مسؤول"):(lang==="fr"?"Membre":"عضو"))
      :(lang==="fr"?"Visiteur — touchez pour vous connecter":"زائر — اضغط للدخول"); }
  const fb=document.getElementById("floatChatBadge");
  if(fb){ fb.textContent=chatUnread>99?"99+":chatUnread; fb.classList.toggle("hidden",!chatUnread); }
  const fc=document.getElementById("floatChat");
  if(fc) fc.classList.toggle("hidden", route==="chat"||route==="groupchat"||route==="messages");
  const unread = unreadNotifCount();
  const badge=document.getElementById("bellBadge");
  badge.textContent=unread; badge.classList.toggle("hidden",!unread);
}
function go(r,arg){ if(r!=="tasbih") stopTasbihAuto();
  if(r==="wall") wallFilter="all"; /* members-visible-v12: feed shows everyone by default */
  route=r; routeArg=arg??null; render(); window.scrollTo({top:0}); }
function resetSocialFilters(){ wallFilter="all"; peopleQuery=""; contactQuery=""; searchQuery=""; peopleTab="discover"; }
function render(){
  touchPresence();
  renderNav();
  const v=document.getElementById("view");
  const views={home:viewHome,news:viewNews,activities:viewActivities,initiatives:viewInitiatives,
    gallery:viewGallery,messages:viewMessages,chat:viewChatThread,groupchat:viewGroupThread,account:viewAccount,admin:viewAdmin,notifications:viewNotifications,search:viewSearch,
    wall:viewWall,people:viewPeople,profile:viewProfile,tasbih:viewTasbih,more:viewMore,adhan:viewAdhan,
    activity:viewActivityDetail,initiative:viewInitiativeDetail,post:viewPostDetail,memberpost:viewMemberPostDetail};
  try{ v.innerHTML=(views[route]||viewHome)() + ((route==="chat"||route==="groupchat")?"":footerHtml()); }
  catch(e){ console.error("render",route,e);
    try{ v.innerHTML=viewHome()+footerHtml(); }
    catch(e2){ v.innerHTML='<div class="empty">حدث خطأ في العرض — أعد فتح التطبيق.</div>'; } }
  if(route==="chat"||route==="groupchat"){ renderNav(); /* opening a thread marks messages read: refresh unread badge */
    const th=document.getElementById("chatThread"); if(th) th.scrollTop=th.scrollHeight; }
  document.querySelectorAll(".logo-img").forEach(img=>{ if(!img.src) img.src=window.IMC_LOGO; });
}
function footerHtml(){
  const s=db.settings, links=[];
  const add=(url,label)=>{ if(url) links.push(`<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`); };
  add(s.facebook,"Facebook"); add(s.instagram,"Instagram"); add(s.youtube,"YouTube"); add(s.tiktok,"TikTok");
  if(s.whatsapp) links.push(`<a href="https://wa.me/${esc(s.whatsapp.replace(/[^\d]/g,""))}" target="_blank" rel="noopener">WhatsApp</a>`);
  add("https://github.com/kouidrewalid-web/impactmakersclub","GitHub");
  return `<footer class="site pattern"><strong>${esc(t("club"))}</strong> — Impact Makers Club<br>
    نصنع اليوم... لنترك أثرًا يدوم<br>
    <span class="dev-credit">${lang==="fr"?"Développé par kouidri walid":"تم تطويره من قبل kouidri walid"}</span><br>${links.join("")}
    ${s.email?`<div dir="ltr">${esc(s.email)}</div>`:""}${s.phone?`<div dir="ltr">${esc(s.phone)}</div>`:""}
    ${s.address?`<div>${esc(s.address)}</div>`:""}</footer>`;
}
function postCard(p){
  return `<article class="card">${p.pinned?`<span class="tag gold">${icon("pin","ic-sm")} مثبّت</span>`:""}
    <span class="tag">${p.type==="announcement"?"إعلان رسمي":p.type==="coverage"?"تغطية إعلامية":"خبر"}</span>
    <h3>${esc(p.title)}</h3><p class="meta">${fmtDate(p.createdAt)}</p>
    <p>${esc(p.body.slice(0,180))}${p.body.length>180?"…":""}</p>
    <button class="btn btn-ghost btn-sm" data-nav="post" data-arg="${p.id}">${esc(t("readMore"))}</button></article>`;
}
function activityCard(a){
  const reg=a.registrations.filter(r=>r.status==="registered").length;
  const left=Math.max(0,(a.capacity||0)-reg);
  return `<article class="card"><span class="tag">${icon(CAT_ICON[a.category]||"calendar","ic-sm")} ${esc(catName(a.category))}</span>
    <h3>${esc(a.title)}</h3>
    <p class="meta">${icon("calendar","ic-sm")} ${fmtDate(a.startsAt)}<br>${icon("pin","ic-sm")} ${esc(a.location||"—")}<br>${icon("ticket","ic-sm")} ${a.capacity?`${left} ${esc(t("seatsLeft"))} من ${a.capacity}`:"مفتوح"}</p>
    <p>${esc(a.description.slice(0,150))}${a.description.length>150?"…":""}</p>
    <button class="btn btn-sm" data-nav="activity" data-arg="${a.id}">التفاصيل والتسجيل</button></article>`;
}
const INIT_STATUS={approved:"منشورة",in_progress:"قيد التنفيذ",completed:"منجزة",hidden:"مخفية",rejected:"مرفوضة"};
const initiativeVisible=i=>{ const u=me();
  return (i.status!=="hidden"&&i.status!=="rejected")||isAdmin()||(u&&i.createdBy===u.id); };
function initiativeLikeBtn(i){ return reactionControl("initiative",i); }
function initiativeCard(i){
  return `<article class="card"><span class="tag">${icon("sprout","ic-sm")} ${esc(i.category)}</span>
    <span class="tag gold">${INIT_STATUS[i.status]||esc(i.status)}</span>
    <h3>${esc(i.title)}</h3>
    ${(i.createdBy||i.guestName)?`<p class="meta">${icon("user","ic-sm")} نشرها ${esc(initiativeAuthor(i))}${i.createdAt?` • ${fmtDate(i.createdAt)}`:""}</p>`:""}
    <p>${esc(i.description.slice(0,150))}${i.description.length>150?"…":""}</p>
    <div class="progress" aria-label="التقدم ${i.progress||0}%"><i style="width:${i.progress||0}%"></i></div>
    <p class="meta">التقدم ${i.progress||0}% • فريق العمل ${i.team.length} • المستفيدون ${i.beneficiaries||0}</p>
    <div class="row post-actions">${initiativeLikeBtn(i)}
      ${itemAuthorKey(i)?friendButtons(itemAuthorKey(i),true):""}
      <button class="btn btn-ghost btn-sm" data-nav="initiative" data-arg="${i.id}">${icon("comment","ic-sm")} ${esc(t("comments"))} (${(i.comments||[]).length})</button>
      <button class="btn btn-sm" data-nav="initiative" data-arg="${i.id}">التفاصيل والانضمام</button></div></article>`;
}

/* ---------- facebook-social-v9: reactions, social bar, stories ---------- */
const REACTIONS=[
  ["like","أعجبني","J'aime","thumbsUp"],
  ["love","أحببته","J'adore","heart"],
  ["support","رائع / أدعمه","Je soutiens","star"]
];
const reactionLabel = v => { const r=REACTIONS.find(x=>x[0]===v); return r?(lang==="fr"?r[2]:r[1]):t("like"); };
const reactionIcon = v => (REACTIONS.find(x=>x[0]===v)||REACTIONS[0])[3];
const expandedReactions = new Set();
function reactionCounts(item){
  const r=normalizeReactions(item), out={like:0,love:0,support:0};
  Object.values(r).forEach(v=>{ if(out[v]!=null) out[v]++; });
  return out;
}
const totalReactions = item => Object.keys(normalizeReactions(item)).length;
const myReaction = item => normalizeReactions(item)[String(actorId())]||null;
function reactionSummary(item){
  const c=reactionCounts(item);
  const parts=REACTIONS.filter(([v])=>c[v]>0).map(([v])=>
    `<span class="reaction-count reaction-${v}">${icon(reactionIcon(v),"ic-sm")} ${c[v]}</span>`);
  return parts.length?parts.join(""):`<span class="reaction-count">${icon("thumbsUp","ic-sm")} 0</span>`;
}
function reactionControl(kind,item){
  const mine=myReaction(item), total=totalReactions(item);
  const key=kind+":"+item.id, open=expandedReactions.has(key), c=reactionCounts(item);
  const mainLabel=mine?reactionLabel(mine):reactionLabel("like");
  return `<span class="reaction-wrap">
    <button class="like-btn reaction-main ${mine?"liked reaction-"+mine:""}" data-action="reaction-main"
      data-kind="${kind}" data-id="${item.id}" aria-label="${esc(mainLabel)}" aria-pressed="${!!mine}">
      ${icon(mine?reactionIcon(mine):"thumbsUp","ic-sm")} ${esc(mainLabel)}${total?` (${total})`:""}</button>
    <button class="reaction-expand" data-action="reaction-picker" data-kind="${kind}" data-id="${item.id}"
      aria-expanded="${open}" aria-label="${lang==="fr"?"Choisir une réaction":"اختيار تفاعل"}">${icon("sparkles","ic-sm")}</button>
    ${open?`<span class="reaction-picker" role="group" aria-label="${lang==="fr"?"Réactions":"التفاعلات"}">
      ${REACTIONS.map(([v])=>`<button class="reaction-option reaction-${v} ${mine===v?"selected":""}"
        data-action="reaction-set" data-kind="${kind}" data-id="${item.id}" data-v="${v}"
        aria-pressed="${mine===v}">${icon(reactionIcon(v),"ic-sm")} ${esc(reactionLabel(v))} (${c[v]})</button>`).join("")}
    </span>`:""}
  </span>`;
}
function toggleReaction(kind,id,value){
  const item=kind==="post"?db.memberPosts.find(x=>x.id===id)
    :db.initiatives.find(x=>x.id===id);
  if(!item) return;
  if(kind==="initiative"&&!initiativeVisible(item)) return;
  normalizeReactions(item);
  const aid=String(actorId()), mine=item.reactions[aid]||null;
  const next=value||mine||"like";
  const removed = mine===next;
  if(removed) delete item.reactions[aid]; else item.reactions[aid]=next;
  normalizeReactions(item);
  expandedReactions.delete(kind+":"+id);
  if(!removed) notifyInteraction(kind,item,"reaction",myDisplayName(),reactionLabel(next));
  save(); relayPublishReaction(kind,item); render();
  if(serverMode()&&item.serverId){ const val=item.reactions[aid]||null;
    (async()=>{ try{ await ensureGuestToken(); await api(`/api/${kind==="post"?"posts":"initiatives"}/${item.serverId}/reaction`,{method:"POST",body:{value:val}}); await syncFromServer(); }catch(e){ toast(e.message); } })(); }
}
function socialShortcuts(){
  const u=me(), unread=unreadChatCount(), pending=pendingIncomingCount();
  const myName=u?u.name:(savedGuestName()||t("guest"));
  const badge=n=>n?`<span class="shortcut-badge">${n>99?"99+":n}</span>`:"";
  return `<section class="social-bar card" aria-label="${lang==="fr"?"Réseau social du club":"التواصل الاجتماعي في النادي"}">
    <button class="social-composer" data-nav="wall">
      <span class="avatar" aria-hidden="true">${esc(initials(myName))}</span>
      <span class="social-composer-text">${esc(t("whatsOnMind"))}</span>
      ${icon("edit","ic-sm")}
    </button>
    <div class="social-shortcuts">
      <button class="social-shortcut" data-nav="wall">${icon("news")}<strong>${esc(t("wall"))}</strong>
        <span>${lang==="fr"?"Publier et réagir":"انشر وتفاعل"}</span></button>
      <button class="social-shortcut" data-nav="messages">${icon("chat")}${badge(unread)}
        <strong>${lang==="fr"?"Messages":"الرسائل"}</strong>
        <span>${unread?unread+" "+(lang==="fr"?"non lu(s)":"غير مقروءة"):(lang==="fr"?"Discuter avec tous":"راسل أي شخص")}</span></button>
      <button class="social-shortcut" data-action="open-friend-requests">${icon("userPlus")}${badge(pending)}
        <strong>${esc(t("friendRequests"))}</strong>
        <span>${pending?pending+" "+(lang==="fr"?"en attente":"بانتظارك"):(lang==="fr"?"Voir les demandes":"عرض الطلبات")}</span></button>
      <button class="social-shortcut" data-action="open-friends">${icon("users")}
        <strong>${esc(t("friends"))}</strong>
        <span>${friendCountKey(myKey())+" "+esc(t("friends"))}</span></button>
    </div>
  </section>`;
}
function storiesHtml(){
  const byAuthor=new Map();
  const consider=(key,name,at,route,arg,image,typeLabel)=>{
    if(!name||!at) return;
    const prev=byAuthor.get(key);
    if(!prev||new Date(at)>new Date(prev.at))
      byAuthor.set(key,{key,name,at,route,arg,image:image||"",typeLabel});
  };
  db.memberPosts.forEach(p=>{
    const key=p.authorKey||(p.authorId?"u:"+p.authorId:"name:"+postAuthor(p));
    consider(key,postAuthor(p),p.createdAt,"memberpost",p.id,safeImg(p.image),
      lang==="fr"?"Publication":"منشور");
  });
  db.initiatives.filter(initiativeVisible).forEach(i=>{
    if(!(i.createdBy||i.guestName)) return;
    const key=i.authorKey||(i.createdBy?"u:"+i.createdBy:"name:"+initiativeAuthor(i));
    consider(key,initiativeAuthor(i),i.createdAt,"initiative",i.id,"",
      lang==="fr"?"Initiative":"مبادرة");
  });
  const stories=[...byAuthor.values()]
    .sort((a,b)=>new Date(b.at)-new Date(a.at)).slice(0,12);
  if(!stories.length) return `<section class="stories-card card">
    <h3>${icon("sparkles","ic-sm")} ${esc(t("stories"))}</h3>
    <p class="meta">${lang==="fr"
      ?"Les stories des membres apparaîtront ici dès la première publication ou initiative."
      :"ستظهر قصص الأعضاء هنا عند أول منشور أو مبادرة — انشر الآن لتظهر قصتك."}</p>
    <button class="btn btn-gold btn-sm" data-nav="wall">${icon("plus","ic-sm")} ${esc(t("publishPost"))}</button>
  </section>`;
  return `<section class="stories-card card">
    <h3>${icon("sparkles","ic-sm")} ${esc(t("stories"))}</h3>
    <div class="stories-row">${stories.map(st=>{
      const ident=(st.key.startsWith("u:")||st.key.startsWith("g:"))?identityByKey(st.key):null;
      return `<button class="story" data-nav="${st.route}" data-arg="${st.arg}"
        aria-label="${esc(st.name)} — ${esc(st.typeLabel)}">
        <span class="story-ring"><span class="story-avatar">
          ${st.image?`<img src="${esc(st.image)}" alt="" loading="lazy">`:esc(initials(st.name))}
        </span>${ident?presenceDot(ident):""}</span>
        <strong>${esc(st.name.split(" ")[0])}</strong>
        <span class="meta">${esc(st.typeLabel)}</span>
      </button>`; }).join("")}
    </div>
  </section>`;
}
/* ---------- naqel-style-v10: services grid + home ---------- */
function servicesGrid(){
  const unread=unreadChatCount(), pending=pendingIncomingCount();
  const items=[
    ["wall","news",t("wall"),"gold",0],["people","users",t("people"),"green",pending],
    ["messages","chat",lang==="fr"?"Messages":"الرسائل","teal",unread],["tasbih","beads",t("tasbih"),"violet",0],
    ["tasbih","bell",lang==="fr"?"Rappel salat":"تذكير الصلاة على النبي","amber",0],
    ["adhan","mosque",lang==="fr"?"Adhan":"الأذان","green",0],
    ["adhan","thermometer",lang==="fr"?"Température":"قياس الحرارة","blue",0],
    ["activities","calendar",t("activities"),"blue",0],["initiatives","sprout",t("initiatives"),"green",0],
    ["news","news",t("news"),"amber",0],["gallery","image",t("gallery"),"rose",0],
    ["search","search",t("search"),"blue",0],["account","idCard",t("account"),"gold",0],
    ["notifications","bell",t("notifications"),"amber",0]
  ];
  if(isAdmin()) items.push(["admin","shield",t("admin"),"violet",0]);
  return `<div class="services-grid">${items.map(([r,ic,label,tone,badge])=>
    `<button class="service-tile" data-nav="${r}" aria-label="${esc(label)}">
      <span class="service-ic tone-${tone}">${icon(ic)}${badge?`<span class="tile-badge">${badge>99?"99+":badge}</span>`:""}</span>
      <strong>${esc(label)}</strong></button>`).join("")}
    <button class="service-tile" data-action="toggle-theme" aria-label="${esc(t("darkMode"))}">
      <span class="service-ic tone-violet">${icon(currentTheme()==="dark"?"sun":"moon")}</span>
      <strong>${esc(currentTheme()==="dark"?t("lightMode"):t("darkMode"))}</strong></button>
  </div>`;
}
function viewHome(){
  const s=stats(), now=Date.now();
  const upcoming=db.activities.filter(a=>a.status==="published"&&new Date(a.startsAt)>=now)
    .sort((a,b)=>new Date(a.startsAt)-new Date(b.startsAt)).slice(0,3);
  const latestPosts=[...db.memberPosts].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,2);
  const posts=db.posts.filter(p=>p.published)
    .sort((a,b)=>(b.pinned-a.pinned)||new Date(b.createdAt)-new Date(a.createdAt)).slice(0,2);
  const u=me();
  const statCard=(v,label,ic)=>`<div class="nq-stat"><span class="nq-stat-ic">${icon(ic)}</span>
    <span class="nq-stat-text"><b>${v}</b><span>${esc(label)}</span></span></div>`;
  return `<section class="nq-hero" aria-label="${esc(t("club"))}">
      <div class="nq-hero-art" aria-hidden="true"><span class="nq-hero-ring"></span>
        <img class="logo-img nq-hero-logo" alt=""></div>
      <div class="nq-hero-text">
        <span class="nq-hero-kicker">${esc(t("club"))} — Impact Makers Club</span>
        <h1>${L("نصنع اليوم...<br>لنترك أثرًا يدوم","Créer aujourd'hui...<br>laisser un impact durable")}</h1>
        <span class="nq-hero-line"></span>
        <p>${L("نادٍ شبابي جزائري للمبادرات التطوعية والأنشطة الثقافية والتوعوية والتكوينية.",
               "Club de jeunes algériens : bénévolat, culture, sensibilisation et formation.")}</p>
        <div class="nq-hero-fields">${[L("تطوع","Bénévolat"),L("ثقافة","Culture"),L("توعية","Sensibilisation"),L("تكوين","Formation")]
          .map(f=>`<span>${esc(f)}</span>`).join("")}</div>
      </div>
    </section>
    <div class="nq-actions">
      <button class="nq-action dark" data-nav="account">
        <span class="nq-action-ic">${icon("users")}</span>
        <strong>${u?L("حسابي وبطاقتي","Mon compte"):L("انضم إلى النادي","Rejoindre le club")}</strong>
        <small>${u?"My account":"Join the club"}</small>
        <span class="nq-arrow">${icon("arrow","ic-sm")}</span></button>
      <button class="nq-action bright" data-action="initiative-publish-open">
        <span class="nq-action-ic">${icon("sprout")}</span>
        <strong>${esc(t("propose"))}</strong>
        <small>Publish initiative</small>
        <span class="nq-arrow">${icon("arrow","ic-sm")}</span></button>
    </div>
    <div class="nq-stats">
      ${statCard(s.members,t("members"),"users")}
      ${statCard(db.initiatives.filter(initiativeVisible).length,t("initiatives"),"sprout")}
      ${statCard(s.volHours,t("volHours"),"clock")}
    </div>
    ${leadershipHtml()}
    <h2 class="section nq-section">${L("خدمات النادي","Services du club")}</h2>
    ${servicesGrid()}
    ${adhanCard(true)}
    ${weatherCard(true)}
    ${salatCard(true)}
    ${socialShortcuts()}
    ${storiesHtml()}
    ${wallComposer()}
    <h2 class="section nq-section">${L("آخر المنشورات","Dernières publications")}</h2>
    ${latestPosts.length?`<div class="feed">${latestPosts.map(p=>memberPostCard(p)).join("")}</div>`
      :`<div class="empty">${icon("news","ic-lg")}<br>${L("لا منشورات بعد — كن أول من ينشر من صندوق «بم تفكر؟» في الأعلى.","Aucune publication pour le moment.")}</div>`}
    <h2 class="section nq-section">${esc(t("upcoming"))}</h2>
    ${upcoming.length?`<div class="grid">${upcoming.map(activityCard).join("")}</div>`:`<div class="empty">${icon("calendar","ic-lg")}<br>لا أنشطة قادمة حاليًا.</div>`}
    <h2 class="section nq-section">${esc(t("latestNews"))}</h2>
    ${posts.length?`<div class="grid">${posts.map(postCard).join("")}</div>`:`<div class="empty">${icon("news","ic-lg")}<br>لا أخبار بعد.</div>`}
    <h2 class="section nq-section">${esc(t("initiatives"))}</h2>
    <div class="grid">${db.initiatives.filter(initiativeVisible).slice(0,3).map(initiativeCard).join("")}</div>
    <section class="card nq-about"><h3>${icon("heart","ic-sm")} ${L("عن النادي","À propos du club")}</h3>
      <p>${esc(db.settings.about)}</p>
      <p class="meta">${L("تم تطويره من قبل kouidri walid","Développé par kouidri walid")}</p></section>`;
}
/* ---------- News & member posts ---------- */
const initials = name => String(name||"ع").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("");
const safeImg = url => /^(https?:\/\/|data:image\/)/i.test(String(url||"").trim()) ? String(url).trim() : "";
function likeBtn(p){ return reactionControl("post",p); }
function commentListHtml(p){
  const comments=[...(p.comments||[])].sort((a,b)=>new Date(a.at)-new Date(b.at));
  return `${comments.length?comments.map(c=>`<div class="fb-comment">
      <span class="avatar sm" aria-hidden="true">${esc(initials(commentAuthor(c)))}</span>
      <div class="fb-comment-body"><strong>${esc(commentAuthor(c))}</strong>
        <span class="meta"> • ${fmtDate(c.at)}</span>
        <div>${nl2br(c.text)}</div></div>
      ${((commenterKey(c)===myKey())||isAdmin())?`<button class="btn btn-danger btn-sm" data-action="comment-delete" data-id="${p.id}" data-comment="${c.id}" aria-label="حذف التعليق">${icon("trash","ic-sm")}</button>`:""}
    </div>`).join("")
    :`<p class="meta">${lang==="fr"?"Aucun commentaire pour le moment.":"لا تعليقات بعد — كن أول من يعلّق."}</p>`}
    <form class="fb-comment-form" data-form="member-comment" data-id="${p.id}">
      ${guestNameField()}
      <div class="fb-comment-row">
        <span class="avatar sm" aria-hidden="true">${esc(initials(myDisplayName()))}</span>
        <input name="text" required maxlength="1000" autocomplete="off"
          placeholder="${lang==="fr"?"Écrire un commentaire…":"اكتب تعليقًا…"}" aria-label="${esc(t("comments"))}">
        <button class="btn btn-gold btn-sm" aria-label="${lang==="fr"?"Publier le commentaire":"نشر التعليق"}">${icon("send","ic-sm")}</button>
      </div></form>`;
}
function memberPostCard(p, full=false){
  const u=me(), mine=u && p.authorId===u.id;
  const img=safeImg(p.image);
  const authorHead = p.authorId
    ? `<button class="author-link" data-nav="profile" data-arg="${p.authorId}"><strong>${esc(postAuthor(p))}</strong></button>`
    : (p.authorKey&&String(p.authorKey).startsWith("g:")
      ? `<button class="author-link" data-nav="profile" data-arg="${esc(p.authorKey)}"><strong>${esc(postAuthor(p))}</strong></button> <span class="tag">${esc(t("guest"))}</span>`
      : `<strong>${esc(postAuthor(p))}</strong> <span class="tag">${esc(t("guest"))}</span>`);
  const showComments = true; /* notify-friends-v18: comment/reply box always visible to everyone */
  return `<article class="card member-post fb-post">
    <div class="post-head"><span class="avatar${p.authorId?genderClassFor(p.authorId):genderClassForKey(p.authorKey)}" aria-hidden="true">${esc(initials(postAuthor(p)))}</span>
      <div>${authorHead}
      <div class="meta">${fmtDate(p.createdAt)}${p.updatedAt?" • عُدّل":""}</div></div>
      <span class="tag gold">${icon("users","ic-sm")} ${esc(t("memberPosts"))}</span></div>
    ${p.title?`<h3>${esc(p.title)}</h3>`:""}
    ${img?`<img class="post-img" src="${esc(img)}" alt="" loading="lazy">`:""}
    <div class="fb-post-body">${full?nl2br(p.body):esc(p.body.slice(0,400))+(p.body.length>400?"…":"")}</div>
    <div class="fb-counts"><span class="reaction-summary">${reactionSummary(p)}</span>
      <span>${icon("comment","ic-sm")} ${(p.comments||[]).length} ${esc(t("comments"))}</span></div>
    <div class="fb-actions">
      ${likeBtn(p)}
      <button class="fb-action" data-action="member-post-comments" data-id="${p.id}" aria-expanded="${showComments}">${icon("comment","ic-sm")} ${esc(t("comments"))}</button>
      <button class="fb-action" data-action="member-post-share" data-id="${p.id}">${icon("share","ic-sm")} ${esc(t("share"))}</button>
      ${itemAuthorKey(p)?friendButtons(itemAuthorKey(p),true):""}
      ${mine?`<button class="fb-action" data-action="member-post-edit" data-id="${p.id}">${icon("edit","ic-sm")} تعديل</button>`:""}
      ${(mine||isAdmin())?`<button class="fb-action danger" data-action="member-post-delete" data-id="${p.id}">${icon("trash","ic-sm")} حذف</button>`:""}
    </div>
    ${showComments?`<div class="fb-comments" id="comments-${p.id}">${commentListHtml(p)}</div>`:""}
    </article>`;
}
function memberPostForm(p={}){
  return `<h3>${icon("edit","ic-sm")} ${p.id?"تعديل منشورك":esc(t("publishPost"))}</h3>
  <form data-form="member-post" data-id="${p.id||""}">
    ${p.id?"":guestNameField()}
    <div class="field"><label>عنوان المنشور</label><input name="title" required minlength="3" maxlength="140" value="${esc(p.title||"")}"></div>
    <div class="field"><label>نص المنشور</label><textarea name="body" rows="6" required maxlength="4000">${esc(p.body||"")}</textarea></div>
    <div class="field"><label>صورة من جهازك (اختياري)</label><input name="imageFile" type="file" accept="image/*"></div>
    <div class="field"><label>أو رابط صورة (اختياري)</label><input name="imageUrl" dir="ltr" placeholder="https://…" value="${esc(p.image&&!p.image.startsWith("data:")?p.image:"")}"></div>
    ${p.image?`<label class="row"><input type="checkbox" name="removeImage" style="width:auto"> إزالة الصورة الحالية</label><div style="height:8px"></div>`:""}
    <button class="btn btn-gold">${icon("send","ic-sm")} ${p.id?"حفظ التعديلات":"نشر المنشور"}</button>
    <p class="meta">يُنشر باسمك ويظهر للجميع في هذا المتصفح، ويمكن لأي شخص الإعجاب به والتعليق عليه. تُضغط الصورة المرفوعة تلقائيًا.${me()?"":" منشورات الزوار لا يمكن تعديلها أو حذفها إلا من الإدارة."}</p></form>`;
}
function openMemberPostForm(p){
  openModal(memberPostForm(p||{}));
}
async function compressImageFile(file){
  if(!file || !file.size) return "";
  if(!/^image\//.test(file.type)) throw new Error("not-image");
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; });
    const scale=Math.min(1,900/Math.max(img.width,img.height));
    const c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(img.width*scale)); c.height=Math.max(1,Math.round(img.height*scale));
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    let out=c.toDataURL("image/jpeg",0.78);
    if(out.length>650000) out=c.toDataURL("image/jpeg",0.55);
    if(out.length>800000) throw new Error("too-large");
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function viewNews(){
  const official=db.posts.filter(p=>p.published||isAdmin())
    .sort((a,b)=>(b.pinned-a.pinned)||new Date(b.createdAt)-new Date(a.createdAt));
  const member=[...db.memberPosts].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const u=me();
  const publishBox = `<button class="btn btn-gold" data-action="member-post-open">${icon("plus","ic-sm")} ${esc(t("publishPost"))}</button>
    <span class="tag gold">${esc(t("publishOpen"))}</span>`;
  return `<h2 class="section">${esc(t("news"))}</h2>
    <div class="tabs" role="tablist">
      <button class="chip ${newsTab==="official"?"active":""}" data-news-tab="official">${icon("news","ic-sm")} ${esc(t("officialNews"))}</button>
      <button class="chip ${newsTab==="members"?"active":""}" data-news-tab="members">${icon("users","ic-sm")} ${esc(t("memberPosts"))} (${member.length})</button>
    </div>
    ${newsTab==="official"
      ? (official.length?`<div class="grid">${official.map(postCard).join("")}</div>`
          :`<div class="empty">${icon("news","ic-lg")}<br>لا أخبار بعد.</div>`)
      : `<div class="row" style="margin-bottom:14px">${publishBox}</div>
         ${member.length?`<div class="feed">${member.map(p=>memberPostCard(p)).join("")}</div>`
          :`<div class="empty">${icon("users","ic-lg")}<br>لا منشورات أعضاء بعد — كن أول من ينشر.</div>`}`}`;
}
function viewPostDetail(){
  const p=db.posts.find(x=>x.id==routeArg);
  if(!p) return `<div class="empty">${icon("news","ic-lg")}<br>المنشور غير موجود.</div>`;
  return `<article class="card"><span class="tag">${icon("news","ic-sm")} ${p.type==="announcement"?"إعلان رسمي":p.type==="coverage"?"تغطية إعلامية":"خبر"}</span>
    <h2>${esc(p.title)}</h2><p class="meta">${icon("calendar","ic-sm")} ${fmtDate(p.createdAt)}</p><div>${nl2br(p.body)}</div></article>`;
}
function viewMemberPostDetail(){
  const p=db.memberPosts.find(x=>x.id==routeArg);
  if(!p) return `<div class="empty">${icon("users","ic-lg")}<br>المنشور غير موجود.</div>`;
  return `<div class="feed">${memberPostCard(p,true)}</div>`;
}

/* ---------- Search ---------- */
const normalizeAr = s => String(s??"").toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u0640]/g,"")
  .replace(/[إأآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي")
  .replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
  .replace(/\s+/g," ").trim();
function searchAll(q){
  const nq=normalizeAr(q); if(!nq) return [];
  const hit=(...parts)=>normalizeAr(parts.filter(Boolean).join(" ")).includes(nq);
  const groups=[];
  const add=(key,label,ic,items)=>{ if(items.length) groups.push({key,label,ic,items}); };
  add("posts",t("officialNews"),"news",db.posts.filter(p=>(p.published||isAdmin())&&hit(p.title,p.body))
    .map(p=>({title:p.title,snippet:p.body,route:"post",arg:p.id})));
  add("memberPosts",t("memberPosts"),"users",db.memberPosts.filter(p=>hit(p.title,p.body,postAuthor(p)))
    .map(p=>({title:p.title,snippet:`${postAuthor(p)} — ${p.body}`,route:"memberpost",arg:p.id})));
  add("activities",t("activities"),"calendar",db.activities.filter(a=>(a.status==="published"||isAdmin())&&hit(a.title,a.description,a.location,catName(a.category)))
    .map(a=>({title:a.title,snippet:`${catName(a.category)} • ${a.location||""} — ${a.description}`,route:"activity",arg:a.id})));
  add("initiatives",t("initiatives"),"sprout",db.initiatives.filter(i=>initiativeVisible(i)&&hit(i.title,i.description,i.category,i.location,initiativeAuthor(i)))
    .map(i=>({title:i.title,snippet:`${i.category} • ${i.location||""} — ${i.description}`,route:"initiative",arg:i.id})));
  add("people",t("people"),"users",allIdentities().filter(x=>hit(x.name,x.wilaya||"",
      x.kind==="guest"?("زائر مستخدم النادي "+deviceShortNo(x.id)+(x.installed?" مثبّت التطبيق":"")):x.role==="admin"?"مسؤول":x.status==="pending"?"بانتظار القبول":"عضو"))
    .map(x=>({title:x.name,personKey:x.key,
      snippet:`${x.kind==="guest"?t("guest"):x.role==="admin"?(lang==="fr"?"Admin":"مسؤول"):x.status==="pending"?(lang==="fr"?"En attente":"بانتظار القبول"):(lang==="fr"?"Membre":"عضو")}${x.wilaya?" • "+x.wilaya:""}`,
      route:"profile",arg:x.kind==="user"?x.id:x.key})));
  add("gallery",t("gallery"),"image",db.media.filter(m=>hit(m.title,m.caption))
    .map(m=>({title:m.title,snippet:m.caption||"",route:"gallery",arg:null})));
  return groups;
}
function searchResultsHtml(){
  if(!searchQuery.trim()){
    const people=allIdentities().sort((a,b)=>a.name.localeCompare(b.name,"ar"));
    return `<p class="meta" style="margin:0 0 10px">${lang==="fr"?"Tapez un mot pour chercher partout — voici toutes les personnes du club :":"اكتب كلمة للبحث في كل شيء — وهؤلاء كل أشخاص النادي الظاهرون الآن:"}</p>
    ${people.length?`<h3 class="search-group">${icon("users","ic-sm")} ${esc(t("people"))} (${people.length})</h3>
      <div class="feed">${people.map(x=>`<article class="card search-result">
        <button class="author-link" data-nav="profile" data-arg="${x.kind==="user"?x.id:esc(x.key)}">
        <span class="tag">${icon("user","ic-sm")} ${x.kind==="guest"?esc(t("guest")):x.role==="admin"?(lang==="fr"?"Admin":"مسؤول"):x.status==="pending"?(lang==="fr"?"En attente":"بانتظار القبول"):(lang==="fr"?"Membre":"عضو")}</span>
        <strong>${esc(x.name)}</strong>${x.wilaya?`<span class="meta">${esc(x.wilaya)}</span>`:""}</button>
        <span class="row">${friendButtons(x.key)}</span></article>`).join("")}</div>`
      :`<div class="empty">${icon("users","ic-lg")}<br>${lang==="fr"?"Aucune personne pour le moment.":"لا أشخاص بعد."}</div>`}`;
  }
  const groups=searchAll(searchQuery);
  if(!groups.length) return `<div class="empty">${icon("search","ic-lg")}<br>${esc(t("noResults"))}</div>`;
  return groups.map(g=>`<h3 class="search-group">${icon(g.ic,"ic-sm")} ${esc(g.label)} (${g.items.length})</h3>
    <div class="feed">${g.items.map(it=>`<article class="card search-result">
      <button class="author-link" data-nav="${it.route}" ${it.arg!=null?`data-arg="${esc(it.arg)}"`:""}>
      <span class="tag">${icon(g.ic,"ic-sm")} ${esc(g.label)}</span>
      <strong>${esc(it.title)}</strong>
      <span class="meta">${esc(String(it.snippet||"").slice(0,160))}</span></button>
      ${it.personKey?`<span class="row">${friendButtons(it.personKey)}</span>`:""}</article>`).join("")}</div>`).join("");
}
function viewSearch(){
  return `<h2 class="section">${icon("search","ic-sm")} ${esc(t("search"))}</h2>
    <div class="search-box">${icon("search")}
      <input id="searchInput" type="search" value="${esc(searchQuery)}" placeholder="${esc(t("searchPlaceholder"))}"
        aria-label="${esc(t("search"))}" autocomplete="off"></div>
    <div id="searchResults">${searchResultsHtml()}</div>`;
}

/* ---------- Activities ---------- */
function viewActivities(){
  const chips=[["all",t("all")],...CATEGORIES.map(c=>[c[0],catName(c[0])])];
  const list=db.activities.filter(a=>(a.status==="published"||isAdmin()) &&
    (activityFilter==="all"||a.category===activityFilter))
    .sort((a,b)=>new Date(a.startsAt)-new Date(b.startsAt));
  return `<h2 class="section">${esc(t("activities"))}</h2>
    <div class="chips">${chips.map(([k,label])=>
      `<button class="chip ${activityFilter===k?"active":""}" data-filter="${k}">${icon(k==="all"?"sparkles":(CAT_ICON[k]||"calendar"),"ic-sm")} ${esc(label)}</button>`).join("")}</div>
    ${list.length?`<div class="grid">${list.map(activityCard).join("")}</div>`:`<div class="empty">${icon("calendar","ic-lg")}<br>لا أنشطة في هذه الفئة بعد.</div>`}`;
}
function myReg(a){ const u=me(); return u?a.registrations.find(r=>r.userId===u.id):null; }
function viewActivityDetail(){
  const a=db.activities.find(x=>x.id==routeArg);
  if(!a) return `<div class="empty">${icon("calendar","ic-lg")}<br>النشاط غير موجود.</div>`;
  const u=me(), reg=myReg(a);
  const confirmed=a.registrations.filter(r=>r.status==="registered").length;
  const waiting=a.registrations.filter(r=>r.status==="waitlist").length;
  let action="";
  if(!u) action=`<button class="btn btn-gold" data-nav="account">سجّل دخولك للتسجيل في النشاط</button>`;
  else if(u.status!=="active") action=`<p class="tag gold">حسابك موقوف حاليًا — التسجيل في الأنشطة متاح للأعضاء النشطين.</p>`;
  else if(reg) action=`<p class="tag">${reg.status==="registered"?`${icon("check","ic-sm")} أنت مسجّل في هذا النشاط`:`${icon("clock","ic-sm")} أنت في قائمة الانتظار`}</p>
    <button class="btn btn-danger btn-sm" data-action="cancel-reg" data-id="${a.id}">إلغاء التسجيل</button>`;
  else action=`<button class="btn btn-gold" data-action="register-activity" data-id="${a.id}">${esc(t("register"))}</button>`;
  return `<article class="card"><span class="tag">${esc(catName(a.category))}</span>
    <h2>${esc(a.title)}</h2>
    <p class="meta">${icon("calendar","ic-sm")} ${fmtDate(a.startsAt)}${a.endsAt?` ← ${fmtDate(a.endsAt)}`:""}<br>
    ${icon("pin","ic-sm")} ${esc(a.location||"—")}${a.wilaya?` — ${esc(a.wilaya)}`:""}<br>${icon("ticket","ic-sm")} المسجّلون ${confirmed}${a.capacity?` / ${a.capacity}`:""} • قائمة الانتظار ${waiting}
    ${a.volunteerHours?`<br>${icon("handshake","ic-sm")} ساعات تطوع عند الحضور: ${a.volunteerHours}`:""}
    ${a.deadline?`<br>${icon("clock","ic-sm")} آخر أجل للتسجيل: ${fmtDate(a.deadline)}`:""}</p>
    <div>${nl2br(a.description)}</div>
    ${a.program?`<h3>البرنامج</h3><div>${nl2br(a.program)}</div>`:""}
    <div class="row" style="margin-top:16px">${action}</div></article>`;
}
function registerActivity(id){
  const u=me(), a=db.activities.find(x=>x.id==id);
  if(!u||!a) return;
  if(u.status!=="active") return toast("حسابك موقوف حاليًا — تواصل مع إدارة النادي.");
  if(myReg(a)) return toast("أنت مسجّل أصلًا.");
  if(a.deadline && new Date(a.deadline)<Date.now()) return toast("انتهى أجل التسجيل.");
  const confirmed=a.registrations.filter(r=>r.status==="registered").length;
  const status=(!a.capacity||confirmed<a.capacity)?"registered":"waitlist";
  a.registrations.push({userId:u.id,status,attended:false,at:new Date().toISOString()});
  save(); render();
  toast(status==="registered"?"تم تسجيلك في النشاط.":"المقاعد مكتملة — أُضفت إلى قائمة الانتظار.");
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
  const list=db.initiatives.filter(initiativeVisible)
    .sort((x,y)=>new Date(y.createdAt||0)-new Date(x.createdAt||0));
  const u=me();
  const publishBox=`<button class="btn btn-gold btn-sm" data-action="initiative-publish-open">${icon("plus","ic-sm")} ${esc(t("propose"))}</button>
    <span class="tag gold">${esc(t("publishOpen"))}</span>`;
  return `<div class="row between"><h2 class="section" style="margin:0">${esc(t("initiatives"))}</h2>
    <div class="row">${publishBox}</div></div>
    <p class="meta">أي شخص يستطيع نشر مبادرة هنا دون حساب، وتظهر فورًا للجميع مع الإعجاب والتعليقات. الانضمام لفرق العمل يبقى للأعضاء المقبولين.</p>
    ${list.length?`<div class="grid">${list.map(initiativeCard).join("")}</div>`
      :`<div class="empty">${icon("sprout","ic-lg")}<br>لا مبادرات منشورة بعد — كن أول من ينشر مبادرة.</div>`}`;
}
function viewInitiativeDetail(){
  const i=db.initiatives.find(x=>x.id==routeArg);
  if(!i||!initiativeVisible(i)) return `<div class="empty">${icon("sprout","ic-lg")}<br>المبادرة غير موجودة أو غير متاحة.</div>`;
  const u=me(), inTeam=u&&i.team.includes(u.id), mine=u&&i.createdBy===u.id;
  let action="";
  if(!u) action=`<button class="btn btn-gold" data-nav="account">سجّل دخولك للانضمام</button>`;
  else if(u.status!=="active") action=`<p class="tag gold">الانضمام لفرق العمل متاح للأعضاء النشطين.</p>`;
  else if(inTeam) action=`<p class="tag">${icon("check","ic-sm")} أنت في فريق العمل</p>
    <button class="btn btn-danger btn-sm" data-action="leave-team" data-id="${i.id}">مغادرة الفريق</button>`;
  else if(i.status==="approved"||i.status==="in_progress")
    action=`<button class="btn btn-gold" data-action="join-team" data-id="${i.id}">${esc(t("joinTeam"))}</button>`;
  const comments=[...(i.comments||[])].sort((x,y)=>new Date(x.at)-new Date(y.at));
  return `<article class="card"><span class="tag">${icon("sprout","ic-sm")} ${esc(i.category)}</span>
    <span class="tag gold">${INIT_STATUS[i.status]||esc(i.status)}</span>
    <h2>${esc(i.title)}</h2>
    ${(i.createdBy||i.guestName)?`<div class="post-head"><span class="avatar" aria-hidden="true">${esc(initials(initiativeAuthor(i)))}</span>
      <div><strong>${esc(initiativeAuthor(i))}</strong>
      <div class="meta">${i.createdAt?fmtDate(i.createdAt):""}${i.updatedAt?" • عُدّلت":""}</div></div></div>`:""}
    <p class="meta">${icon("pin","ic-sm")} ${esc(i.location||"—")} • المستفيدون ${i.beneficiaries||0}</p>
    <div>${nl2br(i.description)}</div>
    ${i.goals?`<h3>الأهداف</h3><div>${nl2br(i.goals)}</div>`:""}
    <h3>تقدم المبادرة: ${i.progress||0}%</h3>
    <div class="progress"><i style="width:${i.progress||0}%"></i></div>
    ${i.results?`<h3>النتائج</h3><div>${nl2br(i.results)}</div>`:""}
    <h3>فريق العمل (${i.team.length})</h3>
    <p>${i.team.length?i.team.map(id=>`<span class="tag">${esc(userName(id))}</span>`).join(" "):"لم ينضم أحد بعد — كن أول المنضمين."}</p>
    <div class="row post-actions">${initiativeLikeBtn(i)}
      ${itemAuthorKey(i)?friendButtons(itemAuthorKey(i),true):""}
      <span class="reaction-summary">${reactionSummary(i)}</span>
      <span class="tag">${icon("comment","ic-sm")} ${esc(t("comments"))} (${comments.length})</span>
      ${mine?`<button class="btn btn-ghost btn-sm" data-action="initiative-edit" data-id="${i.id}">${icon("edit","ic-sm")} تعديل</button>`:""}
      ${(mine||isAdmin())?`<button class="btn btn-danger btn-sm" data-action="initiative-delete" data-id="${i.id}">${icon("trash","ic-sm")} حذف</button>`:""}
      ${isAdmin()?(i.status==="hidden"
        ?`<button class="btn btn-ghost btn-sm" data-action="initiative-show" data-id="${i.id}">${icon("eye","ic-sm")} إظهار</button>`
        :`<button class="btn btn-ghost btn-sm" data-action="initiative-hide" data-id="${i.id}">${icon("eyeOff","ic-sm")} إخفاء</button>`):""}
    </div>
    <div class="row" style="margin-top:12px">${action}
      ${(inTeam||isAdmin())?`<button class="btn btn-ghost btn-sm" data-action="update-open" data-id="${i.id}">توثيق تقدم</button>`:""}
    </div>
    ${i.updates.length?`<h3>آخر التحديثات</h3>${i.updates.slice().reverse().map(up=>
      `<div class="card" style="margin-bottom:8px"><p class="meta">${fmtDate(up.at)} — ${esc(userName(up.by))}</p>${nl2br(up.text)}</div>`).join("")}`:""}
    </article>
    <h2 class="section">${icon("comment","ic-sm")} ${esc(t("comments"))} (${comments.length})</h2>
    ${comments.length?comments.map(c=>`<div class="card comment">
      <div class="post-head"><span class="avatar sm" aria-hidden="true">${esc(initials(commentAuthor(c)))}</span>
      <div><strong>${esc(commentAuthor(c))}</strong><div class="meta">${fmtDate(c.at)}</div></div>
      ${((commenterKey(c)===myKey())||isAdmin())?`<button class="btn btn-danger btn-sm" data-action="initiative-comment-delete" data-id="${i.id}" data-comment="${c.id}">${icon("trash","ic-sm")} حذف</button>`:""}
      </div><div>${nl2br(c.text)}</div></div>`).join("")
      :`<div class="empty">${icon("comment","ic-lg")}<br>لا تعليقات بعد — شارك رأيك أو دعمك.</div>`}
    <section class="card" style="margin-top:14px"><form data-form="initiative-comment" data-id="${i.id}">
      ${guestNameField()}
      <div class="field"><label>أضف تعليقًا</label><textarea name="text" rows="3" required maxlength="1000"></textarea></div>
      <button class="btn btn-gold">${icon("send","ic-sm")} نشر التعليق</button></form></section>`;
}
function initiativePublishForm(i={}){
  const cats=["تطوعية","اجتماعية","ثقافية","توعوية","تكوينية","بيئية"];
  return `<h3>${icon("sprout","ic-sm")} ${i.id?"تعديل مبادرتك":esc(t("propose"))}</h3>
  <form data-form="initiative-publish" data-id="${i.id||""}">
    ${i.id?"":guestNameField()}
    <div class="field"><label>عنوان المبادرة</label><input name="title" required minlength="3" maxlength="140" value="${esc(i.title||"")}"></div>
    <div class="field"><label>الصنف</label><select name="category">
      ${cats.map(c=>`<option ${i.category===c?"selected":""}>${c}</option>`).join("")}</select></div>
    <div class="field"><label>وصف المبادرة</label><textarea name="description" rows="4" required maxlength="4000">${esc(i.description||"")}</textarea></div>
    <div class="field"><label>الأهداف</label><textarea name="goals" rows="3" maxlength="2000">${esc(i.goals||"")}</textarea></div>
    <div class="field"><label>المكان / الحي</label><input name="location" maxlength="140" value="${esc(i.location||"")}"></div>
    <button class="btn btn-gold">${icon("send","ic-sm")} ${i.id?"حفظ التعديلات":"نشر المبادرة الآن"}</button>
    <p class="meta">تُنشر مبادرتك فورًا باسمك ويراها الجميع في قسم المبادرات والرئيسية والبحث، ويمكن لأي شخص الإعجاب بها والتعليق عليها.${me()?"":" مبادرات الزوار لا يمكن تعديلها أو حذفها إلا من الإدارة."}</p></form>`;
}
function openInitiativePublish(i){
  openModal(initiativePublishForm(i||{}));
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

/* ---------- Messenger: 1-to-1 chat open to ANY person (open-chat-v6) ---------- */
const chatMsgs = (a,b) => (db.messages||[])
  .filter(m=>(m.from===a&&m.to===b)||(m.from===b&&m.to===a))
  .sort((x,y)=>new Date(x.at)-new Date(y.at) || x.id-y.id);
const unreadFrom = (meKey,otherKey) => (db.messages||[]).filter(m=>m.from===otherKey&&m.to===meKey&&!m.read).length;
function unreadChatCount(){ const k=myChatKey();
  return (db.messages||[]).filter(m=>m.to===k&&!m.read).length
    + (db.groupMessages||[]).filter(m=>!m.read&&!m.mine).length; }
const roleBadge = x => (x.emailRegistered?`<span class="tag gold">${icon("mail","ic-sm")} ${lang==="fr"?"Inscrit par e-mail":"مسجل بالإيميل"}</span>`:"")+(x.kind==="guest"
  ? (x.role==="admin" ? `<span class="tag gold">${icon("shield","ic-sm")} ${lang==="fr"?"Admin":"مسؤول"}</span>`
    : x.role==="member" ? `<span class="tag">${icon("userCheck","ic-sm")} ${lang==="fr"?"Membre":"عضو"}</span>`
    : `<span class="tag">${icon("user","ic-sm")} ${esc(t("guest"))}</span>`)
  : x.role==="admin"
  ? `<span class="tag gold">${icon("shield","ic-sm")} ${lang==="fr"?"Admin":"مسؤول"}</span>`
  : x.status==="pending" ? `<span class="tag">${lang==="fr"?"En attente":"بانتظار القبول"}</span>`
  : `<span class="tag">${lang==="fr"?"Membre":"عضو"}</span>`);
const fmtTime = iso => new Intl.DateTimeFormat(lang==="fr"?"fr-DZ":"ar-DZ",
  {hour:"2-digit",minute:"2-digit"}).format(new Date(iso));
const fmtDay = iso => new Intl.DateTimeFormat(lang==="fr"?"fr-DZ":"ar-DZ",
  {weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date(iso));
const sameDay = (a,b) => new Date(a).toDateString()===new Date(b).toDateString();
function guestChatSetup(){
  return `<h2 class="section">${icon("chat")} ${esc(t("messages"))}</h2>
  <p class="meta" style="margin:-6px 0 14px">${icon("chat","ic-sm")} ${esc(t("chatOpen"))}</p>
  <section class="card form-card" style="max-width:520px">
    <h3>${icon("chat","ic-sm")} ${lang==="fr"?"Discuter sans compte":"الدردشة دون حساب"}</h3>
    <p class="meta">${lang==="fr"
      ?"Choisissez le nom qui s'affichera dans vos conversations. Aucun mot de passe, aucun compte — vous pourrez ensuite discuter avec toute personne, inscrite ou visiteuse."
      :"اختر الاسم الذي سيظهر في محادثاتك. دون كلمة مرور ودون حساب — وبعدها تستطيع مراسلة أي شخص، مسجلًا كان أو زائرًا."}</p>
    <form data-form="guest-chat-name">
      <div class="field"><label>${lang==="fr"?"Votre nom":"اسمك"}</label>
        <input name="guestName" required minlength="2" maxlength="60" autocomplete="name" value="${esc(savedGuestName())}"></div>
      <button class="btn btn-gold" style="width:100%">${icon("chat","ic-sm")} ${lang==="fr"?"Commencer à discuter":"ابدأ المحادثة"}</button>
    </form>
    <p class="meta" style="margin-top:10px">${lang==="fr"
      ?"Vous avez déjà un compte ?":"لديك حساب أصلًا؟"} <button class="btn btn-ghost btn-sm" data-nav="account">${esc(t("login"))}</button></p>
  </section>`;
}
function chatIdentityBar(mine){
  if(mine.kind!=="guest") return `<p class="meta" style="margin:-6px 0 14px">${icon("chat","ic-sm")} ${esc(t("chatOpen"))}</p>`;
  return `<div class="chat-identity">
    <span class="avatar">${esc(initials(mine.name))}</span>
    <span class="chat-identity-main"><strong>${esc(mine.name)}</strong>
      <span class="meta">${esc(t("chatOpen"))}</span></span>
    ${roleBadge(mine)}
    <button class="btn btn-ghost btn-sm" data-action="guest-name-edit">${icon("edit","ic-sm")} ${lang==="fr"?"Changer de nom":"تغيير الاسم"}</button>
  </div>`;
}
function contactsHtml(query){
  const mine=myIdentity(); if(!mine) return "";
  const q=normalizeAr(query||"");
  const rows=allIdentities().filter(x=>x.key!==mine.key)
    .filter(x=>!q||normalizeAr(x.name).includes(q)||normalizeAr(x.wilaya||"").includes(q))
    .map(x=>{ const ms=chatMsgs(mine.key,x.key); return {x,last:ms[ms.length-1]||null,unread:unreadFrom(mine.key,x.key)}; })
    .sort((a,b)=>{
      if(a.last&&b.last) return new Date(b.last.at)-new Date(a.last.at);
      if(a.last) return -1; if(b.last) return 1;
      return (new Date(b.x.lastSeen||0)-new Date(a.x.lastSeen||0))
        || a.x.name.localeCompare(b.x.name,"ar"); });
  if(!rows.length) return `<div class="empty">${icon("users","ic-lg")}<br>${
    allIdentities().length<=1
      ? (lang==="fr"?"Aucune autre personne pour le moment. Toute personne, inscrite ou visiteuse, apparaîtra ici pour discuter avec elle."
                    :"لا يوجد أشخاص آخرون بعد. سيظهر هنا كل شخص، مسجلًا كان أو زائرًا، لتتمكن من مراسلته.")
      : (lang==="fr"?"Aucun contact ne correspond à votre recherche.":"لا جهة اتصال مطابقة لبحثك.")}</div>`;
  return `<div class="chat-list">${rows.map(({x,last,unread})=>`
    <button class="chat-row ${unread?"unread":""}" data-nav="chat" data-arg="${esc(x.key)}">
      <span class="avatar-wrap"><span class="avatar${genderClassForKey(x.key)}">${esc(initials(x.name))}</span>${presenceDot(x)}</span>
      <span class="chat-row-main">
        <span class="chat-row-top"><strong>${esc(x.name)}</strong>${roleBadge(x)}${installedBadge(x)}${activeBadge(x)}
          ${last?`<span class="chat-time">${sameDay(last.at,new Date().toISOString())?fmtTime(last.at):fmtDay(last.at)}</span>`:""}</span>
        ${presenceLabel(x)?`<span class="presence-label ${isRecentlyActive(x)?"active":""}">${esc(presenceLabel(x))}</span>`:""}
        <span class="chat-preview">${last
          ? esc((last.from===mine.key?(lang==="fr"?"Vous : ":"أنت: "):"")+last.text)
          : (lang==="fr"?"Commencer la conversation":"ابدأ المحادثة")}</span>
      </span>
      ${unread?`<span class="chat-unread">${unread>99?"99+":unread}</span>`:""}
    </button>`).join("")}</div>`;
}

/* ---------- group-chat-v25: group conversations with adding members ---------- */
const groupById = gid => (db.groups||[]).find(g=>g.relayId===gid) || null;
const memberRecord = x => ({key:x.key, identityKey:(typeof canonicalIdentityKey==="function"?canonicalIdentityKey(x):x.key)||x.key, name:x.name});
const myMemberRecord = () => ({key:myKey(), identityKey:(typeof myIdentityKey==="function"?myIdentityKey():myKey()), name:myDisplayName()});
function isGroupMember(g){
  if(!g||g.left) return false;
  const mine=(typeof myAddressKeys==="function")?myAddressKeys():[myKey()];
  return (g.members||[]).some(m=>mine.includes(m.identityKey)||m.key===myKey());
}
const myGroups = () => (db.groups||[]).filter(isGroupMember);
const groupMsgs = gid => (db.groupMessages||[]).filter(m=>m.groupId===gid)
  .sort((a,b)=>new Date(a.at)-new Date(b.at)||a.id-b.id);
const groupUnread = gid => (db.groupMessages||[]).filter(m=>m.groupId===gid&&!m.read&&!m.mine).length;
const isGroupCreator = g => !!g && ((typeof myAddressKeys==="function"?myAddressKeys():[myKey()]).includes(g.creatorIdentity)||g.creatorKey===myKey());
function groupPublish(g,action){
  if(typeof relayPublish!=="function"||!g) return;
  relayPublish("group_event",{action,actorIdentity:(typeof myIdentityKey==="function"?myIdentityKey():myKey()),
    actorName:relayStr(myDisplayName(),60),
    group:{relayId:g.relayId,name:relayStr(g.name,80),creatorKey:g.creatorKey,
      creatorIdentity:g.creatorIdentity,creatorName:relayStr(g.creatorName,60),
      members:(g.members||[]).slice(0,100).map(m=>({key:m.key,identityKey:m.identityKey,name:relayStr(m.name,60)})),
      createdAt:g.createdAt,updatedAt:g.updatedAt}});
}
function createGroup(name,memberKeys){
  const mine=myIdentity(); if(!mine) return null;
  name=String(name||"").trim().slice(0,80); if(name.length<2) return null;
  const members=[myMemberRecord()];
  (memberKeys||[]).forEach(k=>{ const x=identityByKey(k);
    if(x&&x.key!==mine.key&&!members.some(m=>m.identityKey===memberRecord(x).identityKey)) members.push(memberRecord(x)); });
  if(members.length<2){ toast(L("اختر عضوًا واحدًا على الأقل للمجموعة.","Choisissez au moins un membre.")); return null; }
  const g={id:++db.seq.group,relayId:"grp_"+uid()+uid(),name,
    creatorKey:mine.key,creatorIdentity:myMemberRecord().identityKey,creatorName:myDisplayName(),
    members,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),left:false};
  db.groups.push(g); save(); groupPublish(g,"create");
  return g;
}
function addGroupMembers(gid,memberKeys){
  const g=groupById(gid); if(!g||!isGroupMember(g)) return false;
  let added=0;
  (memberKeys||[]).forEach(k=>{ const x=identityByKey(k); if(!x) return;
    const rec=memberRecord(x);
    if(!(g.members||[]).some(m=>m.identityKey===rec.identityKey||m.key===rec.key)){
      g.members.push(rec); added++; } });
  if(added){ g.updatedAt=new Date().toISOString(); save(); groupPublish(g,"add"); }
  return added;
}
function groupsHtml(query){
  const q=normalizeAr(query||"");
  const rows=myGroups()
    .filter(g=>!q||normalizeAr(g.name).includes(q))
    .map(g=>{ const ms=groupMsgs(g.relayId); return {g,last:ms[ms.length-1]||null,unread:groupUnread(g.relayId)}; })
    .sort((a,b)=>new Date((b.last||b.g).at||b.g.updatedAt||b.g.createdAt)-new Date((a.last||a.g).at||a.g.updatedAt||a.g.createdAt));
  if(!rows.length) return "";
  return `<h3 class="section" style="margin:14px 0 8px">${icon("users","ic-sm")} ${L("المجموعات","Groupes")} (${rows.length})</h3>
  <div class="chat-list">${rows.map(({g,last,unread})=>`
    <button class="chat-row ${unread?"unread":""}" data-nav="groupchat" data-arg="${esc(g.relayId)}">
      <span class="avatar group-avatar">${esc(initials(g.name))}</span>
      <span class="chat-row-main">
        <span class="chat-row-top"><strong>${esc(g.name)}</strong>
          <span class="tag gold">${icon("users","ic-sm")} ${(g.members||[]).length} ${L("أعضاء","membres")}</span>
          ${last?`<span class="chat-time">${sameDay(last.at,new Date().toISOString())?fmtTime(last.at):fmtDay(last.at)}</span>`:""}</span>
        <span class="chat-preview">${last?esc((last.mine?L("أنت: ","Vous : "):(last.fromName||"")+": ")+last.text):L("ابدأ الدردشة الجماعية","Commencer la discussion de groupe")}</span>
      </span>
      ${unread?`<span class="chat-unread">${unread>99?"99+":unread}</span>`:""}
    </button>`).join("")}</div>`;
}
function memberPickerHtml(excludeKeys){
  const mine=myIdentity(); const ex=new Set(excludeKeys||[]);
  const people=allIdentities().filter(x=>x.key!==mine.key&&!ex.has(x.key)
    &&!ex.has((typeof canonicalIdentityKey==="function"?canonicalIdentityKey(x):x.key)));
  if(!people.length) return `<div class="empty">${L("لا مستخدمون آخرون ظاهرون بعد — سيظهر هنا كل من يفتح التطبيق.","Aucun autre utilisateur pour le moment.")}</div>`;
  return `<div class="member-picker">
    <div class="search-box">${icon("search")}<input type="search" class="member-picker-search" autocomplete="off"
      placeholder="${L("ابحث عن عضو لإضافته…","Rechercher un membre…")}"></div>
    <div class="member-picker-list">${people.map(x=>`
      <label class="member-pick" data-name="${esc(normalizeAr(x.name))}">
        <input type="checkbox" name="members" value="${esc(x.key)}">
        <span class="avatar-wrap"><span class="avatar${genderClassForKey(x.key)}">${esc(initials(x.name))}</span>${presenceDot(x)}</span>
        <span class="member-pick-main"><strong>${esc(x.name)}</strong>${roleBadge(x)}${installedBadge(x)}${activeBadge(x)}</span>
      </label>`).join("")}</div></div>`;
}
function openGroupCreate(){
  openModal(`<h3>${icon("users","ic-sm")} ${L("إنشاء مجموعة جديدة","Créer un groupe")}</h3>
  <form data-form="group-create">
    <div class="field"><label>${L("اسم المجموعة","Nom du groupe")}</label>
      <input name="name" required minlength="2" maxlength="80" placeholder="${L("مثال: فريق مبادرة الحي","Ex. Équipe du quartier")}"></div>
    <div class="field"><label>${L("إضافة أعضاء","Ajouter des membres")}</label>${memberPickerHtml([])}</div>
    <button class="btn btn-gold" style="width:100%">${icon("users","ic-sm")} ${L("إنشاء المجموعة","Créer le groupe")}</button>
  </form>`);
}
function openGroupInfo(gid){
  const g=groupById(gid); if(!g) return;
  const creator=isGroupCreator(g);
  openModal(`<h3>${icon("users","ic-sm")} ${esc(g.name)}</h3>
  <p class="meta">${L("أنشأها","Créé par")} ${esc(g.creatorName||"")} • ${(g.members||[]).length} ${L("أعضاء","membres")}</p>
  <div class="member-picker-list">${(g.members||[]).map(m=>`
    <div class="member-pick"><span class="avatar">${esc(initials(m.name))}</span>
      <span class="member-pick-main"><strong>${esc(m.name)}</strong>
      ${m.identityKey===g.creatorIdentity?`<span class="tag gold">${L("منشئ المجموعة","Créateur")}</span>`:""}</span>
      ${creator&&m.identityKey!==g.creatorIdentity?`<button type="button" class="btn btn-danger btn-sm" data-action="group-remove-member" data-id="${esc(g.relayId)}" data-key="${esc(m.identityKey)}">${L("إزالة","Retirer")}</button>`:""}
    </div>`).join("")}</div>
  <form data-form="group-add" data-id="${esc(g.relayId)}" style="margin-top:14px">
    <div class="field"><label>${L("إضافة أعضاء جدد","Ajouter des membres")}</label>
    ${memberPickerHtml((g.members||[]).flatMap(m=>[m.key,m.identityKey]))}</div>
    <button class="btn btn-gold" style="width:100%">${icon("userPlus","ic-sm")} ${L("إضافة المحددين إلى المجموعة","Ajouter au groupe")}</button>
  </form>
  <form data-form="group-rename" data-id="${esc(g.relayId)}" style="margin-top:14px">
    <div class="field"><label>${L("تغيير اسم المجموعة","Renommer le groupe")}</label>
      <input name="name" required minlength="2" maxlength="80" value="${esc(g.name)}"></div>
    <button class="btn btn-ghost" style="width:100%">${L("حفظ الاسم","Enregistrer")}</button>
  </form>
  <button type="button" class="btn btn-danger" style="width:100%;margin-top:14px" data-action="group-leave" data-id="${esc(g.relayId)}">${L("مغادرة المجموعة","Quitter le groupe")}</button>`);
}
function viewGroupThread(){
  const mine=myIdentity(); if(!mine) return guestChatSetup();
  const g=groupById(routeArg);
  if(!g||!isGroupMember(g)) return `<div class="empty">${icon("users","ic-lg")}<br>${
    L("المجموعة غير موجودة أو لم تعد عضوًا فيها.","Groupe introuvable.")}<br><br>
    <button class="btn btn-gold" data-nav="messages">${esc(t("messages"))}</button></div>`;
  let changed=false;
  (db.groupMessages||[]).forEach(m=>{ if(m.groupId===g.relayId&&!m.read){ m.read=true; changed=true; } });
  if(changed) save();
  const ms=groupMsgs(g.relayId); let lastDay="";
  const bubbles=ms.map(m=>{
    const sep=sameDay(m.at,lastDay)?"":`<div class="chat-day"><span>${esc(fmtDay(m.at))}</span></div>`;
    lastDay=m.at;
    return sep+`<div class="bubble-row ${m.mine?"mine":"theirs"}">
      <div class="bubble">${m.mine?"":`<span class="bubble-sender">${esc(m.fromName||"")}</span>`}${nl2br(m.text)}<span class="bubble-time">${fmtTime(m.at)}${m.mine?" • "+L("أُرسلت","Envoyé"):""}</span></div></div>`;
  }).join("");
  return `<section class="chat-wrap">
    <div class="chat-head">
      <button class="icon-btn chat-back" data-nav="messages" aria-label="${esc(t("messages"))}">${icon("back")}</button>
      <span class="avatar group-avatar">${esc(initials(g.name))}</span>
      <div class="chat-head-main"><strong>${esc(g.name)}</strong>
        <span class="meta">${(g.members||[]).length} ${L("أعضاء","membres")} • ${esc((g.members||[]).map(m=>m.name).slice(0,4).join("، "))}${(g.members||[]).length>4?"…":""}</span></div>
      <button class="btn btn-gold btn-sm" data-action="group-info" data-id="${esc(g.relayId)}">${icon("userPlus","ic-sm")} ${L("الأعضاء وإضافة","Membres")}</button>
    </div>
    <div class="chat-thread" id="chatThread">
      ${ms.length?bubbles:`<div class="empty" style="border:0;background:transparent">${icon("users","ic-lg")}<br>${
        L("لا رسائل بعد — اكتب أول رسالة للمجموعة.","Aucun message — écrivez le premier.")}</div>`}
    </div>
    <form class="chat-send" data-form="group-send" data-id="${esc(g.relayId)}">
      <input name="text" required maxlength="1000" autocomplete="off"
        placeholder="${L("اكتب رسالة للمجموعة…","Message au groupe…")}" aria-label="${L("الرسالة","Message")}">
      <button class="btn btn-gold chat-send-btn" aria-label="${L("إرسال","Envoyer")}">${icon("send")}</button>
    </form>
  </section>`;
}
function sendGroupMessage(gid,text){
  const g=groupById(gid); if(!g||!isGroupMember(g)) return false;
  text=String(text||"").trim().slice(0,1000); if(!text) return false;
  const msg={id:++db.seq.groupMessage,relayId:"gm_"+uid()+uid(),groupId:g.relayId,
    from:myKey(),fromIdentity:(typeof myIdentityKey==="function"?myIdentityKey():myKey()),
    fromName:myDisplayName(),text,at:new Date().toISOString(),read:true,mine:true};
  db.groupMessages.push(msg); save(); render();
  const input=document.querySelector('.chat-send input[name="text"]'); if(input) input.focus();
  if(typeof relayPublish==="function") relayPublish("group_message",{
    groupId:g.relayId,groupName:relayStr(g.name,80),
    members:(g.members||[]).map(m=>m.identityKey),
    msgId:msg.relayId,fromIdentity:msg.fromIdentity,fromName:relayStr(msg.fromName,60),
    text:relayStr(text,1000),ts:msg.at});
  return true;
}

let contactQuery="";
function viewMessages(){
  const mine=myIdentity(); if(!mine) return guestChatSetup();
  return `<div class="row between"><h2 class="section" style="margin:0">${icon("chat")} ${lang==="fr"?"Messages":"الرسائل"}${unreadChatCount()?` (${unreadChatCount()})`:""}</h2>
    <button class="btn btn-gold btn-sm" data-action="group-create-open">${icon("users","ic-sm")} ${L("إنشاء مجموعة","Créer un groupe")}</button></div>
  ${chatIdentityBar(mine)}
  <div class="search-box">${icon("search")}
    <input id="contactSearch" type="search" autocomplete="off" value="${esc(contactQuery)}"
      placeholder="${lang==="fr"?"Rechercher une personne…":"ابحث عن أي شخص…"}" aria-label="${esc(t("search"))}">
  </div>
  <div id="groupsList">${groupsHtml(contactQuery)}</div>
  <h3 class="section" style="margin:14px 0 8px">${icon("chat","ic-sm")} ${L("المحادثات الفردية","Conversations")}</h3>
  <div id="contactsList">${contactsHtml(contactQuery)}</div>`;
}
let pendingChatKey=null;
function viewChatThread(){
  const mine=myIdentity(); if(!mine){ pendingChatKey=routeArg; return guestChatSetup(); }
  const other=identityByKey(routeArg);
  if(!other||other.key===mine.key) return `<div class="empty">${icon("chat","ic-lg")}<br>${
    lang==="fr"?"Conversation introuvable.":"المحادثة غير موجودة."}<br><br>
    <button class="btn btn-gold" data-nav="messages">${esc(t("messages"))}</button></div>`;
  let changed=false; const newlyRead=[];
  (db.messages||[]).forEach(m=>{ if(m.from===other.key&&m.to===mine.key&&!m.read){ m.read=true; changed=true; if(m.relayId) newlyRead.push(m.relayId); } });
  if(changed){ save();
    if(serverMode()) api("/api/messages/read",{method:"POST",body:{from:other.key}}).catch(()=>{});
    else if(newlyRead.length&&typeof relayPublishChatRead==="function") relayPublishChatRead(other,newlyRead); }
  const ms=chatMsgs(mine.key,other.key);
  let lastDay="";
  const bubbles=ms.map(m=>{
    const sep=sameDay(m.at,lastDay)?"":`<div class="chat-day"><span>${esc(fmtDay(m.at))}</span></div>`;
    lastDay=m.at;
    return sep+`<div class="bubble-row ${m.from===mine.key?"mine":"theirs"}">
      <div class="bubble">${nl2br(m.text)}<span class="bubble-time">${fmtTime(m.at)}${m.from===mine.key?` • ${m.readByRecipient?(lang==="fr"?"Lu":"قُرئت"):m.delivered?(lang==="fr"?"Reçu":"تم الاستلام"):m.pendingSync?(lang==="fr"?"En attente — dès que la personne ouvrira l'application":"في الانتظار حتى يفتح الطرف التطبيق"):(lang==="fr"?"Envoyé":"أُرسلت")}`:""}</span></div></div>`;
  }).join("");
  const subBase = other.kind==="guest" ? esc(t("guest"))
    : `${other.wilaya?esc(other.wilaya)+" • ":""}${other.role==="admin"?(lang==="fr"?"Admin du club":"مسؤول النادي"):(lang==="fr"?"Personne inscrite":"شخص مسجل في النادي")}`;
  const sub = presenceLabel(other) ? subBase+" • "+esc(presenceLabel(other)) : subBase;
  return `<section class="chat-wrap">
    <div class="chat-head">
      <button class="icon-btn chat-back" data-nav="messages" aria-label="${esc(t("messages"))}">${icon("back")}</button>
      <span class="avatar-wrap"><span class="avatar">${esc(initials(other.name))}</span>${presenceDot(other)}</span>
      <div class="chat-head-main"><strong>${esc(other.name)}</strong>
        <span class="meta">${sub}</span></div>
      ${roleBadge(other)}
      ${other.kind==="user"?`<button class="icon-btn" data-nav="profile" data-arg="${other.id}" aria-label="${lang==="fr"?"Profil":"الملف الشخصي"}" title="${lang==="fr"?"Profil":"الملف الشخصي"}">${icon("user")}</button>`:""}
    </div>
    <div class="chat-thread" id="chatThread">
      ${ms.length?bubbles:`<div class="empty" style="border:0;background:transparent">${icon("chat","ic-lg")}<br>${
        lang==="fr"?"Aucun message pour le moment — écrivez le premier message.":"لا رسائل بعد — اكتب أول رسالة لبدء المحادثة."}</div>`}
    </div>
    <form class="chat-send" data-form="chat-send" data-id="${esc(other.key)}">
      <input name="text" required maxlength="1000" autocomplete="off"
        placeholder="${lang==="fr"?"Écrire un message…":"اكتب رسالة…"}" aria-label="${lang==="fr"?"Message":"الرسالة"}">
      <button class="btn btn-gold chat-send-btn" aria-label="${lang==="fr"?"Envoyer":"إرسال"}">${icon("send")}</button>
    </form>
  </section>`;
}
async function sendChatMessage(otherKey,text){
  if(serverMode()){
    const mine0=myIdentity(); if(!mine0){ toast(L("اختر اسمك أولًا لبدء المحادثة.","Choisissez votre nom d'abord.")); return false; }
    text=String(text||"").trim().slice(0,1000); if(!text) return false;
    try{ await ensureGuestToken();
      await api("/api/messages",{method:"POST",body:{to:otherKey,text}});
      await syncFromServer(false); render();
      const input=document.querySelector('.chat-send input[name="text"]'); if(input) input.focus();
      return true;
    }catch(e){ toast(e.message); return false; }
  }
  const mine=myIdentity();
  if(!mine){ toast(lang==="fr"?"Choisissez d'abord votre nom pour discuter.":"اختر اسمك أولًا لبدء المحادثة."); return false; }
  let other=identityByKey(otherKey);
  if(other&&other.identityKey){
    const fresh=allIdentities().filter(x=>x.identityKey===other.identityKey)
      .sort((a,b)=>new Date(b.lastSeen||0)-new Date(a.lastSeen||0))[0];
    if(fresh) other=fresh;
  }
  if(!other||other.key===mine.key) return false;
  if(isBlockedBetween(mine.key,other.key)){
    toast(lang==="fr"?"Messagerie bloquée entre vous.":"المراسلة محظورة بينكما."); return false; }
  text=String(text||"").trim().slice(0,1000);
  if(!text) return false;
  const sent=(db.messages||[]).filter(m=>m.from===mine.key);
  const last=sent[sent.length-1];
  if(last && Date.now()-new Date(last.at).getTime()<800){
    toast(lang==="fr"?"Veuillez patienter un instant avant d'envoyer un autre message."
                     :"انتظر لحظة قبل إرسال رسالة أخرى."); return false; }
  const chatMsg={id:++db.seq.message,relayId:"cm_"+uid()+uid(),from:mine.key,to:other.key,text,
    at:new Date().toISOString(),read:false};
  db.messages.push(chatMsg);
  /* registered recipients also get a coalesced in-app notification;
     guest recipients see the unread badge when they return */
  if(other.kind==="user"){
    const existing=db.notifications.find(n=>n.userId===other.id&&n.chatFrom===mine.key&&!n.readBy.includes(other.id));
    if(existing){ existing.body=text.slice(0,140); existing.createdAt=new Date().toISOString(); }
    else notify(other.id,
      lang==="fr"?`Nouveau message de ${mine.name}`:`رسالة جديدة من ${mine.name}`,
      text.slice(0,140),{chatFrom:mine.key});
  }
  save(); render();
  const input=document.querySelector('.chat-send input[name="text"]');
  if(input) input.focus();
  /* chat-sync-v21: deliver to the other phone automatically (encrypted) */
  if(typeof relayPublishChat==="function") relayPublishChat(other,chatMsg);
  return true;
}

function notify(userId,title,body,extra){
  db.notifications.push({id:++db.seq.notification,title,body,audience:userId?"user":"all",
    userId:userId||null,audienceKey:userId?("u:"+userId):null,readBy:[],createdAt:new Date().toISOString(),...(extra||{})});
}
/* notify-friends-v18: notifications for every identity, incl. guests/anonymous */
function browserNotify(title,body){
  try{ if("Notification" in window&&Notification.permission==="granted"&&document.hidden)
    new Notification(title,{body:String(body||"").slice(0,160)}); }catch(e){}
}
function notifyKey(key,title,body,extra){
  if(!key) return null;
  if(extra&&extra.dedupeKey&&db.notifications.some(n=>n.dedupeKey===extra.dedupeKey)) return null;
  const n={id:++db.seq.notification,title,body,audience:"user",
    userId:String(key).startsWith("u:")?+String(key).slice(2):null,audienceKey:key,
    readBy:[],createdAt:new Date().toISOString(),...(extra||{})};
  db.notifications.push(n);
  if(key===myKey()){ toast(title); browserNotify(title,body); }
  return n;
}
const notifForMe = n => n.audience==="all" || n.audienceKey===myKey()
  || (me()&&n.userId===me().id);
const notifReadByMe = n => (n.readBy||[]).includes(myKey()) || (me()&&(n.readBy||[]).includes(me().id));
function unreadNotifCount(){ return (db.notifications||[]).filter(n=>notifForMe(n)&&!notifReadByMe(n)).length; }
function notifyInteraction(kind,item,type,actorName,detail,eventId){
  /* alert publisher + earlier commenters (replies), never the actor */
  const actorKey=eventId?null:myKey();
  const targets=new Set();
  const ak=itemAuthorKey(item); if(ak) targets.add(ak);
  if(type==="comment") (item.comments||[]).forEach(c=>{ const k=commenterKey(c); if(k) targets.add(k); });
  const titleTxt=item.title||"";
  targets.forEach(k=>{
    if(actorKey&&k===actorKey) return;
    const isAuthor=k===ak;
    const title=type==="comment"
      ? (isAuthor?L("تعليق جديد على منشورك","Nouveau commentaire sur votre publication")
                 :L("رد جديد في تعليقات منشور تتابعه","Nouvelle réponse dans une publication suivie"))
      : L("تفاعل جديد على منشورك","Nouvelle réaction sur votre publication");
    const body=type==="comment"
      ? L(`${actorName} علّق على «${titleTxt}»: ${String(detail||"").slice(0,120)}`,
          `${actorName} a commenté « ${titleTxt} » : ${String(detail||"").slice(0,120)}`)
      : L(`${actorName} تفاعل (${detail}) مع «${titleTxt}».`,
          `${actorName} a réagi (${detail}) à « ${titleTxt} ».`);
    notifyKey(k,title,body,{kind,itemId:item.id,openComments:type==="comment",
      dedupeKey:eventId?("ev:"+eventId+":"+k):undefined});
  });
}
function viewNotifications(){
  const list=db.notifications.filter(notifForMe)
    .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const canAsk=("Notification" in window)&&Notification.permission==="default";
  return `<div class="row between"><h2 class="section" style="margin:0">${esc(t("notifications"))}${unreadNotifCount()?` (${unreadNotifCount()})`:""}</h2>
    <span class="row">${canAsk?`<button class="btn btn-gold btn-sm" data-action="notif-permission">${icon("bell","ic-sm")} ${L("فعّل إشعارات المتصفح","Activer les notifications")}</button>`:""}
    <button class="btn btn-ghost btn-sm" data-action="mark-read">${L("تعليم الكل كمقروء","Tout marquer comme lu")}</button></span></div>
    <p class="meta" style="margin:8px 0 14px">${L("تصلك هنا تنبيهات التعليقات والتفاعلات على منشوراتك وطلبات الصداقة والرسائل — لأي مستخدم، مسجلًا كان أو زائرًا.","Commentaires, réactions, demandes d'ami et messages — pour tous les utilisateurs.")}</p>
    ${list.length?list.map(n=>`<div class="card notif ${notifReadByMe(n)?"":"unread"}" style="margin-bottom:10px">
      <strong>${esc(n.title)}</strong><p class="meta">${fmtDate(n.createdAt)}</p><div>${nl2br(n.body)}</div>
      <div class="row" style="margin-top:8px">
      ${n.kind&&n.itemId!=null?`<button class="btn btn-sm" data-action="notif-open" data-id="${n.id}">${icon("comment","ic-sm")} ${L("فتح المنشور والتعليقات","Ouvrir la publication")}</button>`:""}
      ${n.chatFrom?`<button class="btn btn-sm" data-nav="chat" data-arg="${esc(n.chatFrom)}">${icon("chat","ic-sm")} ${lang==="fr"?"Ouvrir la conversation":"فتح المحادثة"}</button>`:""}
      ${n.friendFrom?`<button class="btn btn-sm" data-action="open-friend-requests">${icon("userPlus","ic-sm")} ${esc(t("friendRequests"))}</button>`:""}
      ${n.groupId?`<button class="btn btn-sm" data-nav="groupchat" data-arg="${esc(n.groupId)}">${icon("users","ic-sm")} ${L("فتح المجموعة","Ouvrir le groupe")}</button>`:""}
      </div></div>`).join("")
      :`<div class="empty">${icon("bell","ic-lg")}<br>${L("لا إشعارات بعد — عندما يعلّق أحد أو يتفاعل على منشورك سيظهر التنبيه هنا.","Aucune notification pour le moment.")}</div>`}`;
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
    <section class="card form-card"><h2>الانضمام إلى النادي — تلقائيًا</h2>
      ${db.settings.joinOpen?`<form data-form="register">
        <div class="field"><label>الاسم الكامل</label><input name="name" required minlength="3" autocomplete="name"></div>
        <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" required autocomplete="email"></div>
        <div class="field"><label>رقم الهاتف</label><input name="phone" autocomplete="tel"></div>
        <div class="field"><label>الولاية</label><input name="wilaya"></div>
        <div class="field"><label>الجنس (اختياري — يحدّد لون التطبيق)</label>
          <select name="gender"><option value="">أفضّل عدم التحديد</option>
          <option value="male">ذكر — اللون الأخضر</option>
          <option value="female">أنثى — اللون الوردي</option></select></div>
        <div class="field"><label>كلمة المرور</label><input name="password" type="password" required minlength="6" autocomplete="new-password"></div>
        <button class="btn btn-gold" style="width:100%">إنشاء حسابي والانضمام فورًا</button>
        <p class="meta">الانضمام تلقائي: تصبح عضوًا نشطًا فور إنشاء حسابك دون انتظار قبول.</p>
        <p class="meta">${serverMode()?"يُحفظ حسابك على الخادم المركزي ويعمل من أي هاتف.":"يُحفظ حسابك في هذا المتصفح فقط — اربط الخادم المركزي من الأسفل ليعمل من كل الهواتف."}</p>
      </form>`:`<div class="empty">باب الانضمام مغلق حاليًا.</div>`}
    </section></div>${colorThemeCard()}${leadershipHtml()}${serverCard()}${updateCard()}`;
  }
  const myActs=db.activities.filter(a=>a.registrations.some(r=>r.userId===u.id));
  const myInits=db.initiatives.filter(i=>i.team.includes(u.id));
  const myCerts=db.certificates.filter(c=>c.userId===u.id);
  const myLogs=db.volunteerLogs.filter(l=>l.userId===u.id).slice().reverse();
  return `<section class="member-card pattern">
      <div class="row between"><img class="logo-img" alt="">
        <div><div class="no">${esc(u.memberNo)}</div><small>بطاقة عضوية رقمية — Digital Membership Card</small></div></div>
      <h2 style="margin:10px 0 2px;color:#fff">${esc(u.name)}</h2>
      <div>${u.role==="admin"?"مسؤول النادي":"عضو"} • ${esc(STATUS_AR[u.status]||u.status)}${u.wilaya?` • ${esc(u.wilaya)}`:""} ${leadershipBadge(u.name)}</div>
      <small>عضو منذ ${fmtDate(u.createdAt)}</small>
    </section>
    ${u.status==="suspended"?`<p class="tag gold" style="margin-top:12px">حسابك موقوف حاليًا — تواصل مع إدارة النادي.</p>`:""}
    <div class="stats" style="margin-top:16px">
      <div class="stat"><span class="stat-ic">${icon("clock")}</span><b>${userHours(u.id)}</b><span>${esc(t("volHours"))}</span></div>
      <div class="stat"><span class="stat-ic">${icon("calendar")}</span><b>${myActs.length}</b><span>أنشطة مسجّل فيها</span></div>
      <div class="stat"><span class="stat-ic">${icon("sprout")}</span><b>${myInits.length}</b><span>فرق مبادرات</span></div>
      <div class="stat"><span class="stat-ic">${icon("award")}</span><b>${myCerts.length}</b><span>${esc(t("certificates"))}</span></div>
      <div class="stat"><span class="stat-ic">${icon("users")}</span><b>${friendCountKey(myKey())}</b><span>${esc(t("friends"))}</span></div>
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn" data-nav="people">${icon("userPlus","ic-sm")} ${esc(t("people"))}${pendingIncomingCount()?` (${pendingIncomingCount()})`:""}</button>
      <button class="btn btn-ghost" data-nav="profile" data-arg="${u.id}">${icon("user","ic-sm")} ${lang==="fr"?"Mon profil public":"ملفي العام ومنشوراتي"}</button>
      <button class="btn btn-ghost" data-nav="wall">${icon("news","ic-sm")} ${esc(t("wall"))}</button>
      <button class="btn btn-ghost" data-nav="tasbih">${icon("beads","ic-sm")} ${esc(t("tasbih"))}</button>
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
      <div class="field"><label>الجنس (يحدّد لون التطبيق: أخضر للرجال، وردي للنساء)</label>
        <select name="gender"><option value="" ${!u.gender?"selected":""}>أفضّل عدم التحديد</option>
        <option value="male" ${u.gender==="male"?"selected":""}>ذكر — اللون الأخضر</option>
        <option value="female" ${u.gender==="female"?"selected":""}>أنثى — اللون الوردي</option></select></div>
      <div class="field"><label>نبذة عني</label><textarea name="bio" rows="3">${esc(u.bio||"")}</textarea></div>
      <button class="btn">حفظ التعديلات</button></form></section>
    <div class="row" style="margin-top:18px">
      ${isAdmin()?`<button class="btn btn-gold" data-nav="admin">${icon("shield","ic-sm")} لوحة الإدارة</button>`:""}
      <button class="btn btn-danger" data-action="logout">${esc(t("logout"))}</button>
    </div>${colorThemeCard()}${serverCard()}${updateCard()}`;
}
async function doRegister(fd){
  if(serverMode()){
    try{ const data=await api("/api/auth/register",{method:"POST",body:{name:fd.get("name").trim(),gender:fd.get("gender")||"",
      email:fd.get("email").trim(),phone:(fd.get("phone")||"").trim(),wilaya:(fd.get("wilaya")||"").trim(),
      password:fd.get("password")}});
      setApiToken(data.token); resetSocialFilters(); await syncFromServer(false); go("account");
      if(fd.get("gender")) setColorTheme(fd.get("gender")==="female"?"pink":"green");
      toast(data.first?"مرحبًا بك! أنت مسؤول النادي على الخادم المركزي.":"مرحبًا بك في النادي — انضممت تلقائيًا وأصبحت عضوًا نشطًا.");
    }catch(e){ toast(e.message); }
    return;
  }
  const name=fd.get("name").trim(), email=fd.get("email").trim().toLowerCase();
  if(db.users.some(u=>u.email===email)) return toast("يوجد حساب بهذا البريد أصلًا.");
  const salt=uid()+uid();
  const first=db.users.length===0;
  const user={id:++db.seq.user,name,email,phone:(fd.get("phone")||"").trim(),
    wilaya:(fd.get("wilaya")||"").trim(),bio:"",salt,
    passHash:await hashPassword(fd.get("password"),salt),
    gender:["male","female"].includes(fd.get("gender"))?fd.get("gender"):"",
    role:first?"admin":"member",status:"active",
    memberNo:"IMC-"+String(db.seq.user).padStart(4,"0"),createdAt:new Date().toISOString()};
  db.users.push(user); linkGuestIdentityToUser(user); db.sessionUserId=user.id; resetSocialFilters(); save(); if(typeof chatIdentityRefresh==="function") chatIdentityRefresh(); relayPresence(true); go("account");
  if(user.gender) setColorTheme(user.gender==="female"?"pink":"green");
  toast(first?"مرحبًا بك! أنت مسؤول هذه النسخة المحلية.":"مرحبًا بك في النادي — انضممت تلقائيًا وأصبحت عضوًا نشطًا.");
}
async function doLogin(fd){
  if(serverMode()){
    try{ const data=await api("/api/auth/login",{method:"POST",body:{login:fd.get("login").trim(),password:fd.get("password")}});
      setApiToken(data.token); resetSocialFilters(); await syncFromServer(false); go("account");
      toast(`مرحبًا ${data.user.name.split(" ")[0]}`);
    }catch(e){ toast(e.message); }
    return;
  }
  const login=fd.get("login").trim().toLowerCase();
  const u=db.users.find(x=>x.email===login||x.phone===login);
  if(!u) return toast("لا يوجد حساب بهذه البيانات في هذا المتصفح.");
  const h=await hashPassword(fd.get("password"),u.salt);
  if(h!==u.passHash) return toast("كلمة المرور غير صحيحة.");
  db.sessionUserId=u.id; resetSocialFilters(); save(); if(typeof chatIdentityRefresh==="function") chatIdentityRefresh(); relayPresence(true); go("account"); toast(`مرحبًا ${u.name.split(" ")[0]}`);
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
    <button class="btn btn-gold" data-action="print-cert" data-id="${c.id}">${icon("printer","ic-sm")} طباعة / حفظ PDF</button></div>`);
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
    ["posts","الأخبار"],["memberposts","منشورات الأعضاء"],["certificates","الشهادات"],["notify","الإشعارات"],["media","المعرض"],["settings","الإعدادات"]];
  const body={users:adminUsers,activities:adminActivities,initiatives:adminInitiatives,posts:adminPosts,memberposts:adminMemberPosts,
    certificates:adminCertificates,notify:adminNotify,media:adminMedia,settings:adminSettings}[adminTab]();
  return `<h2 class="section">${icon("shield","ic-sm")} لوحة تحكم الإدارة</h2>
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
  return `<button class="btn btn-gold btn-sm" data-action="activity-open">${icon("plus","ic-sm")} إضافة نشاط</button>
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
      <span><b>${esc(userName(r.userId))}</b> ${r.attended?'<span class="tag">حاضر</span>':""}</span>
      ${r.attended?"":`<button class="btn btn-sm" data-action="attend" data-id="${a.id}" data-user="${r.userId}">تسجيل حضور (+${a.volunteerHours||0} ساعة)</button>`}
      </div>`).join(""):`<div class="empty">لا مسجّلين بعد.</div>`}`);
}
function initiativeForm(i={}){
  return `<h3>${i.id?"تعديل مبادرة":"إضافة مبادرة"}</h3><form data-form="initiative" data-id="${i.id||""}">
    ${field("العنوان",inp("title",i.title,"required maxlength=140"))}
    ${field("الصنف",inp("category",i.category||"تطوعية"))}
    ${field("الحالة",`<select name="status">
      ${[["approved","منشورة"],["in_progress","قيد التنفيذ"],["completed","منجزة"],["hidden","مخفية"],["rejected","مرفوضة"]]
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
  return `<button class="btn btn-gold btn-sm" data-action="initiative-open">${icon("plus","ic-sm")} إضافة مبادرة</button>
    <div style="height:12px"></div><div class="table-wrap"><table>
    <tr><th>المبادرة</th><th>الحالة</th><th>الفريق</th><th>إجراءات</th></tr>
    ${db.initiatives.map(i=>`<tr><td><b>${esc(i.title)}</b>${(i.createdBy||i.guestName)?`<br><span class="meta">نشرها ${esc(initiativeAuthor(i))}</span>`:""}
        <br><span class="meta">${icon("thumbsUp","ic-sm")} ${totalReactions(i)} • ${icon("comment","ic-sm")} ${(i.comments||[]).length}</span></td>
      <td>${INIT_STATUS[i.status]||esc(i.status)} • ${i.progress||0}%</td><td>${i.team.length}</td>
      <td><div class="row">
        <button class="btn btn-ghost btn-sm" data-nav="initiative" data-arg="${i.id}">عرض</button>
        ${i.status==="hidden"
          ?`<button class="btn btn-sm" data-action="initiative-show" data-id="${i.id}">${icon("eye","ic-sm")} إظهار</button>`
          :`<button class="btn btn-ghost btn-sm" data-action="initiative-hide" data-id="${i.id}">${icon("eyeOff","ic-sm")} إخفاء</button>`}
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
  return `<button class="btn btn-gold btn-sm" data-action="post-open">${icon("plus","ic-sm")} نشر خبر / إعلان</button>
    <div style="height:12px"></div><div class="table-wrap"><table>
    <tr><th>المنشور</th><th>النوع</th><th>إجراءات</th></tr>
    ${db.posts.map(p=>`<tr><td><b>${esc(p.title)}</b><br><span class="meta">${fmtDate(p.createdAt)}${p.published?"":" • مسودة"}</span></td>
      <td>${esc(p.type)}</td><td><div class="row">
        <button class="btn btn-ghost btn-sm" data-action="post-open" data-id="${p.id}">تعديل</button>
        <button class="btn btn-danger btn-sm" data-action="post-delete" data-id="${p.id}">حذف</button>
      </div></td></tr>`).join("")}</table></div>`;
}
function adminMemberPosts(){
  if(!db.memberPosts.length) return `<div class="empty">${icon("users","ic-lg")}<br>لا منشورات أعضاء بعد.</div>`;
  return `<div class="table-wrap"><table><tr><th>المنشور</th><th>الكاتب</th><th>التفاعل</th><th>إجراءات</th></tr>
  ${[...db.memberPosts].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).map(p=>`<tr>
    <td><b>${esc(p.title)}</b><br><span class="meta">${fmtDate(p.createdAt)}</span></td>
    <td>${esc(postAuthor(p))}</td>
    <td>${icon("thumbsUp","ic-sm")} ${totalReactions(p)} • ${icon("comment","ic-sm")} ${(p.comments||[]).length}</td>
    <td><div class="row">
      <button class="btn btn-ghost btn-sm" data-nav="memberpost" data-arg="${p.id}">عرض</button>
      <button class="btn btn-danger btn-sm" data-action="member-post-delete" data-id="${p.id}">${icon("trash","ic-sm")} حذف</button>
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
      ${field("قائد النادي",inp("leaderName",s.leaderName||"قويدري وليد"))}
      ${field("نائب القائد",inp("deputyName",s.deputyName||"معمري محمد"))}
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

/* ---------- facebook-tasbih-v8: wall, friends, profiles, tasbih, more ---------- */
const fr = () => lang==="fr";
const L = (ar,frText) => fr()?frText:ar;

/* ----- Friends: EVERY app user (registered, guest, anonymous) ----- */
const reqFrom = r => r.fromKey || idKey(r.from);
const reqTo = r => r.toKey || idKey(r.to);
const friendReq = (a,b) => { a=idKey(a); b=idKey(b);
  return (db.friendRequests||[]).find(r=>
  (reqFrom(r)===a&&reqTo(r)===b)||(reqFrom(r)===b&&reqTo(r)===a)); };
const isBlockedBetween = (a,b) => { a=idKey(a); b=idKey(b);
  return (db.blocks||[]).some(x=>{
  const f=x.fromKey||idKey(x.from), t2=x.toKey||idKey(x.to);
  return (f===a&&t2===b)||(f===b&&t2===a); }); };
const iBlocked = (a,b) => { a=idKey(a); b=idKey(b);
  return (db.blocks||[]).some(x=>(x.fromKey||idKey(x.from))===a&&(x.toKey||idKey(x.to))===b); };
function friendsOfKey(key){
  key=idKey(key);
  return (db.friendRequests||[]).filter(r=>r.status==="accepted"&&(reqFrom(r)===key||reqTo(r)===key))
    .map(r=>reqFrom(r)===key?reqTo(r):reqFrom(r));
}
function friendsOf(id){ /* legacy numeric wrapper */
  return friendsOfKey("u:"+id).filter(k=>k.startsWith("u:")).map(k=>+k.slice(2))
    .filter(fid=>db.users.some(u=>u.id===fid));
}
const friendCountKey = key => friendsOfKey(key).length;
const friendCount = id => friendCountKey("u:"+id);
function pendingIncomingCount(){
  return (db.friendRequests||[]).filter(r=>reqTo(r)===myKey()&&r.status==="pending").length;
}
function relationOf(other){
  const otherKey=idKey(other), mine=myKey();
  if(mine===otherKey) return "self";
  if(iBlocked(mine,otherKey)) return "blocked-by-me";
  if(isBlockedBetween(mine,otherKey)) return "blocked-me";
  const r=friendReq(mine,otherKey);
  if(!r) return "none";
  if(r.status==="accepted") return "friends";
  if(r.status==="pending") return reqFrom(r)===mine?"outgoing":"incoming";
  return "none";
}
function friendButtons(other,compact=false){
  const otherKey=idKey(other), rel=relationOf(otherKey);
  const dk=`data-key="${esc(otherKey)}"`;
  const msg=compact?"":`<button class="btn btn-ghost btn-sm" data-nav="chat" data-arg="${esc(otherKey)}">${icon("chat","ic-sm")} ${L("مراسلة","Message")}</button>`;
  if(rel==="self") return compact?"":`<button class="btn btn-ghost btn-sm" data-nav="account">${icon("edit","ic-sm")} ${L("تعديل ملفي","Modifier")}</button>`;
  if(rel==="friends") return `<span class="tag gold">${icon("userCheck","ic-sm")} ${L("أصدقاء","Amis")}</span>${msg}
    ${compact?"":`<button class="btn btn-ghost btn-sm" data-action="friend-remove" ${dk}>${icon("userX","ic-sm")} ${L("إزالة صديق","Retirer")}</button>`}`;
  if(rel==="outgoing") return `<span class="tag">${icon("clock","ic-sm")} ${L("تم إرسال طلب الصداقة","Demande envoyée")}</span>${msg}
    ${compact?"":`<button class="btn btn-ghost btn-sm" data-action="friend-cancel" ${dk}>${L("إلغاء الطلب","Annuler")}</button>`}`;
  if(rel==="incoming") return `<button class="btn btn-gold btn-sm" data-action="friend-accept" ${dk}>${icon("check","ic-sm")} ${L("قبول طلب الصداقة","Accepter")}</button>
    <button class="btn btn-danger btn-sm" data-action="friend-decline" ${dk}>${L("رفض","Refuser")}</button>${msg}`;
  if(rel==="blocked-by-me") return `<span class="tag red">${icon("ban","ic-sm")} ${L("محظور","Bloqué")}</span>
    <button class="btn btn-ghost btn-sm" data-action="friend-unblock" ${dk}>${L("إلغاء الحظر","Débloquer")}</button>`;
  if(rel==="blocked-me") return `<span class="tag red">${icon("ban","ic-sm")} ${L("غير متاح","Indisponible")}</span>`;
  return `<button class="btn btn-gold btn-sm" data-action="friend-add" ${dk}>${icon("userPlus","ic-sm")} ${L("إرسال طلب صداقة","Envoyer une demande d'ami")}</button>${msg}
    ${compact?"":`<button class="btn btn-ghost btn-sm" data-action="friend-block" ${dk} aria-label="${L("حظر","Bloquer")}">${icon("ban","ic-sm")}</button>`}`;
}
function relayDeviceOfKey(key){
  key=idKey(key);
  return key.startsWith("g:relay_") ? key.slice(8) : null;
}
function publishFriendEvent(action,otherKey){
  if(typeof relayPublish!=="function") return;
  const other=identityByKey(otherKey);
  relayPublish("friend_event",{action,
    toDevice:(other&&other.deviceId)||relayDeviceOfKey(otherKey),
    toIdentity:other?(other.identityKey||""):"",
    fromIdentity:(typeof myIdentityKey==="function")?myIdentityKey():"",
    emailRegistered:!!me(),role:me()?me().role:"guest",
    fromName:relayStr(myDisplayName(),60)});
}
function sendFriendRequest(other){
  const otherKey=idKey(other), mine=myKey();
  if(mine===otherKey) return;
  if(isBlockedBetween(mine,otherKey)) return toast(L("لا يمكن إرسال طلب لهذا الشخص.","Demande impossible."));
  const existing=friendReq(mine,otherKey);
  if(existing&&existing.status==="pending"&&reqFrom(existing)===otherKey)
    return acceptFriendRequest(otherKey);
  if(existing) return toast(L("يوجد طلب أو صداقة أصلًا.","Demande ou amitié déjà existante."));
  if(serverMode()&&otherKey.startsWith("u:")){
    serverAction("/api/friends/request",{to:+otherKey.slice(2)})
      .then(r=>{ if(r) toast(L("أُرسل طلب الصداقة.","Demande d'ami envoyée.")); }); return; }
  db.friendRequests.push({id:++db.seq.friendRequest,from:mine,to:otherKey,
    fromKey:mine,toKey:otherKey,status:"pending",
    createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
  notifyKey(otherKey,L("طلب صداقة جديد","Nouvelle demande d'ami"),
    L(`${myDisplayName()} أرسل لك طلب صداقة.`,`${myDisplayName()} vous a envoyé une demande d'ami.`),
    {friendFrom:mine});
  publishFriendEvent("request",otherKey);
  save(); render(); toast(L("أُرسل طلب الصداقة.","Demande d'ami envoyée."));
}
function acceptFriendRequest(other){
  const otherKey=idKey(other), mine=myKey();
  if(serverMode()&&otherKey.startsWith("u:")){
    serverAction("/api/friends/accept",{from:+otherKey.slice(2)})
      .then(r=>{ if(r) toast(L("أصبحتما صديقين.","Vous êtes maintenant amis.")); }); return; }
  const r=(db.friendRequests||[]).find(x=>reqFrom(x)===otherKey&&reqTo(x)===mine&&x.status==="pending");
  if(!r) return;
  r.status="accepted"; r.updatedAt=new Date().toISOString();
  notifyKey(otherKey,L("قُبل طلب صداقتك","Demande d'ami acceptée"),
    L(`${myDisplayName()} قبل طلب صداقتك — أصبحتما صديقين.`,`${myDisplayName()} a accepté votre demande.`),
    {friendFrom:mine});
  publishFriendEvent("accept",otherKey);
  save(); render(); toast(L("أصبحتما صديقين.","Vous êtes maintenant amis."));
}
function endFriendRelation(other,act){
  const otherKey=idKey(other), mine=myKey();
  if(serverMode()&&otherKey.startsWith("u:")){ serverAction("/api/friends/"+otherKey.slice(2),undefined,"DELETE"); return; }
  const r=friendReq(mine,otherKey);
  if(r){ db.friendRequests=db.friendRequests.filter(x=>x.id!==r.id);
    publishFriendEvent(act==="friend-remove"?"remove":act==="friend-cancel"?"cancel":"decline",otherKey);
    save(); render();
    toast(act==="friend-remove"?L("أُزيل من قائمة الأصدقاء.","Retiré des amis.")
      :act==="friend-cancel"?L("أُلغي طلب الصداقة.","Demande annulée.")
      :L("رُفض طلب الصداقة.","Demande refusée.")); }
}
function linkGuestIdentityToUser(user){
  /* friendships/requests/notifications made as guest carry over on register */
  const gk="g:"+guestId(), uk="u:"+user.id;
  (db.friendRequests||[]).forEach(r=>{
    if(reqFrom(r)===gk){ r.fromKey=uk; r.from=uk; }
    if(reqTo(r)===gk){ r.toKey=uk; r.to=uk; } });
  (db.blocks||[]).forEach(r=>{
    if((r.fromKey||idKey(r.from))===gk){ r.fromKey=uk; r.from=uk; }
    if((r.toKey||idKey(r.to))===gk){ r.toKey=uk; r.to=uk; } });
  (db.notifications||[]).forEach(n=>{ if(n.audienceKey===gk){ n.audienceKey=uk; n.userId=user.id; } });
  (db.messages||[]).forEach(m=>{ if(m.from===gk) m.from=uk; if(m.to===gk) m.to=uk; });
}
function personCard(u,mode=""){
  const mutual = friendsOfKey(myKey()).filter(k=>friendsOfKey("u:"+u.id).includes(k)).length;
  return `<article class="card person-card">
    <button class="person-main" data-nav="profile" data-arg="${u.id}">
      <span class="avatar-wrap"><span class="avatar lg${genderClassFor(u.id)}" aria-hidden="true">${esc(initials(u.name))}</span>${presenceDot({lastSeen:u.lastSeen})}</span>
      <span class="person-info"><strong>${esc(u.name)}</strong>
        <span class="meta">${u.wilaya?esc(u.wilaya)+" • ":""}${friendCount(u.id)} ${esc(t("friends"))}${mutual?` • ${mutual} ${L("صديق مشترك","ami(s) en commun")}`:""}</span>
        ${u.bio?`<span class="meta person-bio">${esc(u.bio.slice(0,90))}</span>`:""}
      </span><span class="person-badges">${leadershipBadge(u.name)}${roleBadge({kind:"user",role:u.role,status:u.status})}${installedBadge(u)}${activeBadge({lastSeen:u.lastSeen})}</span>
    </button>
    ${mode==="requests"
      ? `<div class="request-actions">
          <button class="btn btn-gold request-big" data-action="friend-accept" data-key="u:${u.id}">${icon("check","ic-sm")} ${L("قبول","Accepter")}</button>
          <button class="btn btn-danger request-big" data-action="friend-decline" data-key="u:${u.id}">${icon("userX","ic-sm")} ${L("حذف الطلب","Supprimer la demande")}</button>
          <button class="btn btn-ghost request-big" data-nav="chat" data-arg="u:${u.id}">${icon("chat","ic-sm")} ${L("مراسلة","Message")}</button>
        </div>`
      : `<div class="row person-actions">${friendButtons(u.id)}</div>`}
  </article>`;
}
function guestCard(g){
  const key="g:"+g.id, mine=myChatKey()===key;
  const posts=db.memberPosts.filter(p=>p.authorKey===key).length;
  const ident={kind:"guest",role:g.relayRole||"guest",installed:!!g.installed,lastSeen:g.lastSeen,emailRegistered:!!g.emailRegistered};
  return `<article class="card person-card">
    <button class="person-main" data-nav="profile" data-arg="${esc(key)}">
      <span class="avatar-wrap"><span class="avatar lg${genderClassForKey(key)}" aria-hidden="true">${esc(initials(g.name))}</span>${presenceDot({lastSeen:g.lastSeen})}</span>
      <span class="person-info"><strong>${esc(g.name)}</strong>
        <span class="meta">${posts} ${L("منشور","publication(s)")}${g.wilaya?" • "+esc(g.wilaya):""}</span>
        ${presenceLabel({lastSeen:g.lastSeen})?`<span class="presence-label ${isRecentlyActive({lastSeen:g.lastSeen})?"active":""}">${esc(presenceLabel({lastSeen:g.lastSeen}))}</span>`:""}
      </span><span class="person-badges">${leadershipBadge(g.name)}${roleBadge(ident)}${installedBadge(ident)}${activeBadge(ident)}</span>
    </button>
    <div class="row person-actions">${mine
      ? `<span class="tag gold">${L("أنت","Vous")}</span>`
      : `${friendButtons(key)}
         <button class="btn btn-ghost btn-sm" data-nav="profile" data-arg="${esc(key)}">${icon("user","ic-sm")} ${L("الملف والمنشورات","Profil")}</button>
         ${g.anonymous?`<span class="meta">${L("مستخدم دون حساب بعد — يمكنك إرسال طلب صداقة له","Sans compte — demande d'ami possible")}</span>`:""}`}</div></article>`;
}
async function shareAppLink(){
  const url=location.href.split("#")[0];
  const text=L("انضم إلى تطبيق نادي صُنّاع الأثر — نصنع اليوم... لنترك أثرًا يدوم","Rejoignez l'application Impact Makers Club");
  try{
    if(navigator.share){ await navigator.share({title:t("club"),text,url}); return; }
    throw new Error("no-share");
  }catch(e){
    if(e&&e.name==="AbortError") return;
    try{ await navigator.clipboard.writeText(text+"\n"+url);
      toast(L("نُسخ رابط التطبيق — أرسله لمن تريد دعوته.","Lien de l'application copié."));
    }catch(e2){ toast(url); }
  }
}
function viewPeople(){
  const u=me();
  const incoming=(db.friendRequests||[]).filter(r=>reqTo(r)===myKey()&&r.status==="pending")
    .map(r=>identityByKey(reqFrom(r))).filter(Boolean);
  const myFriends=friendsOfKey(myKey()).map(k=>identityByKey(k)).filter(Boolean);
  const q=normalizeAr(peopleQuery);
  const byRecent=(a,b)=>(new Date(b.lastSeen||0)-new Date(a.lastSeen||0))
    || String(a.name).localeCompare(String(b.name),"ar");
  const discover=db.users.filter(x=>!u||x.id!==u.id)
    .filter(x=>!q||normalizeAr(x.name+" "+(x.wilaya||"")+" "+(x.bio||"")+" "+
      (x.role==="admin"?"مسؤول":x.status==="pending"?"بانتظار القبول":"عضو")+
      (x.installed?" مثبّت التطبيق":"")).includes(q))
    .sort(byRecent);
  const discoverGuests=(db.guests||[]).filter(g=>"g:"+g.id!==myChatKey())
    .filter(g=>!q||normalizeAr(g.name+" "+deviceShortNo(g.id)+" زائر عضو مستخدم النادي "+(g.wilaya||"")+
      (g.installed?" مثبّت التطبيق":"")+(g.anonymous?" دون حساب":"")+(g.emailRegistered?" مسجل بالإيميل عضو":"")).includes(q))
    .sort(byRecent);
  const totalUsers=allIdentities().length;
  const activeNow=allIdentities().filter(x=>isRecentlyActive(x)).length;
  
  const tabs=[["discover",t("discoverPeople"),"users"],
    ["requests",`${t("friendRequests")}${incoming.length?` (${incoming.length})`:""}`,"userPlus"],
    ["friends",`${t("friends")} (${myFriends.length})`,"userCheck"]];
  let body="";
  const identityCard=(x,mode="")=> x.kind==="user"
    ? personCard(db.users.find(y=>y.id===x.id),mode)
    : guestCard((db.guests||[]).find(y=>"g:"+y.id===x.key)||{id:x.key.slice(2),name:x.name});
  if(peopleTab==="requests"){
    body=incoming.length?`<div class="grid">${incoming.map(x=>identityCard(x,"requests")).join("")}</div>`
      : `<div class="empty">${icon("userPlus","ic-lg")}<br>${L("لا طلبات صداقة واردة حاليًا — عندما يرسل لك أي مستخدم طلبًا سيظهر هنا وفي الإشعارات.","Aucune demande d'ami reçue.")}</div>`;
  } else if(peopleTab==="friends"){
    body=myFriends.length?`<div class="grid">${myFriends.map(x=>identityCard(x)).join("")}</div>`
      : `<div class="empty">${icon("users","ic-lg")}<br>${L("لا أصدقاء بعد — اكتشف كل مستخدمي التطبيق وأرسل أول طلب صداقة.","Aucun ami pour le moment.")}</div>`;
  } else {
    /* chat-sync-v21: suggestions = every email-registered user discovered
       via presence + other app users, all with friend-request buttons */
    const mutualOfKey=k=>friendsOfKey(myKey()).filter(x=>friendsOfKey(k).includes(x)).length;
    const suggPool=q?[]:[
      ...discover.map(x=>({key:"u:"+x.id,user:x,guest:null,emailRegistered:true,lastSeen:x.lastSeen})),
      ...discoverGuests.map(g=>({key:"g:"+g.id,user:null,guest:g,
        emailRegistered:!!g.emailRegistered||["member","admin"].includes(g.relayRole),lastSeen:g.lastSeen}))]
      .filter(x=>relationOf(x.key)==="none"&&!isBlockedBetween(myKey(),x.key));
    const suggestions=suggPool
      .sort((a,b)=>(b.emailRegistered-a.emailRegistered)||mutualOfKey(b.key)-mutualOfKey(a.key)
        ||(new Date(b.lastSeen||0)-new Date(a.lastSeen||0))
        ||String(a.user?a.user.name:a.guest.name).localeCompare(String(b.user?b.user.name:b.guest.name),"ar"))
      .slice(0,8);
    const suggestionKeys=new Set(suggestions.map(x=>x.key));
    const rest=q?discover:discover.filter(x=>!suggestionKeys.has("u:"+x.id));
    const restGuests=q?discoverGuests:discoverGuests.filter(g=>!suggestionKeys.has("g:"+g.id));
    body=`<p class="tag gold" style="margin-bottom:12px">${icon("userPlus","ic-sm")} ${L("يمكنك إرسال طلب صداقة لكل مستخدم في التطبيق — مسجلًا أو زائرًا أو دون حساب — وتصلك الطلبات في الإشعارات.","Vous pouvez envoyer une demande d'ami à tout utilisateur.")}</p>
      <div class="search-box">${icon("search")}
        <input id="peopleSearch" type="search" autocomplete="off" value="${esc(peopleQuery)}"
          placeholder="${L("ابحث عن أي مستخدم بالاسم أو الرقم أو الولاية…","Rechercher tout utilisateur…")}" aria-label="${esc(t("search"))}"></div>
      ${suggestions.length?`<h3 class="search-group">${icon("sparkles","ic-sm")} ${esc(t("suggestions"))}</h3>
        <div class="grid">${suggestions.map(x=>x.user?personCard(x.user):guestCard(x.guest)).join("")}</div>`:""}
      ${(rest.length+restGuests.length)?`<h3 class="search-group">${icon("users","ic-sm")} ${L("كل مستخدمي التطبيق","Tous les utilisateurs de l'application")} (${discover.length+discoverGuests.length})</h3>
        <div class="grid">${rest.map(x=>personCard(x)).join("")}${restGuests.map(g=>guestCard(g)).join("")}</div>`
        :`<div class="empty">${icon("users","ic-lg")}<br>${allIdentities().length<=1
          ?L("لا أشخاص آخرون بعد في هذه النسخة — شارك رابط التطبيق لدعوة الأعضاء.","Aucune autre personne pour le moment — partagez le lien de l'application.")
          :L("لا شخص مطابق لبحثك.","Aucune personne correspondante.")}</div>`}`;
  }
  return `<div class="row between" style="align-items:center;gap:10px;flex-wrap:wrap">
      <h2 class="section" style="margin:0">${icon("users")} ${esc(t("people"))}</h2>
      <button class="btn btn-gold btn-sm" data-action="share-app">${icon("share","ic-sm")} ${L("مشاركة رابط التطبيق","Partager le lien de l'application")}</button>
    </div>
    <p class="meta" style="margin:6px 0 12px">${L("يظهر هنا كل من يستخدم التطبيق أو ثبّته: القيادة والأعضاء والزوار وحتى من لم ينشئ حسابًا بعد — مرتّبين بالأحدث نشاطًا، ويمكنك مراسلة أي شخص.","Toutes les personnes qui utilisent ou ont installé l'application apparaissent ici.")}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <span class="tag gold">${icon("users","ic-sm")} ${L("كل مستخدمي التطبيق","Tous les utilisateurs")}: ${totalUsers}</span>
      <span class="tag active-tag">${icon("check","ic-sm")} ${L("نشطون الآن","Actifs maintenant")}: ${activeNow}</span>
      <span class="tag">${icon("download","ic-sm")} ${L("أنت تظهر للجميع تلقائيًا","Vous apparaissez automatiquement pour tous")}</span>
    </div>
    ${leadershipHtml()}
    <div class="tabs" role="tablist">${tabs.map(([k,label,ic])=>
      `<button class="chip ${peopleTab===k?"active":""}" data-people-tab="${k}">${icon(ic,"ic-sm")} ${esc(label)}</button>`).join("")}</div>
    ${body}`;
}
function viewProfile(){
  if(typeof routeArg==="string"&&routeArg.startsWith("g:")){
    const key=routeArg, g=(db.guests||[]).find(x=>"g:"+x.id===key);
    const name=g?g.name:t("guest"), mine=myChatKey()===key;
    const posts=db.memberPosts.filter(p=>p.authorKey===key)
      .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)||b.id-a.id);
    const inits=db.initiatives.filter(i=>initiativeVisible(i)&&i.authorKey===key)
      .sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
    return `<section class="profile-head pattern">
        <span class="avatar xl" aria-hidden="true">${esc(initials(name))}</span>
        <h2>${esc(name)}</h2>
        <div class="row" style="justify-content:center">${roleBadge({kind:"guest"})}</div>
        <div class="row" style="justify-content:center;margin-top:10px">${mine
          ? `<span class="tag gold">${L("هذا ملفك كزائر","Votre profil visiteur")}</span>`
          : friendButtons(key)}
        </div></section>
      <h2 class="section">${icon("news","ic-sm")} ${L("منشورات","Publications")} ${esc(name.split(" ")[0])} (${posts.length})</h2>
      ${posts.length?`<div class="feed">${posts.map(p=>memberPostCard(p)).join("")}</div>`
        :`<div class="empty">${icon("news","ic-lg")}<br>${L("لا منشورات بعد.","Aucune publication.")}</div>`}
      <h2 class="section">${icon("sprout","ic-sm")} ${esc(t("initiatives"))} (${inits.length})</h2>
      ${inits.length?`<div class="grid">${inits.map(initiativeCard).join("")}</div>`
        :`<div class="empty">${icon("sprout","ic-lg")}<br>${L("لا مبادرات منشورة بعد.","Aucune initiative publiée.")}</div>`}`;
  }
  const u=db.users.find(x=>x.id==routeArg);
  if(!u) return `<div class="empty">${icon("user","ic-lg")}<br>${L("الملف الشخصي غير موجود.","Profil introuvable.")}</div>`;
  const posts=db.memberPosts.filter(p=>p.authorId===u.id)
    .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  const inits=db.initiatives.filter(i=>initiativeVisible(i)&&i.createdBy===u.id)
    .sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
  return `<section class="profile-head pattern">
      <span class="avatar xl${genderClassFor(u.id)}" aria-hidden="true">${esc(initials(u.name))}</span>
      <h2>${esc(u.name)}</h2>
      <div class="row" style="justify-content:center">${leadershipBadge(u.name)}${roleBadge({kind:"user",role:u.role,status:u.status})}
        ${u.wilaya?`<span class="tag">${icon("pin","ic-sm")} ${esc(u.wilaya)}</span>`:""}
        <span class="tag gold">${icon("users","ic-sm")} ${friendCount(u.id)} ${esc(t("friends"))}</span></div>
      ${u.bio?`<p class="profile-bio">${esc(u.bio)}</p>`:""}
      <p class="meta" style="color:rgba(255,255,255,.85)">${L("عضو منذ","Membre depuis")} ${fmtDate(u.createdAt)} • ${esc(u.memberNo||"")}</p>
      <div class="row" style="justify-content:center">${friendButtons(u.id)}</div>
    </section>
    <h2 class="section">${icon("news","ic-sm")} ${L("منشورات","Publications")} ${esc(u.name.split(" ")[0])} (${posts.length})</h2>
    ${posts.length?`<div class="feed">${posts.map(p=>memberPostCard(p)).join("")}</div>`
      :`<div class="empty">${icon("news","ic-lg")}<br>${L("لا منشورات بعد.","Aucune publication.")}</div>`}
    <h2 class="section">${icon("sprout","ic-sm")} ${esc(t("initiatives"))} (${inits.length})</h2>
    ${inits.length?`<div class="grid">${inits.map(initiativeCard).join("")}</div>`
      :`<div class="empty">${icon("sprout","ic-lg")}<br>${L("لا مبادرات منشورة بعد.","Aucune initiative publiée.")}</div>`}`;
}

/* ----- Facebook-style wall ----- */
function wallComposer(){
  const u=me();
  const myName=u?u.name:(savedGuestName()||t("guest"));
  return `<section class="card composer">
    <form data-form="member-post" data-from="wall">
      <div class="composer-top">
        <span class="avatar" aria-hidden="true">${esc(initials(myName))}</span>
        <textarea name="body" rows="2" required maxlength="4000" placeholder="${esc(t("whatsOnMind"))}" aria-label="${esc(t("whatsOnMind"))}"></textarea>
      </div>
      ${guestNameField()}
      <details class="composer-more"><summary>${icon("image","ic-sm")} ${L("إضافة عنوان أو صورة (اختياري)","Ajouter un titre ou une image (optionnel)")}</summary>
        <div class="field"><label>${L("عنوان المنشور (اختياري)","Titre (optionnel)")}</label>
          <input name="title" maxlength="140"></div>
        <div class="field"><label>${L("صورة من جهازك","Image depuis votre appareil")}</label>
          <input name="imageFile" type="file" accept="image/*"></div>
        <div class="field"><label>${L("أو رابط صورة","Ou lien d'image")}</label>
          <input name="imageUrl" dir="ltr" placeholder="https://…"></div>
      </details>
      <div class="row between composer-foot">
        <span class="tag gold">${icon("users","ic-sm")} ${esc(t("publishOpen"))}</span>
        <button class="btn btn-gold">${icon("send","ic-sm")} ${esc(t("publishPost"))}</button>
      </div>
    </form></section>`;
}
function wallPosts(){
  let list=[...db.memberPosts].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)||b.id-a.id);
  const u=me();
  if(wallFilter==="friends"){
    const f=new Set([...friendsOfKey(myKey()),myKey()]);
    list=list.filter(p=>{ const k=itemAuthorKey(p); return k&&f.has(k); });
  } else if(wallFilter==="mine"){
    list=list.filter(p=>u?p.authorId===u.id:(p.authorKey&&p.authorKey==="g:"+guestId()));
  }
  return list;
}
function viewWall(){
  const u=me();
  const list=wallPosts();
  const filters=[["all",L("الكل","Tout")],["friends",L("الأصدقاء فقط","Amis seulement")],["mine",L("منشوراتي","Mes publications")]];
  return `<h2 class="section">${icon("news")} ${esc(t("wall"))}</h2>
    ${socialShortcuts()}
    ${storiesHtml()}
    ${wallComposer()}
    <div class="chips" role="tablist">${filters.map(([k,label])=>
      `<button class="chip ${wallFilter===k?"active":""}" data-wall-filter="${k}">${esc(label)}</button>`).join("")}</div>
    ${list.length?`<div class="feed">${list.map(p=>memberPostCard(p)).join("")}</div>`
      :`<div class="empty">${icon("news","ic-lg")}<br>${wallFilter==="mine"
          ?L("لم تنشر شيئًا بعد — اكتب أول منشور لك في الأعلى.","Vous n'avez encore rien publié.")
          :wallFilter==="friends"?L("لا منشورات من أصدقائك بعد.","Aucune publication de vos amis.")
          :L("لا منشورات بعد — كن أول من ينشر.","Aucune publication pour le moment.")}</div>`}`;
}
async function sharePost(p){
  const text=`${p.title?p.title+"\n":""}${p.body}\n— ${postAuthor(p)} • ${t("club")}`;
  const url=location.href.split("#")[0];
  try{
    if(navigator.share){ await navigator.share({title:p.title||t("club"),text,url}); return; }
    throw new Error("no-share");
  }catch(e){
    if(e&&e.name==="AbortError") return;
    try{ await navigator.clipboard.writeText(text+"\n"+url);
      toast(L("نُسخ المنشور ورابطه — الصقه أين تشاء.","Publication et lien copiés."));
    }catch(e2){ toast(L("تعذّرت المشاركة في هذا المتصفح.","Partage impossible dans ce navigateur.")); }
  }
}

/* ----- More ----- */
function viewMore(){
  return `<h2 class="section nq-section">${icon("grid")} ${L("خدمات النادي","Services du club")}</h2>
    ${servicesGrid()}
    <section class="card nq-about" style="margin-top:16px"><h3>${esc(t("club"))}</h3>
      <p>${esc(db.settings.about)}</p>
      <p class="meta">نصنع اليوم... لنترك أثرًا يدوم</p>
      <p class="meta">${L("تم تطويره من قبل kouidri walid","Développé par kouidri walid")}</p></section>`;
}

/* ----- Tasbih (automatic dhikr counter) ----- */
const DHIKR_LIST=["سبحان الله","الحمد لله","الله أكبر","لا إله إلا الله","أستغفر الله","اللهم صلِّ على محمد"];
const tasbihKey = () => myChatKey();
const dayKey = (d=new Date()) => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function tasbihState(){
  const k=tasbihKey();
  if(!db.tasbih[k]||typeof db.tasbih[k]!=="object")
    db.tasbih[k]={dhikr:DHIKR_LIST[0],custom:"",count:0,target:33,rounds:0,total:0,
      history:{},intervalMs:1000,sound:false,vibrate:true};
  const st=db.tasbih[k];
  if(!st.history||typeof st.history!=="object") st.history={};
  return st;
}
const tasbihTodayCount = () => { const st=(db.tasbih||{})[tasbihKey()];
  return st&&st.history?(st.history[dayKey()]||0):0; };
function tasbihStreak(st){
  let streak=0; const d=new Date();
  if(!(st.history[dayKey(d)]>0)) d.setDate(d.getDate()-1);
  while(st.history[dayKey(d)]>0){ streak++; d.setDate(d.getDate()-1); }
  return streak;
}
let tasbihTimer=null, tasbihAudio=null;
function tasbihBeep(long=false){
  const st=tasbihState(); if(!st.sound) return;
  try{
    tasbihAudio=tasbihAudio||new (window.AudioContext||window.webkitAudioContext)();
    const o=tasbihAudio.createOscillator(), g=tasbihAudio.createGain();
    o.frequency.value=long?880:660; o.type="sine";
    g.gain.setValueAtTime(.12,tasbihAudio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,tasbihAudio.currentTime+(long?.45:.15));
    o.connect(g); g.connect(tasbihAudio.destination);
    o.start(); o.stop(tasbihAudio.currentTime+(long?.45:.15));
  }catch(e){}
}
function tasbihIncrement(){
  const st=tasbihState();
  st.count++; st.total=(st.total||0)+1;
  st.history[dayKey()]=(st.history[dayKey()]||0)+1;
  let milestone=false;
  if(st.target>0&&st.count>=st.target){
    st.rounds=(st.rounds||0)+1; st.count=0; milestone=true;
  }
  save();
  if(milestone){
    if(st.vibrate&&navigator.vibrate) navigator.vibrate([120,60,180]);
    tasbihBeep(true);
    toast(L(`أتممت ${st.target} — تقبّل الله. جولة جديدة بدأت.`,`Objectif ${st.target} atteint.`));
  } else {
    if(st.vibrate&&navigator.vibrate) navigator.vibrate(12);
    tasbihBeep(false);
  }
  updateTasbihDom();
  return st;
}
function updateTasbihDom(){
  const el=document.getElementById("tasbihCount"); if(!el) return;
  const st=tasbihState();
  el.textContent=st.count;
  const set=(id,v)=>{ const n=document.getElementById(id); if(n) n.textContent=v; };
  set("tasbihRounds",st.rounds||0);
  set("tasbihToday",st.history[dayKey()]||0);
  set("tasbihTotal",st.total||0);
  set("tasbihStreak",tasbihStreak(st));
  const ring=document.getElementById("tasbihRing");
  if(ring){ const c=2*Math.PI*84, pct=st.target>0?Math.min(1,st.count/st.target):0;
    ring.style.strokeDasharray=String(c);
    ring.style.strokeDashoffset=String(c*(1-pct)); }
  const autoBtn=document.getElementById("tasbihAutoBtn");
  if(autoBtn) autoBtn.innerHTML=tasbihTimer
    ? `${icon("pause","ic-sm")} ${L("إيقاف مؤقت","Pause")}`
    : `${icon("play","ic-sm")} ${L("بدء التسبيح التلقائي","Démarrer auto")}`;
}
function startTasbihAuto(){
  stopTasbihAuto();
  const st=tasbihState();
  tasbihTimer=setInterval(()=>{ if(route!=="tasbih"){ stopTasbihAuto(); return; } tasbihIncrement(); },
    Math.max(300,Math.min(5000,st.intervalMs||1000)));
  updateTasbihDom();
}
function stopTasbihAuto(){
  if(tasbihTimer){ clearInterval(tasbihTimer); tasbihTimer=null; }
  const b=document.getElementById("tasbihAutoBtn");
  if(b) b.innerHTML=`${icon("play","ic-sm")} ${L("بدء التسبيح التلقائي","Démarrer auto")}`;
}
function viewTasbih(){
  const st=tasbihState();
  const pct=st.target>0?Math.min(1,st.count/st.target):0;
  const circ=2*Math.PI*84;
  const days=[...Array(7)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-(6-i));
    return {label:new Intl.DateTimeFormat(fr()?"fr-DZ":"ar-DZ",{weekday:"short"}).format(d),
      count:st.history[dayKey(d)]||0}; });
  const maxDay=Math.max(1,...days.map(d=>d.count));
  return `<h2 class="section">${icon("beads")} ${esc(t("tasbih"))}</h2>
  ${adhanCard(true)}
  ${weatherCard(true)}
  ${salatCard(false)}
  <section class="card tasbih-card">
    <div class="chips" style="justify-content:center">
      ${DHIKR_LIST.map(d=>`<button class="chip ${st.dhikr===d?"active":""}" data-action="tasbih-dhikr" data-v="${esc(d)}">${esc(d)}</button>`).join("")}
      ${st.custom?`<button class="chip ${st.dhikr===st.custom?"active":""}" data-action="tasbih-dhikr" data-v="${esc(st.custom)}">${esc(st.custom)}</button>`:""}
    </div>
    <form data-form="tasbih-custom" class="tasbih-custom">
      <input name="custom" maxlength="80" placeholder="${L("أو اكتب ذكرًا خاصًا بك…","Ou écrivez votre propre dhikr…")}" value="${esc(st.custom||"")}">
      <button class="btn btn-ghost btn-sm">${L("استعماله","Utiliser")}</button>
    </form>
    <button class="tasbih-ring-btn" data-action="tasbih-tap" aria-label="${L("اضغط للتسبيح","Appuyez pour compter")}">
      <svg class="tasbih-ring" viewBox="0 0 200 200" aria-hidden="true">
        <circle class="tasbih-track" cx="100" cy="100" r="84"/>
        <circle id="tasbihRing" class="tasbih-progress" cx="100" cy="100" r="84"
          style="stroke-dasharray:${circ};stroke-dashoffset:${circ*(1-pct)}"/>
      </svg>
      <span class="tasbih-center">
        <span class="tasbih-dhikr">${esc(st.dhikr)}</span>
        <span class="tasbih-count" id="tasbihCount">${st.count}</span>
        <span class="meta">${L("الهدف","Objectif")} ${st.target} • ${L("اضغط للعدّ","appuyez pour compter")}</span>
      </span>
    </button>
    <div class="row" style="justify-content:center">
      <button class="btn btn-gold" id="tasbihAutoBtn" data-action="tasbih-auto">${icon(tasbihTimer?"pause":"play","ic-sm")} ${tasbihTimer?L("إيقاف مؤقت","Pause"):L("بدء التسبيح التلقائي","Démarrer auto")}</button>
      <button class="btn btn-ghost" data-action="tasbih-reset">${icon("reset","ic-sm")} ${L("تصفير العداد","Réinitialiser")}</button>
    </div>
    <div class="tasbih-settings">
      <div><label>${L("الهدف","Objectif")}</label>
        <div class="chips">${[33,100,500,1000].map(n=>
          `<button class="chip ${st.target===n?"active":""}" data-action="tasbih-target" data-v="${n}">${n}</button>`).join("")}</div>
        <form data-form="tasbih-target-custom" class="tasbih-custom">
          <input name="target" type="number" min="1" max="100000" placeholder="${L("هدف خاص","Objectif libre")}">
          <button class="btn btn-ghost btn-sm">${L("تعيين","Définir")}</button></form></div>
      <div><label for="tasbihInterval">${L("سرعة التسبيح التلقائي","Vitesse auto")}:
        <strong id="tasbihIntervalLabel">${(st.intervalMs/1000).toFixed(1)} ${L("ثانية","s")}</strong></label>
        <input id="tasbihInterval" type="range" min="500" max="3000" step="250" value="${st.intervalMs}">
        <div class="row">
          <button class="chip ${st.sound?"active":""}" data-action="tasbih-sound" aria-pressed="${!!st.sound}">${icon(st.sound?"volume":"volumeX","ic-sm")} ${L("الصوت","Son")}</button>
          <button class="chip ${st.vibrate?"active":""}" data-action="tasbih-vibrate" aria-pressed="${!!st.vibrate}">${icon("bell","ic-sm")} ${L("الاهتزاز","Vibration")}</button>
        </div></div>
    </div>
    <div class="stats tasbih-stats">
      <div class="stat"><b id="tasbihRounds">${st.rounds||0}</b><span>${L("جولات مكتملة","Tours terminés")}</span></div>
      <div class="stat"><b id="tasbihToday">${st.history[dayKey()]||0}</b><span>${L("اليوم","Aujourd'hui")}</span></div>
      <div class="stat"><b id="tasbihTotal">${st.total||0}</b><span>${L("المجموع الكلي","Total")}</span></div>
      <div class="stat"><b id="tasbihStreak">${tasbihStreak(st)}</b><span>${L("أيام متتالية","Jours de suite")}</span></div>
    </div>
    <h3>${L("آخر 7 أيام","7 derniers jours")}</h3>
    <div class="tasbih-week">${days.map(d=>`
      <div class="tasbih-day"><span class="tasbih-bar" style="height:${Math.max(4,Math.round(d.count/maxDay*72))}px"></span>
      <strong>${d.count}</strong><span class="meta">${esc(d.label)}</span></div>`).join("")}</div>
    <p class="meta" style="text-align:center">${L("يُحفظ عدّك في هذا المتصفح ويعمل دون اتصال. التسبيح التلقائي يعدّ وحده بالسرعة التي تختارها، مع اهتزاز عند إتمام الهدف.","Votre compteur est sauvegardé dans ce navigateur et fonctionne hors ligne.")}</p>
  </section>`;
}


/* ---------- salat-reminder-v11: تذكير الصلاة على النبي ﷺ ---------- */
const SALAT_TEXT = "اللهم صلِّ وسلِّم على نبينا محمد ﷺ";
function salatState(){
  const k=myChatKey();
  if(!db.salat[k]||typeof db.salat[k]!=="object")
    db.salat[k]={enabled:true,intervalMin:60,sound:true,vibrate:true,
      nextAt:Date.now()+60*60000,pausedDate:"",history:{},total:0};
  const st=db.salat[k];
  if(!st.history||typeof st.history!=="object") st.history={};
  if(!st.intervalMin||st.intervalMin<1) st.intervalMin=60;
  if(!st.nextAt) st.nextAt=Date.now()+st.intervalMin*60000;
  return st;
}
const salatToday = () => { const st=(db.salat||{})[myChatKey()];
  return st&&st.history?(st.history[dayKey()]||0):0; };
function salatCountdownText(){
  const st=salatState();
  if(!st.enabled) return L("التذكير متوقف","Rappel désactivé");
  if(st.pausedDate===dayKey()) return L("متوقف اليوم — يعود غدًا بإذن الله","En pause aujourd'hui");
  const ms=Math.max(0,st.nextAt-Date.now());
  const m=Math.floor(ms/60000), sec=Math.floor(ms%60000/1000);
  const h=Math.floor(m/60);
  const when=h>0?`${h} ${L("ساعة","h")} ${m%60} ${L("دقيقة","min")}`
    :m>0?`${m} ${L("دقيقة","min")} ${sec} ${L("ثانية","s")}`:`${sec} ${L("ثانية","s")}`;
  return L("التذكير القادم بعد ","Prochain rappel dans ")+when;
}
function salatCard(compact){
  const st=salatState();
  const iv=[15,30,60,120];
  const ivLabel=n=>n<60?`${n} ${L("دقيقة","min")}`:n===60?L("كل ساعة","Chaque heure"):`${n/60} ${L("ساعتين","2 h")}`;
  return `<section class="card salat-card" aria-label="${L("تذكير الصلاة على النبي","Rappel de salat")}">
    <div class="row between"><h3>${icon("bell","ic-sm")} ${L("تذكير الصلاة على النبي ﷺ","Rappel : prière sur le Prophète ﷺ")}</h3>
      <button class="chip ${st.enabled?"active":""}" data-action="salat-toggle" aria-pressed="${!!st.enabled}">
        ${st.enabled?L("مفعّل","Activé"):L("متوقف","Désactivé")}</button></div>
    <p class="salat-text">${SALAT_TEXT}</p>
    <p class="meta" data-salat-countdown>${esc(salatCountdownText())}</p>
    <div class="stats salat-stats">
      <div class="stat"><b data-salat-today>${salatToday()}</b><span>${L("صلوات اليوم","Aujourd'hui")}</span></div>
      <div class="stat"><b data-salat-total>${st.total||0}</b><span>${L("المجموع الكلي","Total")}</span></div>
    </div>
    ${compact?`<div class="row" style="justify-content:center;margin-top:10px">
        <button class="btn btn-gold" data-action="salat-now">${icon("heart","ic-sm")} ${L("صلّيت الآن","Je l'ai fait")}</button>
        <button class="btn btn-ghost" data-nav="tasbih">${icon("bell","ic-sm")} ${L("إعدادات التذكير","Réglages du rappel")}</button>
      </div>`
    :`<div class="salat-settings">
      <label>${L("تكرار التذكير","Fréquence du rappel")}</label>
      <div class="chips">${iv.map(n=>`<button class="chip ${st.intervalMin===n?"active":""}"
        data-action="salat-interval" data-v="${n}">${ivLabel(n)}</button>`).join("")}</div>
      <form data-form="salat-custom" class="tasbih-custom">
        <input name="minutes" type="number" min="1" max="1440" placeholder="${L("أو كل كم دقيقة؟ (مخصص)","Ou toutes les combien de minutes ?")}">
        <button class="btn btn-ghost btn-sm">${L("تعيين","Définir")}</button></form>
      <div class="row">
        <button class="chip ${st.sound?"active":""}" data-action="salat-sound" aria-pressed="${!!st.sound}">${icon(st.sound?"volume":"volumeX","ic-sm")} ${L("صوت المنبه","Son")}</button>
        <button class="chip ${st.vibrate?"active":""}" data-action="salat-vibrate" aria-pressed="${!!st.vibrate}">${icon("bell","ic-sm")} ${L("الاهتزاز","Vibration")}</button>
        <button class="chip" data-action="salat-notify">${icon("bell","ic-sm")} ${L("إشعارات المتصفح","Notifications du navigateur")}</button>
        <button class="btn btn-gold btn-sm" data-action="salat-now">${icon("heart","ic-sm")} ${L("صلّيت الآن","Je l'ai fait")}</button>
      </div>
      <p class="meta">${L("يعمل المنبه أثناء فتح التطبيق (أو تثبيته على الشاشة الرئيسية وبقائه مفتوحًا في الخلفية القريبة)؛ دون خادم مركزي لا يمكن إرسال تنبيهات والتطبيق مغلق تمامًا. مفعّل افتراضيًا كل ساعة، ويمكنك إيقافه في أي وقت من الزر في الأعلى.",
        "Le rappel fonctionne pendant que l'application est ouverte ; sans serveur, aucune alerte n'est possible application fermée. Activé par défaut chaque heure, désactivable à tout moment.")}</p>
    </div>`}
  </section>`;
}
let salatShowing=false, salatAudio=null;
function salatChime(){
  const st=salatState(); if(!st.sound) return;
  try{
    salatAudio=salatAudio||new (window.AudioContext||window.webkitAudioContext)();
    if(salatAudio.state==="suspended") salatAudio.resume();
    [784,988].forEach((f,i)=>{
      const o=salatAudio.createOscillator(), g=salatAudio.createGain();
      const t0=salatAudio.currentTime+i*.35;
      o.frequency.value=f; o.type="sine";
      g.gain.setValueAtTime(.0001,t0);
      g.gain.exponentialRampToValueAtTime(.14,t0+.04);
      g.gain.exponentialRampToValueAtTime(.001,t0+.6);
      o.connect(g); g.connect(salatAudio.destination);
      o.start(t0); o.stop(t0+.65);
    });
  }catch(e){}
}
function salatFire(){
  const st=salatState();
  salatShowing=true;
  const b=document.getElementById("salatBanner");
  if(b){
    b.innerHTML=`<div class="salat-banner-card">
      <div class="salat-banner-ic">${icon("bell","ic-lg")}</div>
      <h3>${L("تذكير الصلاة على النبي ﷺ","Rappel : prière sur le Prophète ﷺ")}</h3>
      <p class="salat-text big">${SALAT_TEXT}</p>
      <div class="row" style="justify-content:center">
        <button class="btn btn-gold" data-action="salat-done">${icon("check","ic-sm")} ${L("صلّيت","Je l'ai fait")}</button>
        <button class="btn btn-ghost" data-action="salat-snooze">${icon("clock","ic-sm")} ${L("تأجيل 5 دقائق","Reporter 5 min")}</button>
        <button class="btn btn-ghost" data-action="salat-stop-today">${L("إيقاف اليوم","Pause aujourd'hui")}</button>
      </div></div>`;
    b.classList.remove("hidden");
  }
  if(st.vibrate&&navigator.vibrate) navigator.vibrate([220,110,220,110,320]);
  salatChime();
  try{
    if(document.hidden&&"Notification" in window&&Notification.permission==="granted")
      new Notification(L("تذكير الصلاة على النبي ﷺ","Rappel de salat"),{body:SALAT_TEXT,icon:"icon.svg"});
  }catch(e){}
}
function salatHide(){
  salatShowing=false;
  const b=document.getElementById("salatBanner");
  if(b){ b.classList.add("hidden"); b.innerHTML=""; }
}
function salatCount(){
  const st=salatState();
  st.history[dayKey()]=(st.history[dayKey()]||0)+1;
  st.total=(st.total||0)+1; save();
  document.querySelectorAll("[data-salat-today]").forEach(el=>el.textContent=salatToday());
  document.querySelectorAll("[data-salat-total]").forEach(el=>el.textContent=st.total||0);
}
function salatTick(){
  const st=salatState();
  document.querySelectorAll("[data-salat-countdown]")
    .forEach(el=>el.textContent=salatCountdownText());
  if(!st.enabled||salatShowing) return;
  if(st.pausedDate===dayKey()) return;
  if(Date.now()>=st.nextAt) salatFire();
}
setInterval(salatTick,1000);

/* ---------- adhan-weather-v14: لونا الرجال والنساء + قيادة النادي + انضمام تلقائي ---------- */
const COLOR_THEME_KEY="imc_color_theme";
function storedColorTheme(){ try{ const v=localStorage.getItem(COLOR_THEME_KEY);
  return (v==="pink"||v==="green")?v:null; }catch(e){ return null; } }
function currentColorTheme(){
  const stored=storedColorTheme(); if(stored) return stored;
  const u=me(); if(u&&u.gender==="female") return "pink";
  return "green";
}
function applyColorTheme(){
  document.documentElement.dataset.color=currentColorTheme();
}
function setColorTheme(v){
  try{ localStorage.setItem(COLOR_THEME_KEY,v==="pink"?"pink":"green"); }catch(e){}
  applyColorTheme();
}
function colorThemeCard(){
  const cur=currentColorTheme();
  return `<section class="card color-theme-card">
    <h3>${icon("palette","ic-sm")} ${L("لون التطبيق","Couleur de l'application")}</h3>
    <p class="meta">${L("الأخضر للرجال والوردي للنساء — اختر لونك، ويُحفظ في جهازك. عند اختيار الجنس في حسابك يتبدّل اللون تلقائيًا.","Vert pour les hommes, rose pour les femmes — choisissez votre couleur.")}</p>
    <div class="chips" style="justify-content:center">
      <button class="chip color-chip-green ${cur==="green"?"active":""}" data-action="color-theme" data-v="green" aria-pressed="${cur==="green"}">
        <span class="color-dot dot-green"></span>${L("أخضر — للرجال","Vert — hommes")}</button>
      <button class="chip color-chip-pink ${cur==="pink"?"active":""}" data-action="color-theme" data-v="pink" aria-pressed="${cur==="pink"}">
        <span class="color-dot dot-pink"></span>${L("وردي — للنساء","Rose — femmes")}</button>
    </div></section>`;
}
const genderOfUser=u=>u&&u.gender==="female"?"female":u&&u.gender==="male"?"male":"";
function genderClassFor(userId){
  const u=db.users.find(x=>x.id===userId);
  const g=genderOfUser(u);
  return g?" gender-"+g:"";
}
function genderClassForKey(key){
  if(key&&String(key).startsWith("u:")) return genderClassFor(+String(key).slice(2));
  if(key&&String(key).startsWith("g:")){ const g=(db.guests||[]).find(x=>x.id===String(key).slice(2));
    if(g&&g.gender==="female") return " gender-female";
    if(g&&g.gender==="male") return " gender-male"; }
  return "";
}
/* everyone-visible-v17: badges for every app user */
function installedBadge(x){ return x&&x.installed
  ? `<span class="tag gold">${icon("download","ic-sm")} ${L("مثبّت التطبيق","Application installée")}</span>` : ""; }
function activeBadge(x){ return isRecentlyActive(x)
  ? `<span class="tag active-tag">${icon("check","ic-sm")} ${L("نشط الآن","Actif maintenant")}</span>` : ""; }
const leaderName=()=>(db.settings&&db.settings.leaderName)||"قويدري وليد";
const deputyName=()=>(db.settings&&db.settings.deputyName)||"معمري محمد";
function leadershipRoleOf(name){
  const n=normalizeAr(name||"");
  const has=(a,b)=>n.includes(normalizeAr(a))&&n.includes(normalizeAr(b));
  const ln=leaderName().trim().split(/\s+/), dn=deputyName().trim().split(/\s+/);
  if(ln.length>=2&&has(ln[0],ln[ln.length-1])) return "leader";
  if(dn.length>=2&&has(dn[0],dn[dn.length-1])) return "deputy";
  return "";
}
function leadershipBadge(name){
  const r=leadershipRoleOf(name); if(!r) return "";
  return `<span class="tag gold leadership-tag">${icon(r==="leader"?"trophy":"shield","ic-sm")} ${
    r==="leader"?L("قائد النادي","Chef du club"):L("نائب القائد","Adjoint du chef")}</span>`;
}
function leadershipHtml(){
  const card=(name,roleLabel,ic)=>{
    const match=db.users.find(u=>leadershipRoleOf(u.name)===
      (name===leaderName()?"leader":"deputy"));
    const inner=`<span class="avatar lg gender-male" aria-hidden="true">${esc(initials(name))}</span>
      <span class="leader-info"><strong>${esc(name)}</strong>
      <span class="tag gold leadership-tag">${icon(ic,"ic-sm")} ${esc(roleLabel)}</span></span>`;
    return match
      ? `<button class="leader-card" data-nav="profile" data-arg="${match.id}" aria-label="${esc(name)} — ${esc(roleLabel)}">${inner}</button>`
      : `<div class="leader-card">${inner}</div>`;
  };
  return `<h2 class="section nq-section">${L("قيادة النادي","Direction du club")}</h2>
  <section class="leadership-grid" aria-label="${L("قيادة النادي","Direction du club")}">
    ${card(leaderName(),L("قائد النادي","Chef du club"),"trophy")}
    ${card(deputyName(),L("نائب القائد","Adjoint du chef"),"shield")}
  </section>
  <p class="meta" style="text-align:center">${L("وباقي الأعضاء ينضمون تلقائيًا فور إنشاء حسابهم — مرحبًا بالجميع في نادي صُنّاع الأثر.","Tous les autres membres rejoignent automatiquement dès la création de leur compte.")}</p>`;
}

/* ---------- adhan-v14: الأذان وأوقات الصلاة — عين الحجل، ولاية المسيلة ---------- */
/* Prayer times calculated locally (solar position, Algeria method:
   Fajr 18°, Isha 17°, Asr shadow factor 1) for Ain El Hadjel, M'Sila
   (35.6700N, 3.8815E, Africa/Algiers UTC+1). No external API needed;
   works offline. Adhan recording: "Beautiful adhan.ogg" (CC0) via
   Wikimedia Commons, with a second recording as fallback. */
const ADHAN_PLACE = {lat:35.6700, lng:3.8815, tz:1,
  ar:"عين الحجل، ولاية المسيلة", fr:"Aïn El Hadjel, wilaya de M'Sila"};
const ADHAN_SOURCES = [
  "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b0/Beautiful_adhan.ogg/Beautiful_adhan.ogg.mp3",
  "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/86/Azan.ogg/Azan.ogg.mp3",
  "https://upload.wikimedia.org/wikipedia/commons/b/b0/Beautiful_adhan.ogg"
];
const PRAYERS = [
  ["fajr","الفجر","Fajr"],["sunrise","الشروق","Lever du soleil"],["dhuhr","الظهر","Dhuhr"],
  ["asr","العصر","Asr"],["maghrib","المغرب","Maghrib"],["isha","العشاء","Isha"]
];
const prayerName = k => { const p=PRAYERS.find(x=>x[0]===k); return p?(fr()?p[2]:p[1]):k; };
function adhanState(){
  if(!db.adhan||typeof db.adhan!=="object"||Array.isArray(db.adhan)) db.adhan={};
  const k=myChatKey();
  if(!db.adhan[k]||typeof db.adhan[k]!=="object")
    db.adhan[k]={enabled:true,unlocked:false,mode:"full",volume:0.9,pre10:false,
      prayers:{fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true},
      lastFired:"",lastPre:""};
  const st=db.adhan[k];
  if(!st.prayers||typeof st.prayers!=="object")
    st.prayers={fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true};
  if(!(st.volume>=0&&st.volume<=1)) st.volume=0.9;
  return st;
}
/* --- solar calculation (PrayTimes-style) --- */
const _D=Math.PI/180, _R=180/Math.PI;
const _fix360=a=>{a%=360;return a<0?a+360:a;};
const _fix24=a=>{a%=24;return a<0?a+24:a;};
function _julian(y,m,d){ if(m<=2){y--;m+=12;}
  const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5; }
function _sunPos(jd){ const Dd=jd-2451545;
  const g=_fix360(357.529+0.98560028*Dd), q=_fix360(280.459+0.98564736*Dd);
  const Lc=_fix360(q+1.915*Math.sin(g*_D)+0.020*Math.sin(2*g*_D));
  const e=23.439-0.00000036*Dd;
  const RA=_fix24(Math.atan2(Math.cos(e*_D)*Math.sin(Lc*_D),Math.cos(Lc*_D))*_R/15);
  const decl=Math.asin(Math.sin(e*_D)*Math.sin(Lc*_D))*_R;
  let eqt=q/15-RA; if(eqt>12)eqt-=24; if(eqt<-12)eqt+=24;
  return {decl,eqt}; }
function prayerTimesFor(y,m,d){
  const {lat,lng,tz}=ADHAN_PLACE;
  const jd=_julian(y,m,d)-lng/(15*24);
  const midDay=t=>_fix24(12-_sunPos(jd+t/24).eqt);
  const angleTime=(angle,t,dir)=>{ const s=_sunPos(jd+t/24);
    const cosH=(-Math.sin(angle*_D)-Math.sin(s.decl*_D)*Math.sin(lat*_D))/
               (Math.cos(s.decl*_D)*Math.cos(lat*_D));
    const H=Math.acos(Math.max(-1,Math.min(1,cosH)))*_R/15;
    return midDay(t)+(dir<0?-H:H); };
  const asrAngle=t=>{ const s=_sunPos(jd+t/24);
    return -Math.atan(1/(1+Math.tan(Math.abs(lat-s.decl)*_D)))*_R; };
  let T={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:18};
  for(let i=0;i<2;i++) T={
    fajr:angleTime(18,T.fajr,-1), sunrise:angleTime(0.833,T.sunrise,-1),
    dhuhr:midDay(T.dhuhr), asr:angleTime(asrAngle(T.asr),T.asr,1),
    maghrib:angleTime(0.833,T.maghrib,1), isha:angleTime(17,T.isha,1) };
  const adj=tz-lng/15, out={};
  for(const k in T) out[k]=_fix24(T[k]+adj);
  return out;
}
const fmtPrayerTime=h=>{ h=_fix24(h); const H=Math.floor(h);
  let M=Math.round((h-H)*60); let HH=H; if(M===60){M=0;HH=(H+1)%24;}
  return String(HH).padStart(2,"0")+":"+String(M).padStart(2,"0"); };
function algiersParts(now=new Date()){
  try{
    const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Algiers",
      year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",
      minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(now);
    const g=t=>+p.find(x=>x.type===t).value;
    return {y:g("year"),m:g("month"),d:g("day"),H:g("hour")%24,Min:g("minute"),S:g("second")};
  }catch(e){ return {y:now.getFullYear(),m:now.getMonth()+1,d:now.getDate(),
    H:now.getHours(),Min:now.getMinutes(),S:now.getSeconds()}; }
}
function prayerSchedule(y,m,d){
  const T=prayerTimesFor(y,m,d);
  return PRAYERS.map(([key])=>{
    const h=T[key], H=Math.floor(h), Min=Math.round((h-H)*60);
    /* Algiers wall time -> epoch (UTC+1, no DST in Algeria) */
    const at=Date.UTC(y,m-1,d,H,Min,0)-ADHAN_PLACE.tz*3600000;
    return {key,time:fmtPrayerTime(h),at,dateKey:y+"-"+m+"-"+d};
  });
}
function nextPrayer(nowMs=Date.now()){
  const p=algiersParts(new Date(nowMs));
  const today=prayerSchedule(p.y,p.m,p.d);
  for(const pr of today) if(pr.at>nowMs) return {...pr,tomorrow:false};
  const tmr=new Date(Date.UTC(p.y,p.m-1,p.d)+86400000);
  const first=prayerSchedule(tmr.getUTCFullYear(),tmr.getUTCMonth()+1,tmr.getUTCDate())[0];
  return {...first,tomorrow:true};
}
function qiblaBearing(){
  const kaaba={lat:21.4225,lng:39.8262}, {lat,lng}=ADHAN_PLACE;
  const dLng=(kaaba.lng-lng)*_D;
  const y=Math.sin(dLng);
  const x=Math.cos(lat*_D)*Math.tan(kaaba.lat*_D)-Math.sin(lat*_D)*Math.cos(dLng);
  return Math.round(_fix360(Math.atan2(y,x)*_R));
}
function hijriToday(){
  try{ return new Intl.DateTimeFormat(fr()?"fr-TN-u-ca-islamic":"ar-DZ-u-ca-islamic",
    {day:"numeric",month:"long",year:"numeric",timeZone:"Africa/Algiers"}).format(new Date());
  }catch(e){ return ""; }
}
function adhanCountdownText(nowMs=Date.now()){
  const nx=nextPrayer(nowMs);
  const ms=Math.max(0,nx.at-nowMs);
  const h=Math.floor(ms/3600000), m=Math.floor(ms%3600000/60000), s=Math.floor(ms%60000/1000);
  const when=h>0?`${h} ${L("ساعة","h")} ${m} ${L("دقيقة","min")}`
    :m>0?`${m} ${L("دقيقة","min")} ${s} ${L("ثانية","s")}`:`${s} ${L("ثانية","s")}`;
  return L("الصلاة القادمة: ","Prochaine prière : ")+prayerName(nx.key)+" "+nx.time+
    L(" — بعد "," — dans ")+when;
}
function adhanTimesGrid(){
  const p=algiersParts(), sched=prayerSchedule(p.y,p.m,p.d), nx=nextPrayer();
  return `<div class="adhan-times">${sched.map(pr=>`
    <div class="adhan-time ${pr.key===nx.key&&!nx.tomorrow?"next":""}">
      <span>${icon(pr.key==="sunrise"?"sun":pr.key==="maghrib"||pr.key==="isha"?"moon":"mosque","ic-sm")} ${esc(prayerName(pr.key))}</span>
      <strong dir="ltr">${pr.time}</strong>
      ${pr.key===nx.key&&!nx.tomorrow?`<small>${L("القادمة","Prochaine")}</small>`:""}
    </div>`).join("")}</div>`;
}
function adhanCard(compact){
  const st=adhanState(), nx=nextPrayer();
  return `<section class="card adhan-card" aria-label="${L("الأذان وأوقات الصلاة","Adhan et horaires de prière")}">
    <div class="row between"><h3>${icon("mosque","ic-sm")} ${L("الأذان وأوقات الصلاة","Adhan — horaires de prière")}</h3>
      <button class="chip ${st.enabled?"active":""}" data-action="adhan-toggle" aria-pressed="${!!st.enabled}">
        ${st.enabled?L("الأذان مفعّل","Adhan activé"):L("الأذان متوقف","Adhan désactivé")}</button></div>
    <p class="meta">${icon("pin","ic-sm")} ${L(ADHAN_PLACE.ar,ADHAN_PLACE.fr)}${hijriToday()?` • ${esc(hijriToday())}`:""}</p>
    <p class="adhan-next"><span data-adhan-next>${esc(prayerName(nx.key))}</span>
      <strong dir="ltr" data-adhan-next-time>${nx.time}</strong></p>
    <p class="meta" data-adhan-countdown>${esc(adhanCountdownText())}</p>
    ${compact?`<div class="row" style="justify-content:center;margin-top:10px">
        <button class="btn btn-gold" data-nav="adhan">${icon("mosque","ic-sm")} ${L("أوقات الصلاة اليوم","Horaires du jour")}</button>
        <button class="btn btn-ghost" data-action="adhan-test">${icon(adhanPlaying?"pause":"play","ic-sm")} ${adhanPlaying?L("إيقاف الصوت","Arrêter"):L("استمع للأذان الآن","Écouter l'adhan")}</button>
      </div>`
    :`${adhanTimesGrid()}
    <p class="meta">${L("اتجاه القبلة من عين الحجل: نحو ","Direction de la qibla : environ ")}${qiblaBearing()}° ${L("من الشمال (نحو الشرق والجنوب الشرقي).","depuis le nord.")}</p>
    ${st.unlocked?"":`<div class="adhan-unlock">
        <p>${L("المتصفح يمنع تشغيل الصوت تلقائيًا قبل أول تفاعل. اضغط الزر مرة واحدة لتفعيل صوت الأذان في أوقات الصلاة.","Le navigateur bloque le son avant une première interaction. Touchez ce bouton une fois pour activer l'adhan.")}</p>
        <button class="btn btn-gold" data-action="adhan-unlock">${icon("volume","ic-sm")} ${L("فعّل صوت الأذان","Activer le son de l'adhan")}</button>
      </div>`}
    <div class="row" style="justify-content:center;margin-top:10px">
      <button class="btn btn-gold" data-action="adhan-test">${icon(adhanPlaying?"pause":"play","ic-sm")} ${adhanPlaying?L("إيقاف الصوت","Arrêter le son"):L("استمع للأذان الآن","Écouter l'adhan maintenant")}</button>
    </div>
    <div class="salat-settings">
      <label>${L("نوع التنبيه عند دخول الوقت","Type d'alerte à l'heure de la prière")}</label>
      <div class="chips">
        <button class="chip ${st.mode==="full"?"active":""}" data-action="adhan-mode" data-v="full">${L("أذان كامل","Adhan complet")}</button>
        <button class="chip ${st.mode==="short"?"active":""}" data-action="adhan-mode" data-v="short">${L("تنبيه قصير (مقطع من الأذان)","Alerte courte")}</button>
        <button class="chip ${st.pre10?"active":""}" data-action="adhan-pre10" aria-pressed="${!!st.pre10}">${icon("clock","ic-sm")} ${L("تنبيه قبل 10 دقائق","Rappel 10 min avant")}</button>
        <button class="chip" data-action="salat-notify">${icon("bell","ic-sm")} ${L("إشعارات المتصفح","Notifications du navigateur")}</button>
      </div>
      <label>${L("الصلوات التي يُرفع لها الأذان","Prières avec adhan")}</label>
      <div class="chips">${PRAYERS.filter(([k])=>k!=="sunrise").map(([k])=>
        `<button class="chip ${st.prayers[k]?"active":""}" data-action="adhan-prayer" data-v="${k}" aria-pressed="${!!st.prayers[k]}">${esc(prayerName(k))}</button>`).join("")}</div>
      <label for="adhanVolume">${L("مستوى الصوت","Volume")}:
        <strong id="adhanVolumeLabel">${Math.round(st.volume*100)}%</strong></label>
      <input id="adhanVolume" type="range" min="0" max="100" step="5" value="${Math.round(st.volume*100)}">
      <p class="meta">${L("الأوقات محسوبة محليًا لبلدية عين الحجل (ولاية المسيلة) بالطريقة الجزائرية: الفجر 18°، العشاء 17°، العصر بالمثل الأول، وتعمل دون اتصال. قد تختلف دقيقة أو دقيقتين عن رزنامة المسجد المحلي. يرنّ الأذان أثناء فتح التطبيق أو بقائه مفتوحًا في الخلفية القريبة بعد تثبيته؛ والتطبيق مغلق تمامًا لا يمكنه الرنين دون خادم إشعارات.","Horaires calculés localement pour Aïn El Hadjel (méthode algérienne), hors ligne. L'adhan sonne pendant que l'application est ouverte ou en arrière-plan proche.")}</p>
    </div>`}
  </section>`;
}
function viewAdhan(){
  return `<h2 class="section">${icon("mosque")} ${L("الأذان وأوقات الصلاة","Adhan et horaires de prière")}</h2>
  ${adhanCard(false)}
  ${weatherCard(false)}
  ${salatCard(false)}`;
}
/* --- adhan audio playback with fallbacks --- */
let adhanAudio=null, adhanPlaying=false, adhanStopTimer=null, adhanSrcIdx=0;
function adhanEnsureAudio(){
  if(!adhanAudio){
    adhanAudio=new Audio();
    adhanAudio.preload="auto";
    adhanAudio.addEventListener("ended",()=>{ adhanPlaying=false; adhanRefreshButtons(); });
    adhanAudio.addEventListener("error",()=>{
      if(adhanPlaying&&adhanSrcIdx<ADHAN_SOURCES.length-1){
        adhanSrcIdx++; adhanAudio.src=ADHAN_SOURCES[adhanSrcIdx];
        adhanAudio.play().catch(()=>adhanChimeFallback());
      }else if(adhanPlaying){ adhanChimeFallback(); }
    });
  }
  return adhanAudio;
}
function adhanRefreshButtons(){
  document.querySelectorAll('[data-action="adhan-test"]').forEach(b=>{
    b.innerHTML=`${icon(adhanPlaying?"pause":"play","ic-sm")} ${adhanPlaying?L("إيقاف الصوت","Arrêter le son"):L("استمع للأذان الآن","Écouter l'adhan maintenant")}`;
  });
}
function adhanChimeFallback(){
  /* last resort if recordings cannot load (offline first time): gentle chime */
  adhanPlaying=false; adhanRefreshButtons();
  try{
    const st=adhanState();
    const ctx=salatAudio||(salatAudio=new (window.AudioContext||window.webkitAudioContext)());
    if(ctx.state==="suspended") ctx.resume();
    [659,784,988].forEach((f,i)=>{
      const o=ctx.createOscillator(), g=ctx.createGain(), t0=ctx.currentTime+i*.4;
      o.frequency.value=f; o.type="sine";
      g.gain.setValueAtTime(.0001,t0);
      g.gain.exponentialRampToValueAtTime(Math.max(.02,.16*st.volume),t0+.05);
      g.gain.exponentialRampToValueAtTime(.001,t0+.8);
      o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0+.85);
    });
    toast(L("تعذّر تحميل تسجيل الأذان — شُغّل تنبيه صوتي بدلًا منه.","Enregistrement indisponible — alerte sonore jouée."));
  }catch(e){}
}
function adhanPlay(){
  const st=adhanState(), a=adhanEnsureAudio();
  adhanSrcIdx=0;
  a.src=ADHAN_SOURCES[0];
  a.volume=st.volume;
  adhanPlaying=true; adhanRefreshButtons();
  clearTimeout(adhanStopTimer);
  if(st.mode==="short")
    adhanStopTimer=setTimeout(()=>adhanStop(),20000);
  const p=a.play();
  if(p&&p.catch) p.catch(err=>{
    if(err&&err.name==="NotAllowedError"){
      adhanPlaying=false; adhanRefreshButtons();
      toast(L("اضغط «فعّل صوت الأذان» مرة واحدة حتى يسمح المتصفح بالتشغيل.","Touchez « Activer le son » une fois pour autoriser la lecture."));
    }else if(adhanSrcIdx<ADHAN_SOURCES.length-1){
      adhanSrcIdx++; a.src=ADHAN_SOURCES[adhanSrcIdx];
      a.play().catch(()=>adhanChimeFallback());
    }else adhanChimeFallback();
  });
}
function adhanStop(){
  clearTimeout(adhanStopTimer);
  if(adhanAudio){ try{ adhanAudio.pause(); adhanAudio.currentTime=0; }catch(e){} }
  adhanPlaying=false; adhanRefreshButtons();
}
function adhanHideBanner(){
  const b=document.getElementById("adhanBanner");
  if(b){ b.classList.add("hidden"); b.innerHTML=""; }
}
function adhanFire(pr,pre=false){
  const st=adhanState();
  const b=document.getElementById("adhanBanner");
  if(b){
    b.innerHTML=`<div class="salat-banner-card">
      <div class="salat-banner-ic">${icon("mosque","ic-lg")}</div>
      <h3>${pre
        ? L("اقترب وقت صلاة ","La prière de ")+esc(prayerName(pr.key))+L(" — بعد 10 دقائق"," approche — dans 10 minutes")
        : L("حان وقت صلاة ","C'est l'heure de la prière de ")+esc(prayerName(pr.key))}</h3>
      <p class="salat-text big">${esc(prayerName(pr.key))} <span dir="ltr">${pr.time}</span></p>
      <p class="meta">${icon("pin","ic-sm")} ${L(ADHAN_PLACE.ar,ADHAN_PLACE.fr)}</p>
      <div class="row" style="justify-content:center">
        ${pre?"":`<button class="btn btn-gold" data-action="adhan-stop">${icon("volumeX","ic-sm")} ${L("إيقاف الصوت","Arrêter le son")}</button>`}
        <button class="btn btn-ghost" data-action="adhan-dismiss">${icon("check","ic-sm")} ${L("تقبّل الله","Fermer")}</button>
      </div></div>`;
    b.classList.remove("hidden");
  }
  if(navigator.vibrate) navigator.vibrate(pre?[160,90,160]:[300,120,300,120,450]);
  if(!pre) adhanPlay();
  else salatChime();
  try{
    if("Notification" in window&&Notification.permission==="granted")
      new Notification(pre
        ? L("اقترب وقت صلاة ","Prière de ")+prayerName(pr.key)
        : L("حان وقت صلاة ","Heure de la prière de ")+prayerName(pr.key),
        {body:L(ADHAN_PLACE.ar,ADHAN_PLACE.fr)+" — "+pr.time,icon:"icon.svg",tag:"adhan-"+pr.key});
  }catch(e){}
}
let adhanLastDay="";
function adhanTick(){
  const now=Date.now(), st=adhanState();
  document.querySelectorAll("[data-adhan-countdown]")
    .forEach(el=>el.textContent=adhanCountdownText(now));
  const nx=nextPrayer(now);
  document.querySelectorAll("[data-adhan-next]").forEach(el=>el.textContent=prayerName(nx.key));
  document.querySelectorAll("[data-adhan-next-time]").forEach(el=>el.textContent=nx.time);
  const p=algiersParts(new Date(now)), dayId=p.y+"-"+p.m+"-"+p.d;
  if(adhanLastDay&&adhanLastDay!==dayId&&(route==="home"||route==="adhan"||route==="tasbih"))
    render(); /* day rollover: refresh today's table */
  adhanLastDay=dayId;
  if(!st.enabled) return;
  const sched=prayerSchedule(p.y,p.m,p.d);
  for(const pr of sched){
    if(pr.key==="sunrise"||!st.prayers[pr.key]) continue;
    const id=pr.dateKey+":"+pr.key;
    if(now>=pr.at&&now<pr.at+90000&&st.lastFired!==id){
      st.lastFired=id; save(); adhanFire(pr,false);
    }
    if(st.pre10&&now>=pr.at-600000&&now<pr.at-510000&&st.lastPre!==id){
      st.lastPre=id; save(); adhanFire(pr,true);
    }
  }
}
setInterval(adhanTick,1000);

/* ---------- adhan-weather-v14: قياس الحرارة والطقس — عين الحجل ---------- */
/* Live weather from Open-Meteo (free, no key) for Ain El Hadjel;
   last result cached in localStorage for offline display. */
const WEATHER_URL="https://api.open-meteo.com/v1/forecast?latitude=35.67&longitude=3.8815"+
  "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"+
  "&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code"+
  "&timezone=Africa%2FAlgiers";
const WEATHER_CACHE_KEY="imc_weather_ain_el_hadjel";
const WMO_LABELS={0:["سماء صافية","Ciel dégagé","sun"],1:["صافٍ غالبًا","Plutôt dégagé","sun"],
  2:["غائم جزئيًا","Partiellement nuageux","cloudSun"],3:["غائم","Couvert","cloud"],
  45:["ضباب","Brouillard","cloud"],48:["ضباب متجمد","Brouillard givrant","cloud"],
  51:["رذاذ خفيف","Bruine légère","rain"],53:["رذاذ","Bruine","rain"],55:["رذاذ كثيف","Bruine dense","rain"],
  56:["رذاذ متجمد","Bruine verglaçante","rain"],57:["رذاذ متجمد كثيف","Bruine verglaçante dense","rain"],
  61:["مطر خفيف","Pluie légère","rain"],63:["مطر","Pluie","rain"],65:["مطر غزير","Pluie forte","rain"],
  66:["مطر متجمد","Pluie verglaçante","rain"],67:["مطر متجمد غزير","Pluie verglaçante forte","rain"],
  71:["ثلج خفيف","Neige légère","snow"],73:["ثلج","Neige","snow"],75:["ثلج كثيف","Neige forte","snow"],
  77:["حبيبات ثلج","Grains de neige","snow"],
  80:["زخات مطر خفيفة","Averses légères","rain"],81:["زخات مطر","Averses","rain"],82:["زخات مطر عنيفة","Averses violentes","rain"],
  85:["زخات ثلج","Averses de neige","snow"],86:["زخات ثلج كثيفة","Averses de neige fortes","snow"],
  95:["عاصفة رعدية","Orage","storm"],96:["عاصفة رعدية مع برد","Orage avec grêle","storm"],
  99:["عاصفة رعدية شديدة مع برد","Orage violent avec grêle","storm"]};
const wmoInfo=code=>WMO_LABELS[code]||[L("طقس متغير","Temps variable"),"Temps variable","cloud"];
const wmoLabel=code=>{ const w=wmoInfo(code); return fr()?w[1]:w[0]; };
const wmoIcon=code=>wmoInfo(code)[2];
let weatherData=null, weatherLoading=false, weatherError=false;
try{ const c=JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY)||"null");
  if(c&&c.data&&c.data.current) weatherData=c; }catch(e){}
async function weatherRefresh(force=false){
  if(weatherLoading) return;
  if(!force&&weatherData&&Date.now()-weatherData.at<30*60000) return;
  weatherLoading=true;
  try{
    const res=await fetch(WEATHER_URL);
    if(!res.ok) throw new Error("http "+res.status);
    const data=await res.json();
    if(!data||!data.current) throw new Error("bad data");
    weatherData={at:Date.now(),data}; weatherError=false;
    try{ localStorage.setItem(WEATHER_CACHE_KEY,JSON.stringify(weatherData)); }catch(e){}
  }catch(e){ weatherError=true; }
  weatherLoading=false;
  document.querySelectorAll("[data-weather-card]").forEach(el=>{
    el.outerHTML=weatherCard(el.dataset.weatherCard==="compact");
  });
}
const fmtTemp=v=>v==null||isNaN(v)?"—":Math.round(v)+"°";
function weatherCard(compact=false){
  const head=`<div class="row between"><h3>${icon("thermometer","ic-sm")} ${L("قياس الحرارة والطقس","Température et météo")}</h3>
    <button class="chip" data-action="weather-refresh" aria-label="${L("تحديث الطقس","Actualiser")}">
      ${icon("reset","ic-sm")} ${weatherLoading?L("جارٍ التحديث…","Actualisation…"):L("تحديث","Actualiser")}</button></div>
    <p class="meta">${icon("pin","ic-sm")} ${L(ADHAN_PLACE.ar,ADHAN_PLACE.fr)}</p>`;
  if(!weatherData){
    return `<section class="card weather-card" data-weather-card="${compact?"compact":"full"}"
      aria-label="${L("قياس الحرارة والطقس","Température et météo")}">${head}
      <p class="meta">${weatherError
        ? L("تعذّر جلب الطقس الآن — تحقق من الاتصال ثم اضغط تحديث.","Météo indisponible — vérifiez la connexion puis actualisez.")
        : L("جارٍ جلب حرارة عين الحجل الآن…","Chargement de la température…")}</p></section>`;
  }
  const d=weatherData.data, c=d.current;
  const todayMax=d.daily&&d.daily.temperature_2m_max?d.daily.temperature_2m_max[0]:null;
  const todayMin=d.daily&&d.daily.temperature_2m_min?d.daily.temperature_2m_min[0]:null;
  const updated=new Intl.DateTimeFormat(fr()?"fr-DZ":"ar-DZ",
    {hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"}).format(new Date(weatherData.at));
  let extra="";
  if(!compact){
    /* next hours from current Algiers hour */
    const p=algiersParts();
    const nowKey=p.y+"-"+String(p.m).padStart(2,"0")+"-"+String(p.d).padStart(2,"0")+
      "T"+String(p.H).padStart(2,"0")+":00";
    let idx=d.hourly?d.hourly.time.indexOf(nowKey):-1; if(idx<0) idx=0;
    const hours=d.hourly?d.hourly.time.slice(idx,idx+8).map((tm,i)=>({
      hour:tm.slice(11,16),temp:d.hourly.temperature_2m[idx+i],code:d.hourly.weather_code[idx+i]})):[];
    const days=d.daily?d.daily.time.slice(0,5).map((tm,i)=>({
      label:i===0?L("اليوم","Aujourd'hui")
        :new Intl.DateTimeFormat(fr()?"fr-DZ":"ar-DZ",{weekday:"short",timeZone:"Africa/Algiers"})
          .format(new Date(tm+"T12:00:00+01:00")),
      max:d.daily.temperature_2m_max[i],min:d.daily.temperature_2m_min[i],
      code:d.daily.weather_code[i]})):[];
    extra=`<h4>${L("الساعات القادمة","Prochaines heures")}</h4>
    <div class="weather-hours">${hours.map(h=>`<div class="weather-hour">
      <span dir="ltr">${h.hour}</span>${icon(wmoIcon(h.code),"ic-sm")}
      <strong>${fmtTemp(h.temp)}</strong></div>`).join("")}</div>
    <h4>${L("توقعات 5 أيام","Prévisions 5 jours")}</h4>
    <div class="weather-days">${days.map(dy=>`<div class="weather-day">
      <span>${esc(dy.label)}</span>${icon(wmoIcon(dy.code),"ic-sm")}
      <span class="meta">${esc(wmoLabel(dy.code))}</span>
      <strong dir="ltr">${fmtTemp(dy.min)} / ${fmtTemp(dy.max)}</strong></div>`).join("")}</div>`;
  }
  return `<section class="card weather-card" data-weather-card="${compact?"compact":"full"}"
    aria-label="${L("قياس الحرارة والطقس","Température et météo")}">${head}
    <div class="weather-now">
      <span class="weather-ic">${icon(wmoIcon(c.weather_code),"ic-lg")}</span>
      <span class="weather-temp" dir="ltr">${fmtTemp(c.temperature_2m)}<small>C</small></span>
      <span class="weather-cond"><strong>${esc(wmoLabel(c.weather_code))}</strong>
        <span class="meta">${L("المحسوسة","Ressenti")} ${fmtTemp(c.apparent_temperature)}</span></span>
    </div>
    <div class="stats weather-stats">
      <div class="stat"><b dir="ltr">${fmtTemp(todayMax)}</b><span>${L("العظمى اليوم","Max du jour")}</span></div>
      <div class="stat"><b dir="ltr">${fmtTemp(todayMin)}</b><span>${L("الصغرى اليوم","Min du jour")}</span></div>
      <div class="stat"><b>${c.relative_humidity_2m==null?"—":Math.round(c.relative_humidity_2m)+"%"}</b><span>${L("الرطوبة","Humidité")}</span></div>
      <div class="stat"><b dir="ltr">${c.wind_speed_10m==null?"—":Math.round(c.wind_speed_10m)}</b><span>${L("الرياح كم/سا","Vent km/h")}</span></div>
    </div>
    ${extra}
    <p class="meta">${weatherError
      ? L("تعذّر التحديث — تُعرض آخر بيانات محفوظة من الساعة ","Actualisation impossible — dernières données de ")
      : L("آخر تحديث: الساعة ","Mis à jour à ")}${updated} • ${L("المصدر: Open-Meteo","Source : Open-Meteo")}</p>
  </section>`;
}

/* ---------- Events ---------- */
document.addEventListener("click", e=>{
  const nav=e.target.closest("[data-nav]");
  if(nav){ const raw=nav.dataset.arg; go(nav.dataset.nav, raw?(/^-?\d+$/.test(raw)?+raw:raw):null); return; }
  if(e.target.closest("[data-close-modal]")){ closeModal(); return; }
  const chip=e.target.closest("[data-filter]");
  if(chip){ activityFilter=chip.dataset.filter; render(); return; }
  const ntab=e.target.closest("[data-news-tab]");
  if(ntab){ newsTab=ntab.dataset.newsTab; render(); return; }
  const tab=e.target.closest("[data-admin-tab]");
  if(tab){ adminTab=tab.dataset.adminTab; render(); return; }
  const ptab=e.target.closest("[data-people-tab]");
  if(ptab){ peopleTab=ptab.dataset.peopleTab; render(); return; }
  const wfil=e.target.closest("[data-wall-filter]");
  if(wfil){ wallFilter=wfil.dataset.wallFilter; render(); return; }
  const btn=e.target.closest("[data-action]"); if(!btn) return;
  const id=+btn.dataset.id, act=btn.dataset.action;
  const confirmDel=msg=>confirm(msg);
  switch(act){
    case "register-activity": registerActivity(id); break;
    case "cancel-reg": cancelRegistration(id); break;
    case "join-team": { const i=db.initiatives.find(x=>x.id===id);
      if(serverMode()&&i&&i.serverId){ serverAction(`/api/initiatives/${i.serverId}/team`,{action:"join"}); break; }
      if(i&&!i.team.includes(me().id)){ i.team.push(me().id); save(); render(); toast("انضممت إلى فريق العمل."); } break; }
    case "leave-team": { const i=db.initiatives.find(x=>x.id===id);
      if(serverMode()&&i&&i.serverId){ serverAction(`/api/initiatives/${i.serverId}/team`,{action:"leave"}); break; }
      if(i){ i.team=i.team.filter(x=>x!==me().id); save(); render(); } break; }
    case "initiative-publish-open": openInitiativePublish(); break;
    case "initiative-edit": { const i=db.initiatives.find(x=>x.id===id);
      if(i&&me()&&i.createdBy===me().id) openInitiativePublish(i); break; }
    case "initiative-like": toggleReaction("initiative",id); break;
    case "reaction-main": toggleReaction(btn.dataset.kind,id); break;
    case "reaction-set": toggleReaction(btn.dataset.kind,id,btn.dataset.v); break;
    case "reaction-picker": { const key=btn.dataset.kind+":"+id;
      if(expandedReactions.has(key)) expandedReactions.delete(key); else expandedReactions.add(key);
      render(); break; }
    case "share-app": shareAppLink(); break;
    case "check-update": pokeUpdateCheckManual(); break;
    case "relay-resync": relayResyncNow(); break;
    case "group-create-open": openGroupCreate(); break;
    case "group-info": openGroupInfo(btn.dataset.id); break;
    case "group-leave": { const g=groupById(btn.dataset.id);
      if(g&&confirmDel(L("مغادرة هذه المجموعة؟","Quitter ce groupe ?"))){
        g.members=(g.members||[]).filter(m=>!(myAddressKeys().includes(m.identityKey)||m.key===myKey()));
        g.left=true; g.updatedAt=new Date().toISOString(); save();
        groupPublish(g,"leave"); closeModal(); go("messages");
        toast(L("غادرت المجموعة.","Vous avez quitté le groupe.")); } break; }
    case "group-remove-member": { const g=groupById(btn.dataset.id);
      if(g&&isGroupCreator(g)&&confirmDel(L("إزالة هذا العضو من المجموعة؟","Retirer ce membre ?"))){
        g.members=(g.members||[]).filter(m=>m.identityKey!==btn.dataset.key);
        g.updatedAt=new Date().toISOString(); save(); groupPublish(g,"remove");
        openGroupInfo(g.relayId); renderNav();
        toast(L("أُزيل العضو من المجموعة.","Membre retiré.")); } break; }
    case "open-friend-requests": peopleTab="requests"; go("people"); break;
    case "open-friends": peopleTab="friends"; go("people"); break;
    case "initiative-comment-delete": { const i=db.initiatives.find(x=>x.id===id);
      if(serverMode()&&i&&i.serverId&&confirmDel("حذف هذا التعليق؟")){
        serverAction(`/api/initiatives/${i.serverId}/comments/${+btn.dataset.comment}`,undefined,"DELETE"); break; }
      if(i&&confirmDel("حذف هذا التعليق؟")){
        const c=(i.comments||[]).find(x=>x.id===+btn.dataset.comment);
        if(c&&((commenterKey(c)===myKey())||isAdmin())){
          i.comments=i.comments.filter(x=>x.id!==c.id); save(); render(); } } break; }
    case "initiative-hide": case "initiative-show": { const i=db.initiatives.find(x=>x.id===id);
      if(serverMode()&&i&&i.serverId&&isAdmin()){
        serverAction("/api/initiatives/"+i.serverId,{status:act==="initiative-hide"?"hidden":"approved"},"PATCH"); break; }
      if(i&&isAdmin()){ i.status=act==="initiative-hide"?"hidden":"approved"; save(); render();
        toast(act==="initiative-hide"?"أُخفيت المبادرة عن الجميع.":"أصبحت المبادرة ظاهرة للجميع."); } break; }
    case "member-post-comments": {
      if(expandedComments.has(id)) expandedComments.delete(id); else expandedComments.add(id);
      render();
      const box=document.getElementById("comments-"+id);
      if(box){ const inp=box.querySelector('input[name="text"]'); if(inp) inp.focus(); }
      break; }
    case "member-post-share": { const p=db.memberPosts.find(x=>x.id===id);
      if(p) sharePost(p); break; }
    case "friend-add": sendFriendRequest(btn.dataset.key||id); break;
    case "friend-accept": acceptFriendRequest(btn.dataset.key||id); break;
    case "friend-decline": case "friend-cancel": case "friend-remove":
      endFriendRelation(btn.dataset.key||id,act); break;
    case "friend-block": { const otherKey=btn.dataset.key||("u:"+id);
      if(confirmDel(L("حظر هذا الشخص؟ لن يستطيع مراسلتك أو إرسال طلب صداقة.","Bloquer cette personne ?"))){
        db.friendRequests=(db.friendRequests||[]).filter(r=>!((reqFrom(r)===myKey()&&reqTo(r)===otherKey)||(reqFrom(r)===otherKey&&reqTo(r)===myKey())));
        if(!iBlocked(myKey(),otherKey)) db.blocks.push({from:myKey(),to:otherKey,fromKey:myKey(),toKey:otherKey,at:new Date().toISOString()});
        save(); render(); toast(L("حُظر هذا الشخص.","Personne bloquée."));
        if(serverMode()&&otherKey.startsWith("u:")) serverAction("/api/friends/block",{to:+otherKey.slice(2)}); }
      break; }
    case "friend-unblock": { const otherKey=btn.dataset.key||("u:"+id);
      db.blocks=(db.blocks||[]).filter(x=>!((x.fromKey||idKey(x.from))===myKey()&&(x.toKey||idKey(x.to))===otherKey));
      save(); render(); toast(L("أُلغي الحظر.","Blocage levé."));
      if(serverMode()&&otherKey.startsWith("u:")) serverAction("/api/friends/unblock",{to:+otherKey.slice(2)}); break; }
    case "notif-permission": {
      if(!("Notification" in window)){ toast(L("هذا المتصفح لا يدعم الإشعارات.","Notifications non prises en charge.")); break; }
      Notification.requestPermission().then(p=>{ render(); toast(p==="granted"
        ?L("فُعّلت إشعارات المتصفح للتعليقات والتفاعلات وطلبات الصداقة.","Notifications activées.")
        :L("لم تُمنح صلاحية الإشعارات — ستظهر التنبيهات داخل التطبيق.","Permission refusée.")); });
      break; }
    case "notif-open": { const n=db.notifications.find(x=>x.id===id);
      if(n){ if(!notifReadByMe(n)){ n.readBy=n.readBy||[]; n.readBy.push(myKey()); save(); }
        if(n.kind==="post"){ expandedComments.add(n.itemId); go("memberpost",n.itemId); }
        else if(n.kind==="initiative") go("initiative",n.itemId);
        else render(); }
      break; }
    case "tasbih-tap": tasbihIncrement(); break;
    case "tasbih-auto": if(tasbihTimer) stopTasbihAuto(); else startTasbihAuto(); break;
    case "tasbih-reset": { const st=tasbihState(); st.count=0; save(); updateTasbihDom();
      toast(L("صُفّر العداد.","Compteur réinitialisé.")); break; }
    case "tasbih-dhikr": { const st=tasbihState(); st.dhikr=btn.dataset.v; st.count=0;
      save(); render(); break; }
    case "tasbih-target": { const st=tasbihState(); st.target=+btn.dataset.v||33; st.count=0;
      save(); render(); break; }
    case "tasbih-sound": { const st=tasbihState(); st.sound=!st.sound; save(); render();
      if(st.sound) tasbihBeep(false); break; }
    case "tasbih-vibrate": { const st=tasbihState(); st.vibrate=!st.vibrate; save(); render();
      if(st.vibrate&&navigator.vibrate) navigator.vibrate(30); break; }
    case "salat-toggle": { const st=salatState(); st.enabled=!st.enabled;
      if(st.enabled){ st.pausedDate=""; st.nextAt=Date.now()+st.intervalMin*60000; }
      else salatHide();
      save(); render(); toast(st.enabled?L("فُعّل تذكير الصلاة على النبي ﷺ.","Rappel activé.")
        :L("أُوقف تذكير الصلاة على النبي.","Rappel désactivé.")); break; }
    case "salat-interval": { const st=salatState(); st.intervalMin=+btn.dataset.v||60;
      st.enabled=true; st.pausedDate=""; st.nextAt=Date.now()+st.intervalMin*60000;
      save(); render(); toast(L("سيذكّرك التطبيق بالصلاة على النبي ﷺ كل ","Rappel toutes les ")
        +(st.intervalMin<60?st.intervalMin+L(" دقيقة."," min."):st.intervalMin===60?L("ساعة.","heure."):L("ساعتين.","2 h."))); break; }
    case "salat-sound": { const st=salatState(); st.sound=!st.sound; save(); render(); break; }
    case "salat-vibrate": { const st=salatState(); st.vibrate=!st.vibrate; save(); render(); break; }
    case "salat-now": salatCount(); toast(L("تقبّل الله — صلوات اليوم: ","Accepté, inch'Allah — aujourd'hui : ")+salatToday()); break;
    case "salat-done": { const st=salatState(); salatCount();
      st.nextAt=Date.now()+st.intervalMin*60000; save(); salatHide();
      toast(L("تقبّل الله — صلوات اليوم: ","Accepté, inch'Allah — aujourd'hui : ")+salatToday()); break; }
    case "salat-snooze": { const st=salatState(); st.nextAt=Date.now()+5*60000;
      save(); salatHide(); toast(L("سأذكّرك بعد 5 دقائق بإذن الله.","Rappel dans 5 minutes.")); break; }
    case "salat-stop-today": { const st=salatState(); st.pausedDate=dayKey();
      const tmr=new Date(); tmr.setDate(tmr.getDate()+1); tmr.setHours(0,0,0,0);
      st.nextAt=tmr.getTime()+st.intervalMin*60000; save(); salatHide(); render();
      toast(L("أُوقف التذكير اليوم — يعود غدًا بإذن الله.","En pause aujourd'hui.")); break; }
    case "salat-notify": {
      if(!("Notification" in window)){ toast(L("هذا المتصفح لا يدعم الإشعارات.","Notifications non prises en charge.")); break; }
      if(Notification.permission==="granted"){ toast(L("إشعارات المتصفح مفعّلة.","Notifications déjà activées.")); break; }
      Notification.requestPermission().then(p=>toast(p==="granted"
        ?L("فُعّلت إشعارات المتصفح للتذكير.","Notifications activées.")
        :L("لم تُمنح صلاحية الإشعارات — سيظهر التذكير داخل التطبيق.","Permission refusée.")));
      break; }
    case "adhan-toggle": { const st=adhanState(); st.enabled=!st.enabled;
      if(!st.enabled){ adhanStop(); adhanHideBanner(); }
      save(); render(); toast(st.enabled?L("فُعّل الأذان في أوقات الصلاة — عين الحجل.","Adhan activé.")
        :L("أُوقف الأذان.","Adhan désactivé.")); break; }
    case "adhan-unlock": { const st=adhanState(); st.enabled=true;
      const a=adhanEnsureAudio(); a.src=ADHAN_SOURCES[0]; a.volume=0;
      const done=()=>{ st.unlocked=true; save(); render();
        toast(L("فُعّل صوت الأذان — سيرنّ في أوقات الصلاة بإذن الله.","Son de l'adhan activé.")); };
      const p=a.play();
      if(p&&p.then) p.then(()=>{ a.pause(); a.currentTime=0; a.volume=st.volume; done(); })
        .catch(()=>{ st.unlocked=true; save(); render();
          toast(L("اضغط «استمع للأذان الآن» مرة واحدة لتفعيل الصوت.","Touchez « Écouter l'adhan » une fois.")); });
      else done();
      if("Notification" in window&&Notification.permission==="default")
        Notification.requestPermission().catch(()=>{});
      break; }
    case "adhan-test": { const st=adhanState(); st.unlocked=true; save();
      if(adhanPlaying) adhanStop(); else adhanPlay(); break; }
    case "adhan-stop": adhanStop(); adhanHideBanner(); break;
    case "adhan-dismiss": adhanStop(); adhanHideBanner();
      toast(L("تقبّل الله صلاتكم.","Qu'Allah accepte votre prière.")); break;
    case "adhan-mode": { const st=adhanState(); st.mode=btn.dataset.v==="short"?"short":"full";
      save(); render(); break; }
    case "adhan-pre10": { const st=adhanState(); st.pre10=!st.pre10; save(); render();
      toast(st.pre10?L("سيذكّرك التطبيق قبل الصلاة بـ10 دقائق.","Rappel 10 minutes avant activé.")
        :L("أُوقف التنبيه قبل الصلاة.","Rappel désactivé.")); break; }
    case "adhan-prayer": { const st=adhanState(); const k=btn.dataset.v;
      st.prayers[k]=!st.prayers[k]; save(); render(); break; }
    case "weather-refresh": weatherRefresh(true); break;
    case "color-theme": setColorTheme(btn.dataset.v); render();
      toast(btn.dataset.v==="pink"?L("أصبح لون التطبيق ورديًا.","Couleur rose activée.")
        :L("أصبح لون التطبيق أخضر.","Couleur verte activée.")); break;
    case "member-post-open": openMemberPostForm(); break;
    case "member-post-edit": { const p=db.memberPosts.find(x=>x.id===id);
      if(p&&me()&&p.authorId===me().id) openMemberPostForm(p); break; }
    case "server-disconnect": { try{ const bak=localStorage.getItem(LOCAL_BACKUP_KEY);
        localStorage.removeItem(API_BASE_KEY); setApiToken("");
        if(bak){ localStorage.setItem(DB_KEY,bak); localStorage.removeItem(LOCAL_BACKUP_KEY); }
      }catch(e){} location.reload(); break; }
    case "member-post-delete": { const p=db.memberPosts.find(x=>x.id===id);
      if(serverMode()&&p&&p.serverId&&(me()&&(p.authorId===me().id||isAdmin()))&&confirmDel("حذف هذا المنشور نهائيًا؟")){
        serverAction("/api/posts/"+p.serverId,undefined,"DELETE").then(()=>{ if(route==="memberpost") go("wall"); }); break; }
      if(p&&me()&&(p.authorId===me().id||isAdmin())&&confirmDel("حذف هذا المنشور نهائيًا؟")){
        relayPublishPostDelete(p); db.memberPosts=db.memberPosts.filter(x=>x.id!==id); save();
        if(route==="memberpost") go("wall"); else render(); toast("حُذف المنشور."); } break; }
    case "member-post-like": toggleReaction("post",id); break;
    case "comment-delete": { const p=db.memberPosts.find(x=>x.id===id);
      if(serverMode()&&p&&p.serverId&&confirmDel("حذف هذا التعليق؟")){
        serverAction(`/api/posts/${p.serverId}/comments/${+btn.dataset.comment}`,undefined,"DELETE"); break; }
      const c=p&&(p.comments||[]).find(x=>x.id===+btn.dataset.comment);
      if(p&&c&&((commenterKey(c)===myKey())||isAdmin())&&confirmDel("حذف هذا التعليق؟")){
        p.comments=p.comments.filter(x=>x.id!==c.id);
        save(); render(); } break; }
    case "update-open": openModal(`<h3>توثيق تقدم المبادرة</h3><form data-form="initiative-update" data-id="${id}">
      ${field("نص التحديث",area("text","",4))}
      ${field("نسبة التقدم الجديدة % (اختياري)",inp("progress","","type=number min=0 max=100"))}
      <button class="btn btn-gold">نشر التحديث</button></form>`); break;
    case "guest-name-edit": openModal(`<h3>${icon("edit","ic-sm")} ${lang==="fr"?"Changer de nom":"تغيير الاسم"}</h3>
      <p class="meta">${lang==="fr"?"Votre nouveau nom s'affichera dans vos conversations.":"سيظهر اسمك الجديد في محادثاتك."}</p>
      <form data-form="guest-chat-name">
        <div class="field"><label>${lang==="fr"?"Votre nom":"اسمك"}</label>
          <input name="guestName" required minlength="2" maxlength="60" autocomplete="name" value="${esc(savedGuestName())}"></div>
        <button class="btn btn-gold" style="width:100%">${lang==="fr"?"Enregistrer":"حفظ"}</button></form>`); break;
    case "toggle-theme": applyTheme(currentTheme()==="dark"?"light":"dark",true); render(); break;
    case "logout": setApiToken(""); db.sessionUserId=null; resetSocialFilters(); save(); go("home"); toast("تم تسجيل الخروج."); break;
    case "mark-read": {
      if(serverMode()&&me()){ serverAction("/api/notifications/read-all",{}); }
      db.notifications.forEach(n=>{ if(notifForMe(n)&&!notifReadByMe(n)){ n.readBy=n.readBy||[]; n.readBy.push(myKey()); } });
      save(); render(); break; }
    case "show-cert": showCertificate(id); break;
    case "print-cert": printCertificate(id); break;
    /* admin */
    case "user-status": { const u=db.users.find(x=>x.id===id);
      if(serverMode()&&u){ serverAction("/api/admin/users/"+id,{status:btn.dataset.v},"PATCH")
        .then(r=>{ if(r) toast("تم تحديث حالة العضو."); }); break; }
      if(u){ u.status=btn.dataset.v; save();
        if(u.status==="active") notify(u.id,"تم قبول عضويتك","مرحبًا بك في نادي صُنّاع الأثر. يمكنك الآن التسجيل في الأنشطة والانضمام لفرق المبادرات.");
        save(); render(); toast("تم تحديث حالة العضو."); } break; }
    case "user-role": { const u=db.users.find(x=>x.id===id);
      if(serverMode()&&u){ serverAction("/api/admin/users/"+id,{role:"admin"},"PATCH")
        .then(r=>{ if(r) toast("رُقّي العضو إلى مسؤول."); }); break; }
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
    case "initiative-delete": { const i=db.initiatives.find(x=>x.id===id);
      if(serverMode()&&i&&i.serverId&&confirmDel("حذف هذه المبادرة نهائيًا؟")){
        serverAction("/api/initiatives/"+i.serverId,undefined,"DELETE").then(()=>{ if(route==="initiative") go("initiatives"); }); break; }
      if(i&&me()&&(i.createdBy===me().id||isAdmin())&&confirmDel("حذف هذه المبادرة نهائيًا؟")){
        db.initiatives=db.initiatives.filter(x=>x.id!==id); save();
        if(route==="initiative") go("initiatives"); else render(); toast("حُذفت المبادرة."); } break; }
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
    if(kind==="server-settings"){
      const url=str("apiUrl").replace(/\/+$/,"");
      try{ if(url) localStorage.setItem(API_BASE_KEY,url); else localStorage.removeItem(API_BASE_KEY); }catch(e){}
      if(!url){ toast(L("أُلغي رابط الخادم — وضع محلي.","Mode local.")); render(); }
      else { toast(L("جارٍ الاتصال بالخادم المركزي…","Connexion au serveur…"));
        const ok=await syncFromServer(false); render();
        toast(ok?L("تم الاتصال بالخادم المركزي — سجّل دخولك أو أنشئ حسابك الآن.","Connecté au serveur central.")
                :L("تعذّر الاتصال — تحقق من الرابط وأن الخادم يعمل.","Connexion impossible — vérifiez l'URL.")); } }
    else if(kind==="salat-custom"){
      const st=salatState(), mins=Math.min(1440,Math.max(1,num("minutes")||0));
      if(!mins){ toast(L("اكتب عدد الدقائق.","Écrivez le nombre de minutes.")); return; }
      st.intervalMin=mins; st.enabled=true; st.pausedDate="";
      st.nextAt=Date.now()+mins*60000; save(); render();
      toast(L("سيذكّرك التطبيق بالصلاة على النبي ﷺ كل ","Rappel toutes les ")+mins+L(" دقيقة."," min.")); }
    else if(kind==="tasbih-custom"){
      const st=tasbihState(), custom=str("custom").slice(0,80);
      if(custom.length<2) return toast(L("اكتب الذكر أولًا.","Écrivez le dhikr d'abord."));
      st.custom=custom; st.dhikr=custom; st.count=0; save(); render(); }
    else if(kind==="tasbih-target-custom"){
      const st=tasbihState(), target=Math.min(100000,Math.max(1,num("target")||0));
      st.target=target; st.count=0; save(); render(); }
    else if(kind==="chat-send"){ sendChatMessage(form.dataset.id,str("text")); }
    else if(kind==="group-create"){
      const g=createGroup(str("name"),fd.getAll("members"));
      if(g){ closeModal(); go("groupchat",g.relayId);
        toast(L("أُنشئت المجموعة — وصلت الدعوة إلى الأعضاء.","Groupe créé.")); } }
    else if(kind==="group-send"){ sendGroupMessage(form.dataset.id,str("text")); }
    else if(kind==="group-add"){
      const added=addGroupMembers(form.dataset.id,fd.getAll("members"));
      if(added){ closeModal(); render();
        toast(L("أُضيف الأعضاء إلى المجموعة — ستصلهم الدعوة والرسائل الجديدة.","Membres ajoutés au groupe.")); }
      else toast(L("اختر عضوًا واحدًا على الأقل لإضافته.","Choisissez au moins un membre.")); }
    else if(kind==="group-rename"){ const g=groupById(form.dataset.id);
      const name=str("name").slice(0,80);
      if(g&&name.length>=2){ g.name=name; g.updatedAt=new Date().toISOString();
        save(); groupPublish(g,"rename"); closeModal(); render();
        toast(L("حُفظ اسم المجموعة.","Nom du groupe enregistré.")); } }
    else if(kind==="guest-chat-name"){
      const name=str("guestName").slice(0,60);
      if(name.length<2) return toast(lang==="fr"?"Écrivez votre nom pour discuter.":"اكتب اسمك لبدء المحادثة.");
      ensureGuestProfile(name); relayPresence(true);
      if(serverMode()){ try{ await ensureGuestToken(name); await syncFromServer(false); }catch(e){ toast(e.message); } }
      closeModal();
      if(pendingChatKey){ const k=pendingChatKey; pendingChatKey=null; go("chat",k); } else go("messages");
      toast(lang==="fr"?`Bienvenue ${name} — la messagerie est ouverte à tous.`:`مرحبًا ${name} — المحادثات مفتوحة للجميع.`); }
    else if(kind==="register") await doRegister(fd);
    else if(kind==="login") await doLogin(fd);
    else if(kind==="profile"&&serverMode()){
      const r=await serverAction("/api/me",{name:str("name"),phone:str("phone"),wilaya:str("wilaya"),bio:str("bio"),gender:str("gender")},"PATCH");
      if(str("gender")) setColorTheme(str("gender")==="female"?"pink":"green");
      if(r) toast("حُفظ ملفك الشخصي على الخادم المركزي."); }
    else if(kind==="profile"){ const u=me();
      Object.assign(u,{name:str("name"),phone:str("phone"),wilaya:str("wilaya"),bio:str("bio"),
        gender:["male","female"].includes(str("gender"))?str("gender"):""});
      if(u.gender) setColorTheme(u.gender==="female"?"pink":"green");
      save(); render(); toast("حُفظ ملفك الشخصي."); }
    else if(kind==="member-post"&&serverMode()){
      const guestName=id?"":readGuestName(str); if(guestName===null) return;
      const body=str("body"); if(!body) return toast(L("اكتب نص المنشور أولًا.","Écrivez d'abord votre publication."));
      const title=str("title")||body.split("\n")[0].slice(0,80);
      let image=""; const file=fd.get("imageFile");
      if(file&&file.size){ try{ image=await compressImageFile(file); }
        catch(e){ return toast("تعذّرت قراءة الصورة — اختر صورة أصغر."); } }
      if(!image&&str("imageUrl")){ image=safeImg(str("imageUrl"));
        if(!image) return toast("رابط الصورة غير صالح — استخدم رابطًا يبدأ بـ https://"); }
      try{ await ensureGuestToken(guestName);
        if(id){ const p=db.memberPosts.find(x=>x.id===id);
          await api("/api/posts/"+p.serverId,{method:"PATCH",body:{title,body,...(fd.get("removeImage")?{image:""}:image?{image}:{})}});
          toast("حُفظ تعديل منشورك على الخادم المركزي.");
        } else { await api("/api/posts",{method:"POST",body:{title,body,image}});
          newsTab="members"; wallFilter="all"; toast("نُشر منشورك — يراه الجميع الآن على كل الهواتف."); }
        closeModal(); await syncFromServer(false); go("wall");
      }catch(e){ toast(e.message); } }
    else if(kind==="member-post"){
      const guestName=id?"":readGuestName(str); if(guestName===null) return;
      if(!id&&!guestRateOk("post")) return;
      const body=str("body");
      const title=str("title")||body.split("\n")[0].slice(0,80);
      if(!body) return toast(L("اكتب نص المنشور أولًا.","Écrivez d'abord votre publication."));
      let image="";
      const file=fd.get("imageFile");
      if(file&&file.size){ try{ image=await compressImageFile(file); }
        catch(e){ return toast(e.message==="too-large"?"الصورة كبيرة جدًا حتى بعد الضغط — اختر صورة أصغر.":"تعذّرت قراءة الصورة — اختر ملف صورة صالحًا."); } }
      if(!image&&str("imageUrl")){ image=safeImg(str("imageUrl"));
        if(!image) return toast("رابط الصورة غير صالح — استخدم رابطًا يبدأ بـ https://"); }
      if(id){ const p=db.memberPosts.find(x=>x.id===id);
        if(!p||!me()||p.authorId!==me().id) return toast("لا يمكنك تعديل هذا المنشور.");
        p.title=title; p.body=body; p.updatedAt=new Date().toISOString();
        if(fd.get("removeImage")) p.image=""; else if(image) p.image=image;
        if(!save()) return toast("مساحة التخزين في المتصفح ممتلئة — احذف صورة أو منشورًا قديمًا.");
        relayPublishPost(p); closeModal(); render(); toast("حُفظ تعديل منشورك.");
      } else {
        const u=me();
        const post={id:++db.seq.memberPost,authorId:u?u.id:null,authorKey:u?("u:"+u.id):("g:"+guestId()),guestName:u?"":guestName,title,body,image,
          createdAt:new Date().toISOString(),updatedAt:null,likes:[],reactions:{},comments:[]};
        db.memberPosts.push(post);
        db.users.filter(x=>x.role==="admin"&&x.status==="active"&&(!u||x.id!==u.id))
          .forEach(a=>notify(a.id,"منشور جديد",`نشر ${postAuthor(post)} منشورًا جديدًا: «${title}».`));
        if(!save()){ db.memberPosts=db.memberPosts.filter(x=>x.id!==post.id);
          return toast("مساحة التخزين في المتصفح ممتلئة — جرّب صورة أصغر أو دون صورة."); }
        relayPublishPost(post); relayPresence(true); closeModal(); newsTab="members"; wallFilter="all"; go("wall"); toast("نُشر منشورك — يظهر الآن لكل مستخدمي التطبيق.");
      } }
    else if(kind==="member-comment"&&serverMode()){
      const guestName=readGuestName(str); if(guestName===null) return;
      const p=db.memberPosts.find(x=>x.id===id), text=str("text");
      if(!p||!text) return;
      try{ await ensureGuestToken(guestName);
        await api(`/api/posts/${p.serverId}/comments`,{method:"POST",body:{text}});
        expandedComments.add(p.id); await syncFromServer(false); render(); toast("نُشر تعليقك.");
      }catch(e){ toast(e.message); } }
    else if(kind==="member-comment"){
      const guestName=readGuestName(str); if(guestName===null) return;
      if(!guestRateOk("comment")) return;
      const p=db.memberPosts.find(x=>x.id===id), text=str("text");
      if(!p||!text) return;
      const u=me(), c={id:++db.seq.comment,userId:u?u.id:null,authorKey:myKey(),guestName:u?"":guestName,text,at:new Date().toISOString()};
      notifyInteraction("post",p,"comment",commentAuthor(c),text);
      p.comments=p.comments||[]; p.comments.push(c);
      expandedComments.add(p.id);
      save(); relayPublishComment("post",p,c); render(); toast("نُشر تعليقك."); }
    else if(kind==="initiative-publish"&&serverMode()){
      const guestName=id?"":readGuestName(str); if(guestName===null) return;
      const title=str("title"), description=str("description");
      if(title.length<3||!description) return toast("اكتب عنوانًا ووصفًا للمبادرة.");
      try{ await ensureGuestToken(guestName);
        if(id){ const i=db.initiatives.find(x=>x.id===id);
          await api("/api/initiatives/"+i.serverId,{method:"PATCH",body:{title,category:str("category"),description,goals:str("goals"),location:str("location")}});
          closeModal(); await syncFromServer(false); render(); toast("حُفظ تعديل مبادرتك.");
        } else { const data=await api("/api/initiatives",{method:"POST",body:{title,category:str("category"),description,goals:str("goals"),location:str("location")}});
          closeModal(); await syncFromServer(false); go("initiative",data.initiative.id+100000);
          toast("نُشرت مبادرتك — يراها الجميع الآن على كل الهواتف."); }
      }catch(e){ toast(e.message); } }
    else if(kind==="initiative-publish"){
      const guestName=id?"":readGuestName(str); if(guestName===null) return;
      if(!id&&!guestRateOk("post")) return;
      const title=str("title"), description=str("description");
      if(title.length<3||!description) return toast("اكتب عنوانًا ووصفًا للمبادرة.");
      if(id){ const i=db.initiatives.find(x=>x.id===id);
        if(!i||!me()||i.createdBy!==me().id) return toast("لا يمكنك تعديل هذه المبادرة.");
        Object.assign(i,{title,category:str("category"),description,
          goals:str("goals"),location:str("location"),updatedAt:new Date().toISOString()});
        save(); relayPublishInitiative(i); closeModal(); render(); toast("حُفظ تعديل مبادرتك.");
      } else {
        const u=me();
        const init={id:++db.seq.initiative,title,category:str("category"),description,
          goals:str("goals"),location:str("location"),status:"approved",
          progress:0,beneficiaries:0,team:u?[u.id]:[],updates:[],results:"",
          createdBy:u?u.id:null,authorKey:u?("u:"+u.id):("g:"+guestId()),guestName:u?"":guestName,likes:[],reactions:{},comments:[],
          createdAt:new Date().toISOString(),updatedAt:null};
        db.initiatives.push(init);
        db.users.filter(x=>x.role==="admin"&&x.status==="active"&&(!u||x.id!==u.id))
          .forEach(a=>notify(a.id,"مبادرة جديدة منشورة",`نشر ${initiativeAuthor(init)} مبادرة جديدة: «${title}».`));
        save(); relayPublishInitiative(init); relayPresence(true); closeModal(); go("initiative",init.id);
        toast("نُشرت مبادرتك — يراها الجميع الآن."); } }
    else if(kind==="initiative-comment"&&serverMode()){
      const guestName=readGuestName(str); if(guestName===null) return;
      const i=db.initiatives.find(x=>x.id===id), text=str("text");
      if(!i||!text) return;
      try{ await ensureGuestToken(guestName);
        await api(`/api/initiatives/${i.serverId}/comments`,{method:"POST",body:{text}});
        await syncFromServer(false); render(); toast("نُشر تعليقك.");
      }catch(e){ toast(e.message); } }
    else if(kind==="initiative-comment"){
      const guestName=readGuestName(str); if(guestName===null) return;
      if(!guestRateOk("comment")) return;
      const i=db.initiatives.find(x=>x.id===id), text=str("text");
      if(!i||!text||!initiativeVisible(i)) return;
      const u=me(), c={id:++db.seq.comment,userId:u?u.id:null,authorKey:myKey(),guestName:u?"":guestName,text,at:new Date().toISOString()};
      notifyInteraction("initiative",i,"comment",commentAuthor(c),text);
      i.comments=i.comments||[]; i.comments.push(c);
      save(); relayPublishComment("initiative",i,c); render(); toast("نُشر تعليقك."); }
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
      else db.initiatives.push({id:++db.seq.initiative,team:[],updates:[],createdBy:null,likes:[],reactions:{},comments:[],createdAt:new Date().toISOString(),...data});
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
      notify(cert.userId,"شهادة جديدة",`صدرت لك ${cert.type} برمز تحقق ${cert.code}.`);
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
        phone:str("phone"),address:str("address"),joinOpen:!!fd.get("joinOpen"),
        leaderName:str("leaderName")||"قويدري وليد",deputyName:str("deputyName")||"معمري محمد"};
      save(); render(); toast("حُفظت الإعدادات."); }
  }catch(err){ console.error(err); toast("حدث خطأ — حاول مرة أخرى."); }
});
document.addEventListener("input", e=>{
  if(e.target.id==="contactSearch"){ contactQuery=e.target.value;
    const box=document.getElementById("contactsList");
    if(box) box.innerHTML=contactsHtml(contactQuery);
    const gb=document.getElementById("groupsList");
    if(gb) gb.innerHTML=groupsHtml(contactQuery); }
  if(e.target.classList&&e.target.classList.contains("member-picker-search")){
    const q=normalizeAr(e.target.value);
    e.target.closest(".member-picker")?.querySelectorAll(".member-pick").forEach(el=>{
      el.style.display=(!q||(el.dataset.name||"").includes(q))?"":"none"; }); }
  if(e.target.id==="peopleSearch"){ peopleQuery=e.target.value; render();
    const inp=document.getElementById("peopleSearch");
    if(inp){ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); } }
  if(e.target.id==="tasbihInterval"){
    const st=tasbihState(); st.intervalMs=+e.target.value||1000; save();
    const lab=document.getElementById("tasbihIntervalLabel");
    if(lab) lab.textContent=(st.intervalMs/1000).toFixed(1)+" "+L("ثانية","s");
    if(tasbihTimer) startTasbihAuto(); }
  if(e.target.id==="adhanVolume"){
    const st=adhanState(); st.volume=Math.max(0,Math.min(1,(+e.target.value||0)/100)); save();
    const lab=document.getElementById("adhanVolumeLabel");
    if(lab) lab.textContent=Math.round(st.volume*100)+"%";
    if(adhanAudio) adhanAudio.volume=st.volume; }
  if(e.target.id==="searchInput"){ searchQuery=e.target.value;
    const box=document.getElementById("searchResults");
    if(box) box.innerHTML=searchResultsHtml(); }
});
document.getElementById("langBtn").addEventListener("click",()=>{
  lang = lang==="ar" ? "fr" : "ar";
  localStorage.setItem(LANG_KEY,lang);
  applyLang(); render(); refreshInstallBtn(); applyTheme(currentTheme(), false);
});
function applyLang(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang==="ar" ? "rtl" : "ltr";
}
/* ---------- Dark / light mode (dark-mode-v7) ---------- */
const systemPrefersDark = () =>
  window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
const storedTheme = () => { try{ const v=localStorage.getItem(THEME_KEY);
  return (v==="dark"||v==="light") ? v : null; }catch(e){ return null; } };
const currentTheme = () =>
  document.documentElement.dataset.theme==="dark" ? "dark" : "light";
function applyTheme(theme, persist){
  document.documentElement.dataset.theme = theme;
  const meta = document.getElementById("themeColor");
  if(meta) meta.content = theme==="dark" ? "#0b1510" : "#064e2b";
  const btn = document.getElementById("themeBtn");
  if(btn){
    const label = theme==="dark" ? t("lightMode") : t("darkMode");
    btn.innerHTML = icon(theme==="dark" ? "sun" : "moon");
    btn.setAttribute("aria-label", label);
    btn.title = label;
    btn.setAttribute("aria-pressed", theme==="dark" ? "true" : "false");
  }
  if(persist){ try{ localStorage.setItem(THEME_KEY, theme); }catch(e){} }
}
document.getElementById("themeBtn").addEventListener("click", () => {
  applyTheme(currentTheme()==="dark" ? "light" : "dark", true);
});
if(window.matchMedia){
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemTheme = e => { if(!storedTheme()) applyTheme(e.matches ? "dark" : "light", false); };
  if(mq.addEventListener) mq.addEventListener("change", onSystemTheme);
  else if(mq.addListener) mq.addListener(onSystemTheme);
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
  try{ localStorage.setItem("imc_installed","1"); }catch(e){}
  if(typeof relayPresence==="function") relayPresence(true);
  refreshInstallBtn();
  toast(lang==="fr" ? "Application installée." : "تم تثبيت التطبيق.");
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
    ? `<h3>${icon("download","ic-sm")} Installer l'application</h3>
       <p>Sur iPhone/iPad avec Safari :</p>
       <ol><li>Appuyez sur le bouton <strong>Partager</strong> en bas de l'écran.</li>
       <li>Choisissez <strong>« Sur l'écran d'accueil »</strong>.</li>
       <li>Appuyez sur <strong>Ajouter</strong> — l'icône du club apparaîtra sur votre écran d'accueil.</li></ol>`
    : `<h3>${icon("download","ic-sm")} تثبيت التطبيق</h3>
       <p>على آيفون/آيباد عبر متصفح Safari:</p>
       <ol><li>اضغط زر <strong>المشاركة</strong> أسفل الشاشة.</li>
       <li>اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</li>
       <li>اضغط <strong>إضافة</strong> — وستظهر أيقونة النادي على شاشتك الرئيسية.</li></ol>`);
});
/* ---------- chat-sync-v21 + auto-update: التحديث التلقائي لكل شخص مثبّت التطبيق ---------- */
const APP_VERSION="imc-v26"; /* regression-fix-v26 */
let updateReloading=false, swRegistration=null;
function reloadForUpdate(newVersion){
  if(updateReloading) return;
  try{ if(sessionStorage.getItem("imc_reloaded_for")===newVersion) return;
    sessionStorage.setItem("imc_reloaded_for",newVersion);
    localStorage.setItem("imc_just_updated",newVersion); }catch(e){}
  updateReloading=true;
  try{ save(); }catch(e){}
  toast(L("يوجد تحديث جديد — جارٍ تحديث التطبيق تلقائيًا…","Mise à jour disponible — actualisation…"));
  setTimeout(()=>location.reload(),1200);
}
const versionNum=v=>{ const m=String(v||"").match(/v(\d+)/); return m?+m[1]:0; };
async function checkForAppUpdate(manual){
  try{
    /* auto-send-update-v23: githack main version.json can stay stale in CDN
       cache (served imc-v21 while main was imc-v22), so installed apps never
       saw the update. Check several fresh sources with cache-busting and
       take the HIGHEST version reported by any of them. */
    const ts=Date.now();
    const sources=[
      {url:"https://raw.githubusercontent.com/kouidrewalid-web/impactmakersclub/main/version.json?t="+ts,
       app:"https://raw.githack.com/kouidrewalid-web/impactmakersclub/main/index.html"},
      {url:"https://cdn.jsdelivr.net/gh/kouidrewalid-web/impactmakersclub@main/version.json?t="+ts,
       app:"https://cdn.jsdelivr.net/gh/kouidrewalid-web/impactmakersclub@main/index.html"},
      {url:"https://raw.githack.com/kouidrewalid-web/impactmakersclub/main/version.json?t="+ts,
       app:"https://raw.githack.com/kouidrewalid-web/impactmakersclub/main/index.html"},
      {url:"version.json?t="+ts, app:null}
    ];
    const results=await Promise.all(sources.map(async src=>{
      try{ const r=await fetch(src.url,{cache:"no-store"});
        if(!r.ok) return null;
        const d=await r.json().catch(()=>null);
        return d&&d.version?{version:d.version,app:src.app}:null;
      }catch(e){ return null; }
    }));
    const found=results.filter(Boolean).sort((a,b)=>versionNum(b.version)-versionNum(a.version))[0];
    if(!found){ if(manual) toast(L("تعذّر التحقق من التحديثات — تحقق من الاتصال.","Vérification impossible.")); return false; }
    if(versionNum(found.version)>versionNum(APP_VERSION)){
      /* Jump to the freshest app copy (not an old pinned link) once per version. */
      if(found.app&&!location.href.startsWith(found.app)){
        try{ if(sessionStorage.getItem("imc_jumped_for")!==found.version){
          sessionStorage.setItem("imc_jumped_for",found.version);
          localStorage.setItem("imc_just_updated",found.version);
          try{ save(); }catch(e){}
          toast(L("يوجد تحديث جديد — جارٍ تحديث التطبيق تلقائيًا…","Mise à jour disponible…"));
          setTimeout(()=>location.replace(found.app+"?update="+found.version+"&t="+Date.now()),1000);
          return true; } }catch(e){}
      }
      reloadForUpdate(found.version); return true; }
    if(manual) toast(L("التطبيق محدّث — أنت على أحدث نسخة ("+APP_VERSION+").","Application à jour ("+APP_VERSION+")."));
  }catch(e){ if(manual) toast(L("تعذّر التحقق من التحديثات — تحقق من الاتصال.","Vérification impossible.")); }
  return false;
}
function pokeUpdateCheckManual(){ if(swRegistration) swRegistration.update().catch(()=>{}); checkForAppUpdate(true); }
window.__imcVersion=APP_VERSION; window.__imcCheckUpdate=checkForAppUpdate;
try{ const ju=localStorage.getItem("imc_just_updated");
  if(ju){ localStorage.removeItem("imc_just_updated");
    setTimeout(()=>toast(L("تم تحديث التطبيق تلقائيًا إلى أحدث نسخة.","Application mise à jour automatiquement.")),1600); }
}catch(e){}
function pokeUpdateCheck(){ if(swRegistration) swRegistration.update().catch(()=>{}); checkForAppUpdate(); }
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  let hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(hadController) reloadForUpdate(APP_VERSION+"-sw"); hadController=true;
  });
  window.addEventListener("load", async () => {
    try{
      const reg=await navigator.serviceWorker.register("sw.js");
      swRegistration=reg;
      const watch=worker=>{ if(!worker) return;
        worker.addEventListener("statechange",()=>{
          if(worker.state==="installed"&&navigator.serviceWorker.controller)
            reloadForUpdate(APP_VERSION+"-sw");
        }); };
      watch(reg.installing);
      reg.addEventListener("updatefound",()=>watch(reg.installing));
      setTimeout(pokeUpdateCheck,1500);
      setInterval(()=>{ if(!document.hidden) pokeUpdateCheck(); },2*60*1000);
      window.addEventListener("focus",pokeUpdateCheck);
      document.addEventListener("visibilitychange",()=>{ if(!document.hidden) pokeUpdateCheck(); });
      window.addEventListener("online",pokeUpdateCheck);
    }catch(err){ console.warn("SW registration failed", err); }
  });
} else {
  setTimeout(checkForAppUpdate,1500);
  setInterval(()=>{ if(!document.hidden) checkForAppUpdate(); },2*60*1000);
  window.addEventListener("focus",()=>checkForAppUpdate());
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) checkForAppUpdate(); });
  window.addEventListener("online",()=>checkForAppUpdate());
}
function updateCard(){
  return `<section class="card form-card" style="margin-top:16px">
    <h3>${icon("download","ic-sm")} ${L("تحديث التطبيق","Mise à jour")}</h3>
    <p class="meta">${L("النسخة الحالية","Version actuelle")}: <strong dir="ltr">${APP_VERSION}</strong></p>
    <p class="meta">${L("يتحقق التطبيق من التحديثات تلقائيًا عند الفتح وكل دقيقتين وعند العودة إليه، ويحدّث نفسه دون حذف بياناتك أو تسجيل خروجك.","Vérification automatique toutes les 2 minutes, sans perte de données.")}</p>
    <button type="button" class="btn btn-gold" data-action="check-update">${icon("download","ic-sm")} ${L("التحقق من التحديثات","Vérifier les mises à jour")}</button>
  </section>`;
}


/* ---------- central-backend-v13: central server sync ----------
   When a server URL is configured (config.js IMC_API_BASE, ?api=URL, or the
   "رابط الخادم المركزي" field in Account), accounts/posts/initiatives/
   messages/friends/notifications live on the central server and are shared
   by everyone. With no URL the app keeps working in local per-browser mode. */
const API_BASE_KEY="imc_api_base", API_TOKEN_KEY="imc_api_token", LOCAL_BACKUP_KEY="imc_local_backup";
(function(){ try{ const q=new URLSearchParams(location.search).get("api");
  if(q) localStorage.setItem(API_BASE_KEY,q.replace(/\/+$/,"")); }catch(e){} })();
const apiBase=()=>{ try{ return (localStorage.getItem(API_BASE_KEY)||window.IMC_API_BASE||"").replace(/\/+$/,""); }catch(e){ return window.IMC_API_BASE||""; } };
const serverMode=()=>!!apiBase();
const apiToken=()=>{ try{ return localStorage.getItem(API_TOKEN_KEY)||""; }catch(e){ return ""; } };
function setApiToken(tk){ try{ if(tk) localStorage.setItem(API_TOKEN_KEY,tk); else localStorage.removeItem(API_TOKEN_KEY); }catch(e){} }
let serverOnline=null, serverSyncing=false, localNotifBase=null;
async function api(path,opts={}){
  const res=await fetch(apiBase()+path,{method:opts.method||"GET",
    headers:{"Content-Type":"application/json",...(apiToken()?{Authorization:"Bearer "+apiToken()}:{})},
    body:opts.body!==undefined?JSON.stringify(opts.body):undefined});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error||("HTTP "+res.status));
  return data;
}
function serverStatusText(){
  if(!serverMode()){ const last=(typeof relayLastSync!=="undefined"&&relayLastSync)
      ? " • "+L("آخر مزامنة","Dernière synchro")+" "+new Date(relayLastSync).toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"}) : "";
    return (relayOnline===false
      ? L("المزامنة التلقائية غير متصلة مؤقتًا — ستعيد المحاولة تلقائيًا","Synchronisation hors ligne — nouvel essai automatique")
      : L("مزامنة تلقائية مفعّلة — المنشورات والأعضاء والمحادثات المشفرة بين الجميع","Synchronisation automatique activée"))+last; }
  return serverOnline===false ? L("تعذّر الاتصال بالخادم المركزي — يعمل محليًا مؤقتًا","Serveur injoignable")
    : L("متصل بالخادم المركزي — البيانات مشتركة بين الجميع","Connecté au serveur central");
}
function updateLocalModeBanner(){
  const el=document.getElementById("localModeBanner"); if(!el) return;
  let dismissed=0; try{ dismissed=+localStorage.getItem("imc_local_banner_dismissed")||0; }catch(e){}
  const show=false; /* auto-sync-v16: relay replaces the local-mode warning */
  el.classList.toggle("hidden",!show);
}
function updateServerIndicator(){
  updateLocalModeBanner();
  const bar=document.getElementById("devBar"); if(!bar) return;
  let el=document.getElementById("serverStatus");
  if(!el){ el=document.createElement("span"); el.id="serverStatus"; el.className="server-status"; bar.appendChild(el); }
  el.textContent=" • "+serverStatusText();
  el.classList.toggle("online",(serverMode()&&serverOnline!==false)||(!serverMode()&&relayOnline!==false));
}
const mapReactions=item=>{ item.reactions=item.reactions||{};
  item.likes=Object.keys(item.reactions).map(k=>/^\d+$/.test(k)?+k:k); return item; };
async function syncFromServer(renderAfter=true){
  if(!serverMode()||serverSyncing) return false;
  serverSyncing=true;
  try{
    const data=await api("/api/bootstrap");
    try{ if(!localStorage.getItem(LOCAL_BACKUP_KEY))
      localStorage.setItem(LOCAL_BACKUP_KEY,localStorage.getItem(DB_KEY)||""); }catch(e){}
    if(localNotifBase===null) localNotifBase=(db.notifications||[]).filter(n=>n.id<100000);
    db.users=data.users||[]; db.guests=data.guests||[];
    db.memberPosts=(data.memberPosts||[]).map(p=>mapReactions({...p,id:p.id+100000,serverId:p.id}));
    db.initiatives=(data.initiatives||[]).map(i=>mapReactions({...i,id:i.id+100000,serverId:i.id}));
    db.messages=(data.messages||[]).map(m=>({...m,id:m.id+100000,serverId:m.id}));
    db.friendRequests=data.friendRequests||[]; db.blocks=data.blocks||[];
    db.notifications=[...localNotifBase,...(data.notifications||[]).map(n=>({...n,id:n.id+100000,serverId:n.id}))];
    db.seq.memberPost=Math.max(db.seq.memberPost||0,...db.memberPosts.map(p=>p.id),0);
    db.seq.initiative=Math.max(db.seq.initiative||0,...db.initiatives.map(i=>i.id),0);
    db.seq.message=Math.max(db.seq.message||0,...db.messages.map(m=>m.id),0);
    if(data.me&&data.me.kind==="user") db.sessionUserId=data.me.user.id;
    else if(data.me&&data.me.kind==="guest"){ db.sessionUserId=null;
      try{ localStorage.setItem(GUEST_ID_KEY,data.me.guest.id); }catch(e){}
      rememberGuestName(data.me.guest.name); }
    else if(apiToken()){ setApiToken(""); db.sessionUserId=null; }
    serverOnline=true; save(); updateServerIndicator(); renderNav();
    const ae=document.activeElement;
    const typing=ae&&["INPUT","TEXTAREA","SELECT"].includes(ae.tagName)&&ae.value;
    if(renderAfter&&!typing) render();
    return true;
  }catch(e){ serverOnline=false; updateServerIndicator(); return false; }
  finally{ serverSyncing=false; }
}
async function ensureGuestToken(name){
  if(!serverMode()||me()) return true;
  const nm=(name||savedGuestName()||"").trim();
  if(nm.length<2) return false;
  if(apiToken()&&savedGuestName()===nm) return true;
  const data=await api("/api/auth/guest",{method:"POST",body:{name:nm,guestId:guestId()}});
  setApiToken(data.token);
  try{ localStorage.setItem(GUEST_ID_KEY,data.guest.id); }catch(e){}
  rememberGuestName(data.guest.name); ensureGuestProfile(data.guest.name);
  return true;
}
async function serverAction(path,body,method="POST"){
  if(!serverMode()) return null;
  try{ const r=await api(path,{method,body}); await syncFromServer(); return r; }
  catch(e){ toast(e.message||L("تعذّر الاتصال بالخادم المركزي.","Serveur injoignable.")); await syncFromServer(); return null; }
}
function serverCard(){
  return `<section class="card form-card" style="margin-top:16px">
    <h3>${icon("shield","ic-sm")} ${L("الخادم المركزي","Serveur central")}</h3>
    <p class="meta" id="serverCardStatus">${esc(serverStatusText())}</p>
    <p class="meta">${L("تشخيص المزامنة","Diagnostic")} : ${typeof relayOnline!=="undefined"&&relayOnline===false?L("القنوات غير متصلة مؤقتًا","Canaux hors ligne"):L("قنوات المزامنة تعمل","Canaux actifs")} • ${L("آخر مزامنة","Dernière synchro")} ${typeof relayLastSync!=="undefined"&&relayLastSync?new Date(relayLastSync).toLocaleTimeString("ar-DZ"):"—"} • ${L("قنوات متصلة","Canaux OK")} ${typeof relayOkCount!=="undefined"?relayOkCount:0}/3 • ${L("آخر فحص","Dernier contrôle")} ${typeof relayLastSync!=="undefined"&&relayLastSync?new Date(relayLastSync).toLocaleTimeString("ar-DZ"):"—"} • ${L("في صندوق الصادر","Boîte d'envoi")} ${typeof relayQueue!=="undefined"?relayQueue.length:0}</p>
    <form data-form="server-settings">
      <div class="field"><label>${L("رابط الخادم المركزي","URL du serveur central")}</label>
      <input name="apiUrl" dir="ltr" placeholder="https://impact-makers-club-server.onrender.com" value="${esc(apiBase())}"></div>
      <div class="row"><button class="btn btn-gold">${L("حفظ والاتصال","Enregistrer et connecter")}</button>
      ${serverMode()?`<button type="button" class="btn btn-ghost" data-action="server-disconnect">${L("فصل الخادم والعودة للوضع المحلي","Déconnecter")}</button>`
        :`<button type="button" class="btn btn-ghost" data-action="relay-resync">${L("إعادة المزامنة الآن","Resynchroniser")}</button>`}</div>
      <p class="meta">${L("الصق رابط الخادم بعد نشره (انظر docs/DEPLOY_AR.md في GitHub). عند الاتصال تصبح الحسابات والمنشورات والرسائل وطلبات الصداقة مشتركة بين كل الهواتف. اتركه فارغًا للمزامنة التلقائية عبر قنوات عامة: المنشورات والأعضاء وطلبات الصداقة والمحادثات الخاصة المشفرة بين كل المستخدمين تعمل تلقائيًا.","Collez l'URL du serveur déployé pour partager les données entre tous les téléphones.")}</p>
    </form></section>`;
}
function startServerSync(){
  updateServerIndicator();
  if(!serverMode()) return;
  syncFromServer();
  setInterval(()=>{ if(!document.hidden) syncFromServer(); },10000);
  window.addEventListener("focus",()=>syncFromServer());
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) syncFromServer(); });
}

/* ---------- auto-sync-v16: automatic public-relay sync (ntfy.sh) ----------
   Until the central server is deployed, posts/initiatives/comments/
   reactions/member presence sync automatically between every user through
   an obscure public ntfy topic. Payloads are AES-GCM encrypted with a key
   derived from a passphrase in this file: that is obfuscation against
   casual reading, NOT real security. Chat (group-chat-v25) uses this same
   shared-key envelope as posts for reliability — NOT true end-to-end
   encryption until the central server is deployed. Never send passwords, raw emails or phone
   numbers through the relay (email identity = SHA-256 hash only). When a central
   server URL is configured it takes precedence and the relay is off. */
const RELAY_TOPIC="imc-impact-makers-club-x7k9q2m4z8p1";
const RELAY_PASS="imc-relay-2026-impact-makers-ain-el-hadjel";
/* chat-sync-v21: THREE relays. ntfy.sh alone was unreachable for some
   users (blocked/filtered), so posts never crossed devices. Now publish to
   every relay and poll/subscribe all of them; dedupe by eventId. */
const RELAY_HTTP=["https://ntfy.envs.net","https://ntfy.sh"];
const RELAY_MQTT_URL="wss://broker.emqx.io:8084/mqtt";
const RELAY_MQTT_TOPIC="imc/impact-makers-club/x7k9q2m4z8p1";
const relayEnabled=()=>!serverMode();
let relayOnline=null, relayLastPoll=0, relayLastSync=0, relayOkCount=0, relaySeen=new Set(),
    relayQueue=[], relayBusy=false, relayPresenceAt=0, relayMqtt=null, relayMqttReady=false;
try{ relaySeen=new Set(JSON.parse(localStorage.getItem("imc_relay_seen")||"[]")); }catch(e){}
try{ relayQueue=JSON.parse(localStorage.getItem("imc_relay_outbox")||"[]"); }catch(e){ relayQueue=[]; }
const relayDevice=()=>guestId();
const relayName=()=>myDisplayName();
const b64enc=buf=>{ const u=new Uint8Array(buf); let out="";
  for(let i=0;i<u.length;i+=8192) out+=btoa(String.fromCharCode(...u.subarray(i,i+8192))); return out; };
const b64dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const relayCryptoOk=()=>!!(window.crypto&&crypto.subtle&&crypto.getRandomValues);
let relayKeyP=null;
function relayKey(){ if(!relayKeyP) relayKeyP=crypto.subtle.digest("SHA-256",new TextEncoder().encode(RELAY_PASS))
  .then(h=>crypto.subtle.importKey("raw",h,"AES-GCM",false,["encrypt","decrypt"])); return relayKeyP; }
async function relayEncrypt(obj){
  const plain=JSON.stringify(obj);
  if(!relayCryptoOk()) return "p."+b64enc(new TextEncoder().encode(plain));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},await relayKey(),
    new TextEncoder().encode(plain));
  return b64enc(iv)+"."+b64enc(ct);
}
async function relayDecrypt(s){
  s=String(s||"");
  if(s.startsWith("p.")) return JSON.parse(new TextDecoder().decode(b64dec(s.slice(2))));
  const [a,b]=s.split("."); if(!a||!b) throw new Error("bad");
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64dec(a)},await relayKey(),b64dec(b));
  return JSON.parse(new TextDecoder().decode(pt));
}
const relayStr=(v,n)=>String(v??"").slice(0,n);
/* ---------- chat-sync-v21: encrypted private chat between ALL users ----------
   Every device has an ECDH P-256 keypair; the public key rides in presence.
   A message is AES-GCM encrypted with the ECDH shared secret, so only the
   addressed recipient device/account can read it — other relay readers see
   ciphertext. Email-registered users are addressed by SHA-256(email) so the
   same account is reachable from any phone without exposing the email. */
const CHAT_PRIV_KEY="imc_chat_priv_jwk", CHAT_PUB_KEY="imc_chat_pub_jwk",
      EMAIL_HASH_KEY="imc_email_hash", CHAT_PENDING_KEY="imc_chat_pending";
let chatKeyPairP=null, myEmailHash="";
try{ myEmailHash=localStorage.getItem(EMAIL_HASH_KEY)||""; }catch(e){}
async function sha256Hex(text){
  const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
async function chatIdentityRefresh(){
  const u=me();
  if(u&&u.email&&relayCryptoOk()){
    try{ myEmailHash=await sha256Hex(String(u.email).trim().toLowerCase());
      localStorage.setItem(EMAIL_HASH_KEY,myEmailHash); }catch(e){}
  } else if(!u){ myEmailHash=""; try{ localStorage.removeItem(EMAIL_HASH_KEY); }catch(e){} }
  relayPresenceAt=0; relayPresence(true); flushPendingChat();
  return myIdentityKey();
}
const myIdentityKey=()=>{ const u=me();
  return (u&&myEmailHash)?("e:"+myEmailHash):("d:"+relayDevice()); };
const myAddressKeys=()=>{ const ks=["d:"+relayDevice(),"g:"+guestId()];
  const ik=myIdentityKey(); if(!ks.includes(ik)) ks.push(ik);
  const u=me(); if(u) ks.push("u:"+u.id); return [...new Set(ks)]; };
/* group-chat-v25: one canonical address per person, used everywhere */
const canonicalIdentityKey=other=>!other?"":(other.identityKey
  ||(other.deviceId?("d:"+other.deviceId):other.key||""));
const addressedToMe=d=>!!d&&(myAddressKeys().includes(d.toIdentity)
  ||d.toDevice===relayDevice());
function chatKeyPair(){
  if(chatKeyPairP) return chatKeyPairP;
  chatKeyPairP=(async()=>{
    if(!relayCryptoOk()) return null;
    try{
      const privJwk=JSON.parse(localStorage.getItem(CHAT_PRIV_KEY)||"null");
      const pubJwk=JSON.parse(localStorage.getItem(CHAT_PUB_KEY)||"null");
      if(privJwk&&pubJwk){
        const privateKey=await crypto.subtle.importKey("jwk",privJwk,
          {name:"ECDH",namedCurve:"P-256"},true,["deriveKey","deriveBits"]);
        const publicKey=await crypto.subtle.importKey("jwk",pubJwk,
          {name:"ECDH",namedCurve:"P-256"},true,[]);
        return {privateKey,publicKey,publicJwk:pubJwk};
      }
    }catch(e){}
    const kp=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,
      ["deriveKey","deriveBits"]);
    const privJwk=await crypto.subtle.exportKey("jwk",kp.privateKey);
    const pubJwk=await crypto.subtle.exportKey("jwk",kp.publicKey);
    try{ localStorage.setItem(CHAT_PRIV_KEY,JSON.stringify(privJwk));
      localStorage.setItem(CHAT_PUB_KEY,JSON.stringify(pubJwk)); }catch(e){}
    return {privateKey:kp.privateKey,publicKey:kp.publicKey,publicJwk:pubJwk};
  })();
  return chatKeyPairP;
}
const slimPubJwk=j=>j?{kty:j.kty,crv:j.crv,x:j.x,y:j.y}:null;
async function myPublicJwk(){ const kp=await chatKeyPair().catch(()=>null);
  return kp?slimPubJwk(kp.publicJwk):null; }
async function chatSharedKey(theirPubJwk){
  const kp=await chatKeyPair(); if(!kp||!theirPubJwk) throw new Error("no-key");
  const pub=await crypto.subtle.importKey("jwk",theirPubJwk,
    {name:"ECDH",namedCurve:"P-256"},false,[]);
  return crypto.subtle.deriveKey({name:"ECDH",public:pub},kp.privateKey,
    {name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function chatEncryptFor(theirPubJwk,text){
  const key=await chatSharedKey(theirPubJwk);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,
    new TextEncoder().encode(text));
  return {iv:b64enc(iv),cipher:b64enc(ct)};
}
async function chatDecryptFrom(senderPubJwk,ivB64,cipherB64){
  const key=await chatSharedKey(senderPubJwk);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64dec(ivB64)},key,b64dec(cipherB64));
  return new TextDecoder().decode(pt);
}
const recipientAddress=other=>({
  toIdentity:canonicalIdentityKey(other),
  toDevice:other.deviceId||relayDeviceOfKey(other.key)||""});
function pendingChat(){ try{ return JSON.parse(localStorage.getItem(CHAT_PENDING_KEY)||"[]"); }catch(e){ return []; } }
function savePendingChat(list){ try{ localStorage.setItem(CHAT_PENDING_KEY,
  JSON.stringify(list.slice(-50))); }catch(e){} }
/* chat-fix-v22: never lose an addressed chat event. Events that arrive
   before identity/key is ready, or fail decrypt (stale key), are kept and
   retried; recipients ack delivery; senders resend unacked messages. */
const CHAT_RETRY_KEY="imc_chat_retry";
function chatRetryList(){ try{ return JSON.parse(localStorage.getItem(CHAT_RETRY_KEY)||"[]"); }catch(e){ return []; } }
function saveChatRetry(list){ try{ localStorage.setItem(CHAT_RETRY_KEY,JSON.stringify(list.slice(-30))); }catch(e){} }
function queueChatRetry(ev){
  const list=chatRetryList().filter(x=>x.eventId!==ev.eventId);
  list.push(ev); saveChatRetry(list);
}
let chatRetryBusy=false;
async function retryChatEvents(){
  if(chatRetryBusy||!relayEnabled()) return; chatRetryBusy=true;
  try{ const list=chatRetryList(); if(!list.length) return;
    const rest=[];
    for(const ev of list){
      const ok=await relayMergeChat(ev).catch(()=>false);
      if(!ok&&!(db.messages||[]).some(m=>m.relayId===(ev.data||{}).msgId)) rest.push(ev);
    }
    saveChatRetry(rest);
  } finally{ chatRetryBusy=false; }
}
function relayPublishChatAck(other,msgId){
  if(!relayEnabled()||!other||!msgId) return;
  relayPublish("chat_ack",{...recipientAddress(other),
    fromIdentity:myIdentityKey(),fromName:relayStr(myDisplayName(),60),msgIds:[msgId]});
}
let chatResendAt=0;
async function resendUnackedChat(){
  const now=Date.now(); if(now-chatResendAt<60000||!relayEnabled()) return;
  chatResendAt=now;
  const mine=myKey();
  const unacked=(db.messages||[]).filter(m=>m.from===mine&&m.relayId&&!m.delivered
    &&!m.readByRecipient&&now-new Date(m.at).getTime()<24*3600*1000).slice(-20);
  for(const m of unacked){
    const other=identityByKey(m.to);
    if(other) await relayPublishChat(other,m).catch(()=>false);
  }
}
let presenceRequestAt=0;
function requestPresence(other){
  const now=Date.now(); if(now-presenceRequestAt<20000) return; presenceRequestAt=now;
  relayPublish("presence_request",{...recipientAddress(other),fromName:relayStr(myDisplayName(),60)});
}
async function relayPublishChat(other,msg){
  /* group-chat-v25: same proven envelope as posts. No ECDH key-waiting:
     publish immediately to all relays; recipient filters by identity. */
  if(!relayEnabled()||!other||!msg) return false;
  if(isBlockedBetween(myKey(),other.key)) return false;
  relayPublish("chat",{id:msg.relayId,msgId:msg.relayId,
    fromIdentity:myIdentityKey(),fromName:relayStr(myDisplayName(),60),
    toIdentity:canonicalIdentityKey(other),toName:relayStr(other.name,60),
    toDevice:other.deviceId||relayDeviceOfKey(other.key)||"",
    text:relayStr(msg.text,1000),ts:msg.at,at:msg.at,
    emailRegistered:!!me(),role:me()?me().role:"guest"});
  msg.pendingSync=false; save(); return true;
}
async function flushPendingChat(){
  const q=pendingChat(); if(!q.length||!relayEnabled()) return;
  const rest=[];
  for(const item of q){
    const other=identityByKey(item.otherKey);
    const msg=(db.messages||[]).find(m=>m.relayId===item.msgId);
    if(!other||!msg) continue;
    const ok=await relayPublishChat(other,msg); if(!ok) rest.push(item);
  }
  savePendingChat(rest);
}
function relayPublishChatRead(other,msgIds){
  if(!relayEnabled()||!other||!msgIds.length) return;
  relayPublish("chat_read",{...recipientAddress(other),
    fromIdentity:myIdentityKey(),fromName:relayStr(myDisplayName(),60),
    msgIds:msgIds.slice(0,50)});
}
async function relayMergeChat(ev){
  const d=ev.data||{}; d.msgId=d.msgId||d.id;
  if(ev.deviceId===relayDevice()||!addressedToMe(d)||!d.msgId) return false;
  if((db.messages||[]).some(m=>m.relayId===d.msgId)){
    const s0=guestRecordFor(ev.deviceId,d.fromIdentity);
    if(s0) relayPublishChatAck(identityByKey("g:"+s0.id),d.msgId);
    return true; }
  relayUpsertMember({deviceId:ev.deviceId,at:ev.at,data:{name:d.fromName,
    role:d.role||"guest",lastSeen:ev.at,identityKey:d.fromIdentity,
    emailRegistered:!!d.emailRegistered,publicKey:d.senderPublicKey}});
  const sender=guestRecordFor(ev.deviceId,d.fromIdentity);
  const senderKey=sender?("g:"+sender.id):("g:relay_"+String(ev.deviceId).replace(/[^A-Za-z0-9_-]/g,"").slice(0,40));
  if(isBlockedBetween(myKey(),senderKey)) return false;
  let text=typeof d.text==="string"?d.text:"";
  if(!text&&d.cipher){ try{ text=await chatDecryptFrom(d.senderPublicKey,d.iv,d.cipher); }
    catch(e){ queueChatRetry(ev); return false; } }
  text=relayStr(text,1000); if(!text) return false;
  const inThread=route==="chat"&&routeArg===senderKey;
  db.messages.push({id:++db.seq.message,relayId:d.msgId,from:senderKey,to:myKey(),
    text,at:d.ts||d.at||ev.at,read:inThread});
  save();
  relayPublishChatAck(identityByKey(senderKey),d.msgId);
  notifyKey(myKey(),L(`رسالة جديدة من ${relayStr(d.fromName,60)||"مستخدم النادي"}`,
      `Nouveau message de ${relayStr(d.fromName,60)||"un utilisateur"}`),
    text.slice(0,140),{chatFrom:senderKey,dedupeKey:"chat:"+d.msgId});
  renderNav();
  const ae=document.activeElement;
  const typing=ae&&["INPUT","TEXTAREA","SELECT"].includes(ae.tagName)&&ae.value;
  if(!typing) render();
  return true;
}
function guestRecordFor(deviceId,identityKey){
  return (db.guests||[]).find(g=>(identityKey&&g.identityKey===identityKey)
    ||g.deviceId===deviceId||g.id==="relay_"+String(deviceId||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40))||null;
}

function relaySaveOutbox(){ try{ localStorage.setItem("imc_relay_outbox",
  JSON.stringify(relayQueue.slice(-60))); }catch(e){} }
function relayPublish(type,data){
  if(!relayEnabled()) return;
  relayQueue.push({v:1,type,eventId:uid()+uid(),deviceId:relayDevice(),
    at:new Date().toISOString(),data,tries:0});
  relaySaveOutbox(); relayFlush();
}
async function relaySendHttp(base,body){
  const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),10000);
  try{ const res=await fetch(base+"/"+RELAY_TOPIC,{method:"POST",body,signal:ctl.signal});
    if(!res.ok) throw new Error("relay "+res.status); return true;
  } finally{ clearTimeout(t); }
}
async function relayFlush(){
  if(relayBusy||!relayQueue.length||!relayEnabled()) return; relayBusy=true;
  try{ while(relayQueue.length){
    const ev=relayQueue[0]; let body;
    try{ body=await relayEncrypt(ev); }catch(e){ body="p."+b64enc(new TextEncoder().encode(JSON.stringify(ev))); }
    if(body.length>3900){ relayQueue.shift(); relaySaveOutbox(); continue; }
    const results=await Promise.allSettled(RELAY_HTTP.map(b=>relaySendHttp(b,body)));
    const mqttOk=relayMqttPublish(body);
    relayOkCount=results.filter(r=>r.status==="fulfilled").length+(mqttOk?1:0);
    if(results.some(r=>r.status==="fulfilled")||mqttOk){
      relaySeen.add(ev.eventId); relayQueue.shift(); relayOnline=true; relayLastSync=Date.now();
    } else {
      ev.tries=(ev.tries||0)+1; relayOnline=false;
      relayQueue.shift();
      /* regression-fix-v26: a failing head event must not block posts/chat
         behind it — rotate it to the back, drop after 12 tries */
      if(ev.tries<12) relayQueue.push(ev);
      if(relayQueue.length&&relayQueue.every(x=>(x.tries||0)>=1)) break;
    }
    relaySaveOutbox();
  } }catch(e){ relayOnline=false; }
  finally{ relayBusy=false; relaySaveSeen(); relaySaveOutbox(); updateServerIndicator(); }
}
function relaySaveSeen(){ try{ localStorage.setItem("imc_relay_seen",
  JSON.stringify([...relaySeen].slice(-800))); }catch(e){} }
/* --- minimal MQTT 3.1.1 client over WebSocket (live relay, no library) --- */
function mqttPacket(type,payload){ let len=payload.length; const h=[type];
  do{ let d=len%128; len>>=7; if(len) d|=128; h.push(d); }while(len);
  return new Uint8Array([...h,...payload]); }
function mqttStr(s){ const b=new TextEncoder().encode(s); return [b.length>>8,b.length&255,...b]; }
function relayMqttPublish(body){
  if(!relayMqtt||relayMqtt.readyState!==1||!relayMqttReady) return false;
  try{ relayMqtt.send(mqttPacket(0x30,[...mqttStr(RELAY_MQTT_TOPIC),
    ...new TextEncoder().encode(body)])); return true; }catch(e){ return false; }
}
function relayMqttConnect(){
  if(!relayEnabled()||relayMqtt||typeof WebSocket==="undefined") return;
  let ws; try{ ws=new WebSocket(RELAY_MQTT_URL,"mqtt"); }catch(e){ return; }
  relayMqtt=ws; ws.binaryType="arraybuffer";
  ws.onopen=()=>{ try{ ws.send(mqttPacket(0x10,[...mqttStr("MQTT"),4,2,0,60,
    ...mqttStr("imc-"+relayDevice().slice(0,24)+"-"+Date.now().toString(36))])); }catch(e){} };
  ws.onmessage=async e=>{
    const b=new Uint8Array(e.data); if(!b.length) return;
    if(b[0]===0x20){ try{ ws.send(mqttPacket(0x82,[0,1,...mqttStr(RELAY_MQTT_TOPIC),0])); }catch(err){} }
    else if(b[0]===0x90){ relayMqttReady=true; relayOnline=true; relayLastSync=Date.now();
      updateServerIndicator(); relayFlush(); }
    else if((b[0]&0xf0)===0x30){
      let i=1; while(i<b.length&&(b[i]&128)) i++; i++;
      const tlen=(b[i]<<8)|b[i+1]; const payload=b.subarray(i+2+tlen);
      try{ const ev=await relayDecrypt(new TextDecoder().decode(payload));
        if(relayMerge(ev)){ relayLastSync=Date.now(); render(); } }catch(err){}
    }
  };
  const retry=()=>{ if(relayMqtt===ws){ relayMqtt=null; relayMqttReady=false;
    setTimeout(relayMqttConnect,20000); } };
  ws.onclose=retry; ws.onerror=()=>{ try{ ws.close(); }catch(e){} };
  setInterval(()=>{ if(ws.readyState===1){ try{ ws.send(new Uint8Array([0xc0,0])); }catch(e){} } },45000);
}
async function relayPresence(force){
  if(!relayEnabled()) return;
  const now=Date.now(); if(!force&&now-relayPresenceAt<150*1000) return;
  relayPresenceAt=now; const u=me();
  const named=!!u||savedGuestName().length>=2;
  if(u&&u.email&&!myEmailHash) await chatIdentityRefresh().catch(()=>{});
  relayPublish("member_presence",{name:relayStr(relayName(),60),
    role:u?u.role:"guest",emailRegistered:!!u,identityKey:myIdentityKey(),
    gender:u?(u.gender||""):(storedColorTheme()==="pink"?"female":storedColorTheme()==="green"?"male":""),
    wilaya:u?relayStr(u.wilaya||"",60):"",
    installed:isInstalledApp(),anonymous:!named,
    lastSeen:new Date().toISOString()});
}
const relayPostData=p=>({relayId:p.relayId||(p.relayId="rp_"+uid()+uid()),
  title:relayStr(p.title,160),body:relayStr(p.body,1500),
  image:(p.image&&p.image.startsWith("https://"))?relayStr(p.image,600):"",
  authorName:relayStr(postAuthor(p),60),createdAt:p.createdAt,updatedAt:p.updatedAt||null});
const relayPublishPost=p=>{ if(p) relayPublish("post_created",relayPostData(p)); save(); };
const relayPublishPostDelete=p=>{ if(p&&p.relayId) relayPublish("post_deleted",{relayId:p.relayId}); };
function relayPublishComment(kind,item,c){
  if(!item||!c) return;
  if(!item.relayId) item.relayId=(kind==="post"?"rp_":"ri_")+uid()+uid();
  if(!c.relayId) c.relayId="rc_"+uid()+uid();
  save();
  relayPublish("comment",{kind,itemRelayId:item.relayId,relayId:c.relayId,
    text:relayStr(c.text,1000),authorName:relayStr(commentAuthor(c),60),at:c.at});
}
function relayPublishReaction(kind,item){
  if(!item) return;
  if(!item.relayId) item.relayId=(kind==="post"?"rp_":"ri_")+uid()+uid();
  save();
  relayPublish("reaction",{kind,itemRelayId:item.relayId,
    actor:relayDevice(),value:myReaction(item),authorName:relayStr(myDisplayName(),60)});
}
const relayPublishInitiative=i=>{ if(!i) return;
  if(!i.relayId) i.relayId="ri_"+uid()+uid(); save();
  relayPublish("initiative_created",{relayId:i.relayId,title:relayStr(i.title,160),
    category:relayStr(i.category,40),description:relayStr(i.description,1200),
    goals:relayStr(i.goals||"",600),location:relayStr(i.location||"",160),
    authorName:relayStr(initiativeAuthor(i),60),createdAt:i.createdAt}); };
function relayUpsertMember(ev){
  const d=ev.data||{};
  let name=relayStr(d.name,60).trim();
  if(name.length<2) name=anonDisplayName(ev.deviceId);
  if(ev.deviceId===relayDevice()) return false;
  if(d.identityKey&&myAddressKeys().includes(d.identityKey)) return false; /* me on another phone */
  const gid="relay_"+String(ev.deviceId).replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
  let g=guestRecordFor(ev.deviceId,d.identityKey);
  const emailReg=!!d.emailRegistered||["member","admin"].includes(d.role);
  if(!g){ g={id:gid,name,createdAt:ev.at,lastSeen:d.lastSeen||ev.at,
    relayRole:d.role||"guest",gender:d.gender||"",wilaya:d.wilaya||"",
    installed:!!d.installed,anonymous:!!d.anonymous,deviceId:ev.deviceId,
    identityKey:d.identityKey||"",emailRegistered:emailReg,publicKey:d.publicKey||null};
    db.guests.push(g);
    if(g.publicKey) setTimeout(flushPendingChat,300);
    return true; }
  /* same identity (device or email account): name/keys upgrade in place */
  g.name=name; g.lastSeen=d.lastSeen||ev.at; g.relayRole=d.role||g.relayRole;
  g.gender=d.gender||g.gender; g.wilaya=d.wilaya||g.wilaya;
  g.deviceId=ev.deviceId||g.deviceId;
  if(d.identityKey) g.identityKey=d.identityKey;
  if(emailReg) g.emailRegistered=true;
  if(d.publicKey&&JSON.stringify(d.publicKey)!==JSON.stringify(g.publicKey)){
    g.publicKey=d.publicKey; setTimeout(flushPendingChat,300); }
  if(d.installed) g.installed=true;
  g.anonymous=!!d.anonymous;
  /* chat-fix-v22: merge duplicate records of same email identity/device */
  if(g.identityKey||g.deviceId){
    const dups=(db.guests||[]).filter(x=>x!==g&&((g.identityKey&&x.identityKey===g.identityKey)
      ||(g.deviceId&&x.deviceId===g.deviceId)));
    for(const dup of dups){
      const oldKey="g:"+dup.id, newKey="g:"+g.id;
      (db.messages||[]).forEach(m=>{ if(m.from===oldKey)m.from=newKey; if(m.to===oldKey)m.to=newKey; });
      (db.friendRequests||[]).forEach(r=>{ if(r.from===oldKey)r.from=newKey; if(r.to===oldKey)r.to=newKey;
        if(r.fromKey===oldKey)r.fromKey=newKey; if(r.toKey===oldKey)r.toKey=newKey; });
      if(!g.publicKey&&dup.publicKey) g.publicKey=dup.publicKey;
    }
    if(dups.length) db.guests=db.guests.filter(x=>!dups.includes(x));
  }
  return true;
}
function relayMerge(ev){
  if(!ev||ev.v!==1||!ev.eventId||relaySeen.has(ev.eventId)) return false;
  /* regression-fix-v26: mark seen only AFTER successful handling (below),
     and never let one bad event throw into the poll loop */
  try{ return relayMergeInner(ev); }
  catch(e){ console.error("relayMerge",ev.type,e); return false; }
  finally{ relaySeen.add(ev.eventId); relaySaveSeen(); }
}
function relayMergeInner(ev){
  const d=ev.data||{}; let changed=false;
  const authorKey="g:relay_"+String(ev.deviceId||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
  if(ev.type==="member_presence"){ changed=relayUpsertMember(ev); }
  else if(ev.type==="post_created"){
    if(!d.relayId||!relayStr(d.body,4000)) return false;
    relayUpsertMember({deviceId:ev.deviceId,at:ev.at,data:{name:d.authorName,lastSeen:ev.at}});
    let p=db.memberPosts.find(x=>x.relayId===d.relayId);
    if(p){ if(ev.deviceId!==relayDevice()){ p.title=relayStr(d.title,160);
      p.body=relayStr(d.body,4000); p.updatedAt=d.updatedAt||p.updatedAt; changed=true; } }
    else if(ev.deviceId!==relayDevice()){
      p={id:++db.seq.memberPost,relayId:d.relayId,authorId:null,authorKey,
        guestName:relayStr(d.authorName,60)||"زائر",title:relayStr(d.title,160),
        body:relayStr(d.body,4000),
        image:(d.image&&String(d.image).startsWith("https://"))?relayStr(d.image,600):"",
        createdAt:d.createdAt||ev.at,updatedAt:d.updatedAt||null,likes:[],reactions:{},comments:[]};
      db.memberPosts.push(p); changed=true;
      toast("منشور جديد من "+p.guestName);
    }
  }
  else if(ev.type==="post_deleted"){
    const before=db.memberPosts.length;
    db.memberPosts=db.memberPosts.filter(x=>x.relayId!==d.relayId);
    changed=db.memberPosts.length!==before;
  }
  else if(ev.type==="initiative_created"){
    if(!d.relayId||!relayStr(d.title,160)) return false;
    relayUpsertMember({deviceId:ev.deviceId,at:ev.at,data:{name:d.authorName,lastSeen:ev.at}});
    if(!db.initiatives.some(x=>x.relayId===d.relayId)&&ev.deviceId!==relayDevice()){
      db.initiatives.push({id:++db.seq.initiative,relayId:d.relayId,
        title:relayStr(d.title,160),category:relayStr(d.category,40)||"تطوعية",
        description:relayStr(d.description,4000),goals:relayStr(d.goals,2000),
        location:relayStr(d.location,160),status:"approved",progress:0,beneficiaries:0,
        team:[],updates:[],results:"",createdBy:null,authorKey,
        guestName:relayStr(d.authorName,60)||"زائر",likes:[],reactions:{},comments:[],
        createdAt:d.createdAt||ev.at,updatedAt:null});
      changed=true; toast("مبادرة جديدة من "+relayStr(d.authorName,60));
    }
  }
  else if(ev.type==="comment"){
    const item=d.kind==="post"?db.memberPosts.find(x=>x.relayId===d.itemRelayId)
      :db.initiatives.find(x=>x.relayId===d.itemRelayId);
    if(item&&d.relayId&&relayStr(d.text,1000)
       &&!(item.comments||[]).some(c=>c.relayId===d.relayId)
       &&ev.deviceId!==relayDevice()){
      relayUpsertMember({deviceId:ev.deviceId,at:ev.at,data:{name:d.authorName,lastSeen:ev.at}});
      notifyInteraction(d.kind,item,"comment",relayStr(d.authorName,60)||"زائر",relayStr(d.text,1000),ev.eventId);
      item.comments=item.comments||[];
      item.comments.push({id:++db.seq.comment,relayId:d.relayId,userId:null,authorKey,
        guestName:relayStr(d.authorName,60)||"زائر",text:relayStr(d.text,1000),at:d.at||ev.at});
      changed=true;
    }
  }
  else if(ev.type==="reaction"){
    const item=d.kind==="post"?db.memberPosts.find(x=>x.relayId===d.itemRelayId)
      :db.initiatives.find(x=>x.relayId===d.itemRelayId);
    if(item&&ev.deviceId!==relayDevice()){
      normalizeReactions(item);
      const actor="relay:"+String(d.actor||ev.deviceId).slice(0,60);
      if(["like","love","support"].includes(d.value)){
        if(item.reactions[actor]!==d.value)
          notifyInteraction(d.kind,item,"reaction",relayStr(d.authorName,60)||"مستخدم النادي",reactionLabel(d.value),ev.eventId);
        item.reactions[actor]=d.value;
      }
      else delete item.reactions[actor];
      normalizeReactions(item); changed=true;
    }
  }
  else if(ev.type==="chat"||ev.type==="chat_message"){
    if(ev.deviceId!==relayDevice()){
      if(addressedToMe(d)){ relayMergeChat(ev); changed=true; }
      else queueChatRetry(ev); /* identity hash may not be ready yet */
    }
  }
  else if(ev.type==="chat_ack"){
    if(addressedToMe(d)&&ev.deviceId!==relayDevice()&&Array.isArray(d.msgIds)){
      (db.messages||[]).forEach(m=>{ if(d.msgIds.includes(m.relayId)&&m.from===myKey()){
        m.delivered=true; m.pendingSync=false; changed=true; } });
    }
  }
  else if(ev.type==="chat_read"){
    if(addressedToMe(d)&&ev.deviceId!==relayDevice()&&Array.isArray(d.msgIds)){
      (db.messages||[]).forEach(m=>{ if(d.msgIds.includes(m.relayId)&&m.from===myKey()){
        m.readByRecipient=true; changed=true; } });
    }
  }
  else if(ev.type==="presence_request"){
    if(addressedToMe(d)&&ev.deviceId!==relayDevice()){ relayPresenceAt=0; relayPresence(true); }
  }

  else if(ev.type==="group_event"){
    const gd=d.group||{};
    if(gd.relayId&&ev.deviceId!==relayDevice()){
      const members=Array.isArray(gd.members)?gd.members.slice(0,100)
        .map(m=>({key:relayStr(m.key,80),identityKey:relayStr(m.identityKey,120),name:relayStr(m.name,60)}))
        .filter(m=>m.identityKey):[];
      const mine=myAddressKeys();
      const iAmMember=members.some(m=>mine.includes(m.identityKey));
      let g=groupById(gd.relayId);
      if(iAmMember){
        if(!g){ g={id:++db.seq.group,relayId:gd.relayId,name:relayStr(gd.name,80)||"مجموعة",
          creatorKey:gd.creatorKey||"",creatorIdentity:gd.creatorIdentity||"",
          creatorName:relayStr(gd.creatorName,60),members,
          createdAt:gd.createdAt||ev.at,updatedAt:gd.updatedAt||ev.at,left:false};
          db.groups.push(g); changed=true;
          notifyKey(myKey(),L("أُضفت إلى مجموعة","Ajouté à un groupe"),
            L(`${relayStr(d.actorName,60)||"مستخدم النادي"} أضافك إلى مجموعة «${g.name}».`,
              `Vous avez été ajouté au groupe « ${g.name} ».`),
            {groupId:g.relayId,dedupeKey:"ev:"+ev.eventId});
        } else if(new Date(gd.updatedAt||ev.at)>=new Date(g.updatedAt||0)){
          g.name=relayStr(gd.name,80)||g.name; g.members=members;
          g.creatorKey=gd.creatorKey||g.creatorKey;
          g.creatorIdentity=gd.creatorIdentity||g.creatorIdentity;
          g.creatorName=relayStr(gd.creatorName,60)||g.creatorName;
          g.updatedAt=gd.updatedAt||ev.at; g.left=false; changed=true;
        }
      } else if(g&&isGroupMember(g)&&(d.action==="remove"||d.action==="leave"||d.action==="add")){
        /* I was removed (or group changed without me): drop membership */
        if(d.action==="remove"){ g.left=true; g.members=members; g.updatedAt=gd.updatedAt||ev.at; changed=true;
          toast(L("أُزيلت من مجموعة «"+g.name+"».","Vous avez été retiré du groupe.")); }
      }
    }
  }
  else if(ev.type==="group_message"){
    if(ev.deviceId!==relayDevice()&&d.groupId&&d.msgId&&relayStr(d.text,1000)){
      const mine=myAddressKeys();
      const addressed=Array.isArray(d.members)&&d.members.some(k=>mine.includes(k));
      let g=groupById(d.groupId);
      if(addressed||(g&&isGroupMember(g))){
        if(!g){ g={id:++db.seq.group,relayId:d.groupId,name:relayStr(d.groupName,80)||"مجموعة",
          creatorKey:"",creatorIdentity:"",creatorName:"",
          members:(d.members||[]).map(k=>({key:"",identityKey:k,name:k===d.fromIdentity?relayStr(d.fromName,60):""})),
          createdAt:ev.at,updatedAt:ev.at,left:false};
          db.groups.push(g); }
        if(!(db.groupMessages||[]).some(m=>m.relayId===d.msgId)){
          const inThread=route==="groupchat"&&routeArg===g.relayId;
          db.groupMessages.push({id:++db.seq.groupMessage,relayId:d.msgId,groupId:g.relayId,
            from:d.fromIdentity,fromName:relayStr(d.fromName,60)||"مستخدم النادي",
            text:relayStr(d.text,1000),at:d.ts||ev.at,read:inThread,mine:false});
          changed=true;
          notifyKey(myKey(),L(`رسالة في مجموعة «${g.name}»`,`Message dans le groupe « ${g.name} »`),
            `${relayStr(d.fromName,60)}: ${relayStr(d.text,120)}`,
            {groupId:g.relayId,dedupeKey:"gm:"+d.msgId});
        }
      }
    }
  }
  else if(ev.type==="friend_event"){
    /* only the addressed device applies it; others ignore */
    if(addressedToMe(d)&&ev.deviceId!==relayDevice()){
      relayUpsertMember({deviceId:ev.deviceId,at:ev.at,data:{name:d.fromName,lastSeen:ev.at,
        identityKey:d.fromIdentity,emailRegistered:!!d.emailRegistered,role:d.role||"guest"}});
      const senderRec=guestRecordFor(ev.deviceId,d.fromIdentity);
      const otherKey=senderRec?("g:"+senderRec.id):authorKey, mine=myKey();
      const existing=friendReq(mine,otherKey);
      if(d.action==="request"){
        if(!existing&&!isBlockedBetween(mine,otherKey)){
          db.friendRequests.push({id:++db.seq.friendRequest,from:otherKey,to:mine,
            fromKey:otherKey,toKey:mine,status:"pending",
            createdAt:ev.at,updatedAt:ev.at});
          notifyKey(mine,L("طلب صداقة جديد","Nouvelle demande d'ami"),
            L(`${relayStr(d.fromName,60)||"مستخدم النادي"} أرسل لك طلب صداقة.`,
              `${relayStr(d.fromName,60)||"Un utilisateur"} vous a envoyé une demande d'ami.`),
            {friendFrom:otherKey,dedupeKey:"ev:"+ev.eventId});
          changed=true;
        } else if(existing&&existing.status==="pending"&&reqFrom(existing)===mine){
          existing.status="accepted"; existing.updatedAt=ev.at; changed=true;
        }
      } else if(d.action==="accept"){
        if(existing&&existing.status==="pending"&&reqFrom(existing)===mine){
          existing.status="accepted"; existing.updatedAt=ev.at;
          notifyKey(mine,L("قُبل طلب صداقتك","Demande d'ami acceptée"),
            L(`${relayStr(d.fromName,60)||"مستخدم النادي"} قبل طلب صداقتك — أصبحتما صديقين.`,
              `${relayStr(d.fromName,60)||"Un utilisateur"} a accepté votre demande.`),
            {friendFrom:otherKey,dedupeKey:"ev:"+ev.eventId});
          changed=true;
        }
      } else if(["decline","cancel","remove"].includes(d.action)){
        if(existing){ db.friendRequests=db.friendRequests.filter(x=>x.id!==existing.id); changed=true; }
      }
    }
  }
  if(changed) save();
  relaySaveSeen();
  return changed;
}
async function relayPollOne(base){
  const since=relayLastPoll?Math.max(0,relayLastPoll-120):"12h";
  const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),12000);
  try{
    const res=await fetch(base+"/"+RELAY_TOPIC+"/json?poll=1&since="+since,{signal:ctl.signal});
    if(!res.ok) throw new Error("relay "+res.status);
    const text=await res.text(); let changed=false, maxT=relayLastPoll;
    for(const line of text.split("\n")){ if(!line.trim()) continue;
      let msg; try{ msg=JSON.parse(line); }catch(e){ continue; }
      if(msg.event!=="message"||!msg.message) continue;
      if(msg.time) maxT=Math.max(maxT,msg.time);
      try{ const ev=await relayDecrypt(msg.message);
        if(relayMerge(ev)) changed=true; }catch(e){}
    }
    return {ok:true,changed,maxT};
  } finally{ clearTimeout(t); }
}
let relayPollAttemptAt=0;
async function relayPoll(){
  if(!relayEnabled()) return false;
  relayPollAttemptAt=Date.now();
  try{ return await relayPollInner(); }
  catch(e){ console.error("relayPoll",e); relayOnline=false; updateServerIndicator(); return false; }
}
async function relayPollInner(){
  const results=await Promise.allSettled(RELAY_HTTP.map(relayPollOne));
  const ok=results.filter(r=>r.status==="fulfilled").map(r=>r.value);
  relayOkCount=ok.length+(relayMqttReady?1:0);
  if(!ok.length&&!relayMqttReady){ relayOnline=false; updateServerIndicator(); return false; }
  relayOnline=true; relayLastSync=Date.now();
  relayLastPoll=Math.max(relayLastPoll,...ok.map(r=>r.maxT||0))||Math.floor(Date.now()/1000);
  updateServerIndicator();
  const changed=ok.some(r=>r.changed);
  const ae=document.activeElement;
  const typing=ae&&["INPUT","TEXTAREA","SELECT"].includes(ae.tagName)&&ae.value;
  if(changed&&!typing) render(); else if(changed) renderNav();
  return true;
}
function relayRebroadcastMine(){
  /* posts published before the relay worked / older than relay cache:
     re-send my recent posts so every user sees them (throttled 6h). */
  try{ const last=+localStorage.getItem("imc_relay_rebroadcast")||0;
    if(Date.now()-last<6*3600*1000) return;
    localStorage.setItem("imc_relay_rebroadcast",String(Date.now())); }catch(e){}
  const mine=db.memberPosts.filter(p=>itemAuthorKey(p)===myKey()
    ||(me()&&p.authorId===me().id))
    .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,10);
  mine.forEach(p=>relayPublishPost(p));
}
async function relayResyncNow(){
  toast(L("جارٍ إعادة المزامنة…","Resynchronisation…"));
  relayPresence(true); relayRebroadcastMine();
  const ok=await relayPoll(); await relayFlush();
  toast(ok||relayOnline?L("تمت المزامنة — المنشورات والأعضاء محدّثون الآن.","Synchronisation terminée.")
    :L("تعذّرت المزامنة — تحقق من الاتصال وستعيد المحاولة تلقائيًا.","Échec — nouvel essai automatique."));
  render();
}
async function startRelaySync(){
  if(!relayEnabled()) return;
  /* regression-fix-v26 self-heal (once): events lost by older versions
     (marked seen before merge / poisoned outbox) are re-fetched from the
     relay cache and re-merged; dedupe by relayId prevents duplicates */
  try{ if(localStorage.getItem("imc_selfheal_v26")!=="1"){
    localStorage.setItem("imc_selfheal_v26","1");
    relaySeen.clear(); relaySaveSeen(); relayLastPoll=0;
    localStorage.removeItem("imc_relay_rebroadcast");
    relayQueue=relayQueue.filter(ev=>ev&&ev.type&&ev.data); relaySaveOutbox();
  } }catch(e){}
  relayMqttConnect();
  /* watchdog: if the poll loop ever dies, restart sync automatically */
  setInterval(()=>{ if(!document.hidden&&Date.now()-relayPollAttemptAt>45000){
    relayPoll(); relayFlush(); if(!relayMqtt) relayMqttConnect(); } },30000);
  await chatIdentityRefresh().catch(()=>{}); /* identity+key ready BEFORE polling */
  relayPresence(true);
  relayPoll().then(()=>{ relayRebroadcastMine(); relayFlush(); flushPendingChat(); retryChatEvents(); resendUnackedChat(); });
  const relayLoop=()=>{ if(!document.hidden){ relayPoll(); relayPresence(false); relayFlush(); flushPendingChat(); retryChatEvents(); resendUnackedChat(); }
    setTimeout(relayLoop,(route==="chat"||route==="groupchat"||route==="messages")?5000:15000); };
  setTimeout(relayLoop,5000);
  window.addEventListener("focus",()=>{ relayPoll(); relayPresence(false); relayFlush(); resendUnackedChat(); });
  window.addEventListener("online",()=>{ relayMqttConnect(); relayPoll(); relayFlush(); });
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden){ relayPoll(); relayPresence(false); relayFlush(); } });
}
window.__imcRelay={merge:relayMerge,encrypt:relayEncrypt,decrypt:relayDecrypt,anonName:anonDisplayName,installed:isInstalledApp,myName:myDisplayName,
  publish:relayPublish,presence:relayPresence,topic:RELAY_TOPIC,poll:relayPoll,flush:relayFlush,resync:relayResyncNow,queue:()=>relayQueue,online:()=>relayOnline};
window.__imcChat={keyPair:chatKeyPair,myPublicJwk,identityRefresh:chatIdentityRefresh,
  myIdentityKey,addressedToMe,encryptFor:chatEncryptFor,decryptFrom:chatDecryptFrom,
  publishChat:relayPublishChat,mergeChat:relayMergeChat,flushPending:flushPendingChat,
  pending:pendingChat,send:sendChatMessage,viewPeople,viewMessages,viewChatThread,
  identities:allIdentities,db:()=>db,save};
window.__imcGroup={createGroup,addGroupMembers,sendGroupMessage,viewMessages,viewGroupThread,myGroups,groupById,openGroupCreate};
window.__imcSocial={myKey,relationOf,friendButtons,sendFriendRequest,acceptFriendRequest,
  pendingIncomingCount,unreadNotifCount,notifyInteraction,friendsOfKey,viewPeople,viewNotifications,searchAll,go,relationOf};

/* ---------- Init ---------- */
document.querySelectorAll(".logo-img").forEach(img=>img.src=window.IMC_LOGO);
document.getElementById("favicon").href=window.IMC_LOGO;
applyLang(); applyTheme(storedTheme() || (systemPrefersDark() ? "dark" : "light"), false);
applyColorTheme(); render(); refreshInstallBtn(); startServerSync(); startRelaySync(); weatherRefresh();
document.getElementById("localModeClose")?.addEventListener("click",()=>{
  try{ localStorage.setItem("imc_local_banner_dismissed",String(Date.now())); }catch(e){}
  updateLocalModeBanner();
});
setTimeout(()=>document.getElementById("splash").classList.add("done"),1600);
document.getElementById("splash").addEventListener("click",e=>e.currentTarget.classList.add("done"));
