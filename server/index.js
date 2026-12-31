"use strict";
/* central-backend-v13 — Impact Makers Club central server.
   Node >= 20, zero npm dependencies (node:http + node:crypto + JSON file store).
   Env: PORT, JWT_SECRET (required in production), DATA_DIR, CORS_ORIGIN.
   Data is persisted to $DATA_DIR/db.json with atomic writes. On free hosts
   with ephemeral disks this resets on redeploy — see docs/DEPLOY_AR.md. */
const http = require("node:http");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const PORT = +(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const SECRET = process.env.JWT_SECRET || "dev-only-change-me";
if (!process.env.JWT_SECRET) console.warn("[warn] JWT_SECRET not set — using dev fallback. Set it in production!");
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

/* ---------------- store ---------------- */
function seed() {
  return {
    seq: { user: 0, post: 0, initiative: 2, comment: 0, message: 0, friendRequest: 0, notification: 0, news: 2, activity: 3, media: 0 },
    users: [], guests: [], memberPosts: [], messages: [], friendRequests: [], blocks: [], notifications: [],
    initiatives: [
      { id: 1, title: "مبادرة «أثر في حيّي»", category: "تطوعية", status: "approved", progress: 0, beneficiaries: 0, location: "أحياء الأعضاء المشاركين", team: [], updates: [], createdBy: null, authorKey: null, guestName: "", reactions: {}, comments: [], createdAt: "2026-12-31T11:12:00.000Z", description: "مبادرة مفتوحة تستقبل أفكار الأعضاء لتحسين أحيائهم: تنظيف وتشجير، صيانة مرافق، دعم كبار السن، أو أي فكرة صغيرة بأثر كبير.", goals: "• جمع أفكار الأعضاء وتصنيفها حسب الحي والحاجة\n• اختيار أولى المشاريع القابلة للتنفيذ\n• تشكيل فرق عمل ميدانية وتوثيق النتائج بالصور", results: "" },
      { id: 2, title: "مبادرة دعم التلاميذ ومرافقتهم دراسيًا", category: "اجتماعية", status: "approved", progress: 0, beneficiaries: 0, location: "يُعلن مكان الحصص قريبًا", team: [], updates: [], createdBy: null, authorKey: null, guestName: "", reactions: {}, comments: [], createdAt: "2026-12-31T11:12:00.000Z", description: "مبادرة لمرافقة التلاميذ في دراستهم: حصص دعم ومراجعة، توجيه في اختيار الشعب والمسارات، وتشجيع على القراءة والمطالعة.", goals: "• تنظيم حصص دعم دورية في المواد الأساسية\n• مرافقة تلاميذ الأقسام النهائية\n• غرس حب القراءة عبر أنشطة مطالعة شبابية", results: "" }
    ],
    news: [], activities: [], media: []
  };
}
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, "db.json");
let db;
try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); } catch { db = seed(); save(); }
/* automatic joining: previously pending members become active */
(db.users || []).forEach(u => { if (u.status === "pending") u.status = "active"; });
function save() {
  const tmp = DB_FILE + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE); /* atomic replace */
}

/* ---------------- helpers ---------------- */
const now = () => new Date().toISOString();
const uid = () => Date.now().toString(36) + crypto.randomBytes(4).toString("hex");
const str = (v, max) => String(v ?? "").trim().slice(0, max);
const b64u = b => Buffer.from(b).toString("base64url");
function sign(payload) {
  const body = b64u(JSON.stringify({ ...payload, exp: Date.now() + 30 * 864e5 }));
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + sig;
}
function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expect = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url").toString()); return p.exp > Date.now() ? p : null; }
  catch { return null; }
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function checkPassword(password, salt, hash) {
  const h = crypto.scryptSync(password, salt, 64).toString("hex");
  return h.length === hash.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(hash));
}
const publicUser = u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone || "", wilaya: u.wilaya || "", bio: u.bio || "", role: u.role, status: u.status, gender: u.gender || "", memberNo: u.memberNo, createdAt: u.createdAt, lastSeen: u.lastSeen || null });
const actorKey = a => a.kind === "user" ? "u:" + a.user.id : "g:" + a.guest.id;
const actorName = a => a.kind === "user" ? a.user.name : a.guest.name;
function notify(userId, title, body, extra) {
  db.notifications.push({ id: ++db.seq.notification, title, body, audience: userId ? "user" : "all", userId: userId || null, readBy: [], createdAt: now(), ...(extra || {}) });
}
function notifyAdmins(exceptId, title, body) {
  db.users.filter(u => u.role === "admin" && u.status === "active" && u.id !== exceptId)
    .forEach(a => notify(a.id, title, body));
}
const normalizeAr = s => String(s ?? "").toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/[إأآا]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
const REACTIONS = ["like", "love", "support"];
function cleanImage(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s) && s.length < 2000) return s;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(s) && s.length < 1500000) return s;
  return null;
}

/* ---------------- http plumbing ---------------- */
const hits = new Map();
function rateLimited(ip, limit) {
  const t = Date.now(), arr = (hits.get(ip) || []).filter(x => t - x < 60000);
  arr.push(t); hits.set(ip, arr);
  return arr.length > limit;
}
function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": CORS_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer", "Cache-Control": "no-store"
  });
  res.end(body);
}
const fail = (res, code, error) => send(res, code, { ok: false, error });
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > 2_000_000) { reject(new Error("too-large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}); } catch { reject(new Error("bad-json")); } });
    req.on("error", reject);
  });
}
function auth(req) {
  const p = verify((req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
  if (!p) return null;
  if (p.sub.startsWith("u:")) {
    const user = db.users.find(u => u.id === +p.sub.slice(2));
    return user ? { kind: "user", user } : null;
  }
  if (p.sub.startsWith("g:")) {
    const guest = db.guests.find(g => g.id === p.sub.slice(2));
    return guest ? { kind: "guest", guest } : null;
  }
  return null;
}
const isAdmin = a => a && a.kind === "user" && a.user.role === "admin" && a.user.status === "active";
function touch(a) {
  const t = now();
  if (a.kind === "user") a.user.lastSeen = t; else a.guest.lastSeen = t;
}
function bootstrap(a) {
  const myKey = a ? actorKey(a) : null;
  const myId = a && a.kind === "user" ? a.user.id : null;
  return {
    ok: true, serverTime: now(),
    me: a ? (a.kind === "user" ? { kind: "user", user: publicUser(a.user) } : { kind: "guest", guest: a.guest }) : null,
    users: db.users.map(publicUser),
    guests: db.guests,
    memberPosts: db.memberPosts,
    initiatives: db.initiatives.filter(i => i.status !== "hidden" || isAdmin(a)),
    messages: myKey ? db.messages.filter(m => m.from === myKey || m.to === myKey) : [],
    friendRequests: db.friendRequests.filter(r => r.status === "accepted" || r.from === myId || r.to === myId),
    blocks: myId ? db.blocks.filter(b => b.from === myId || b.to === myId) : [],
    notifications: myId ? db.notifications.filter(n => n.audience === "all" || n.userId === myId) : db.notifications.filter(n => n.audience === "all"),
    news: db.news, activities: db.activities, media: db.media
  };
}

/* ---------------- routes ---------------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const p = url.pathname.replace(/\/+$/, "") || "/";
  const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress || "?";
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (rateLimited(ip, p.startsWith("/api/auth") ? 30 : 240)) return fail(res, 429, "طلبات كثيرة — انتظر دقيقة.");
  let body = {};
  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    try { body = await readBody(req); } catch (e) { return fail(res, e.message === "too-large" ? 413 : 400, "بيانات غير صالحة."); }
  }
  const a = auth(req);
  const needAuth = () => { if (!a) fail(res, 401, "سجّل دخولك أولًا."); return !!a; };
  const needUser = () => { if (!a || a.kind !== "user") fail(res, 401, "يلزم حساب مسجل."); return a && a.kind === "user"; };
  try {
    /* health / bootstrap / directory */
    if (p === "/" || p === "/api/health") return send(res, 200, { ok: true, service: "impact-makers-club", version: "central-backend-v13", users: db.users.length, time: now() });
    if (p === "/api/bootstrap" && req.method === "GET") { if (a) { touch(a); save(); } return send(res, 200, bootstrap(a)); }
    if (p === "/api/members" && req.method === "GET") {
      const q = normalizeAr(url.searchParams.get("q") || "");
      const users = db.users.map(publicUser).filter(u => !q || normalizeAr(u.name).includes(q) || normalizeAr(u.wilaya).includes(q));
      const guests = db.guests.filter(g => !q || normalizeAr(g.name).includes(q));
      return send(res, 200, { ok: true, users, guests });
    }
    if (p === "/api/me" && req.method === "GET") { if (!needAuth()) return; return send(res, 200, bootstrap(a).me ? { ok: true, ...bootstrap(a).me } : { ok: true }); }
    if (p === "/api/me" && req.method === "PATCH") {
      if (!needUser()) return;
      Object.assign(a.user, { name: str(body.name, 80) || a.user.name, phone: str(body.phone, 30), wilaya: str(body.wilaya, 60), bio: str(body.bio, 500), gender: ["male", "female"].includes(body.gender) ? body.gender : (body.gender === "" ? "" : a.user.gender || ""), lastSeen: now() });
      save(); return send(res, 200, { ok: true, user: publicUser(a.user) });
    }
    /* auth */
    if (p === "/api/auth/register" && req.method === "POST") {
      const name = str(body.name, 80), email = str(body.email, 120).toLowerCase(), password = String(body.password || "");
      if (name.length < 3 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || password.length < 6)
        return fail(res, 400, "تحقق من الاسم والبريد وكلمة المرور (6 أحرف على الأقل).");
      if (db.users.some(u => u.email === email)) return fail(res, 409, "يوجد حساب بهذا البريد أصلًا.");
      const first = db.users.length === 0;
      const { salt, hash } = hashPassword(password);
      const user = { id: ++db.seq.user, name, email, phone: str(body.phone, 30), wilaya: str(body.wilaya, 60), bio: "", salt, passHash: hash,
        gender: ["male", "female"].includes(body.gender) ? body.gender : "",
        role: first ? "admin" : "member", status: "active", /* automatic joining */
        memberNo: "IMC-" + String(db.seq.user).padStart(4, "0"), createdAt: now(), lastSeen: now() };
      db.users.push(user);
      if (!first) notifyAdmins(user.id, "عضو جديد", `${name} انضم إلى النادي تلقائيًا وأصبح عضوًا نشطًا.`);
      save();
      return send(res, 201, { ok: true, token: sign({ sub: "u:" + user.id }), user: publicUser(user), first });
    }
    if (p === "/api/auth/login" && req.method === "POST") {
      const login = str(body.login, 120).toLowerCase();
      const user = db.users.find(u => u.email === login || (u.phone && u.phone === login));
      if (!user || !checkPassword(String(body.password || ""), user.salt, user.passHash))
        return fail(res, 401, "بيانات الدخول غير صحيحة.");
      if (user.status === "suspended" || user.status === "rejected") return fail(res, 403, "هذا الحساب غير مفعّل — تواصل مع إدارة النادي.");
      user.lastSeen = now(); save();
      return send(res, 200, { ok: true, token: sign({ sub: "u:" + user.id }), user: publicUser(user) });
    }
    if (p === "/api/auth/guest" && req.method === "POST") {
      const name = str(body.name, 60);
      if (name.length < 2) return fail(res, 400, "اكتب اسمك أولًا.");
      let guest = body.guestId ? db.guests.find(g => g.id === str(body.guestId, 80)) : null;
      if (!guest) { guest = { id: "g_" + uid(), name, createdAt: now(), lastSeen: now() }; db.guests.push(guest); }
      else { guest.name = name; guest.lastSeen = now(); }
      save();
      return send(res, 200, { ok: true, token: sign({ sub: "g:" + guest.id }), guest });
    }
    /* member posts */
    if (p === "/api/posts" && req.method === "GET") return send(res, 200, { ok: true, posts: db.memberPosts });
    if (p === "/api/posts" && req.method === "POST") {
      if (!needAuth()) return;
      const text = str(body.body, 5000); if (!text) return fail(res, 400, "اكتب نص المنشور أولًا.");
      const image = cleanImage(body.image); if (image === null) return fail(res, 400, "رابط الصورة غير صالح.");
      const post = { id: ++db.seq.post, authorId: a.kind === "user" ? a.user.id : null, authorKey: actorKey(a),
        guestName: a.kind === "guest" ? a.guest.name : "", title: str(body.title, 160) || text.split("\n")[0].slice(0, 80),
        body: text, image, createdAt: now(), updatedAt: null, reactions: {}, comments: [] };
      db.memberPosts.push(post); touch(a);
      notifyAdmins(a.kind === "user" ? a.user.id : null, "منشور جديد", `نشر ${actorName(a)} منشورًا جديدًا: «${post.title}».`);
      save(); return send(res, 201, { ok: true, post });
    }
    let m;
    if ((m = p.match(/^\/api\/posts\/(\d+)$/)) && ["PATCH", "DELETE"].includes(req.method)) {
      if (!needAuth()) return;
      const post = db.memberPosts.find(x => x.id === +m[1]); if (!post) return fail(res, 404, "المنشور غير موجود.");
      const mine = post.authorKey === actorKey(a);
      if (req.method === "DELETE") {
        if (!mine && !isAdmin(a)) return fail(res, 403, "لا يمكنك حذف هذا المنشور.");
        db.memberPosts = db.memberPosts.filter(x => x.id !== post.id); save(); return send(res, 200, { ok: true });
      }
      if (!mine) return fail(res, 403, "لا يمكنك تعديل هذا المنشور.");
      post.title = str(body.title, 160) || post.title; post.body = str(body.body, 5000) || post.body;
      if (body.image !== undefined) { const im = cleanImage(body.image); if (im === null) return fail(res, 400, "رابط الصورة غير صالح."); post.image = im; }
      post.updatedAt = now(); save(); return send(res, 200, { ok: true, post });
    }
    if ((m = p.match(/^\/api\/(posts|initiatives)\/(\d+)\/comments$/)) && req.method === "POST") {
      if (!needAuth()) return;
      const coll = m[1] === "posts" ? db.memberPosts : db.initiatives;
      const item = coll.find(x => x.id === +m[2]); if (!item) return fail(res, 404, "غير موجود.");
      const text = str(body.text, 2000); if (!text) return fail(res, 400, "اكتب تعليقك أولًا.");
      const c = { id: ++db.seq.comment, userId: a.kind === "user" ? a.user.id : null, authorKey: actorKey(a), guestName: a.kind === "guest" ? a.guest.name : "", text, at: now() };
      item.comments = item.comments || []; item.comments.push(c); touch(a);
      const ownerId = m[1] === "posts" ? item.authorId : item.createdBy;
      if (ownerId && !(a.kind === "user" && a.user.id === ownerId))
        notify(ownerId, "تعليق جديد", `علّق ${actorName(a)} على «${item.title}».`);
      save(); return send(res, 201, { ok: true, comment: c });
    }
    if ((m = p.match(/^\/api\/(posts|initiatives)\/(\d+)\/comments\/(\d+)$/)) && req.method === "DELETE") {
      if (!needAuth()) return;
      const coll = m[1] === "posts" ? db.memberPosts : db.initiatives;
      const item = coll.find(x => x.id === +m[2]); if (!item) return fail(res, 404, "غير موجود.");
      const c = (item.comments || []).find(x => x.id === +m[3]); if (!c) return fail(res, 404, "التعليق غير موجود.");
      if (c.authorKey !== actorKey(a) && !isAdmin(a)) return fail(res, 403, "لا يمكنك حذف هذا التعليق.");
      item.comments = item.comments.filter(x => x.id !== c.id); save(); return send(res, 200, { ok: true });
    }
    if ((m = p.match(/^\/api\/(posts|initiatives)\/(\d+)\/reaction$/)) && req.method === "POST") {
      if (!needAuth()) return;
      const coll = m[1] === "posts" ? db.memberPosts : db.initiatives;
      const item = coll.find(x => x.id === +m[2]); if (!item) return fail(res, 404, "غير موجود.");
      item.reactions = item.reactions || {};
      const key = a.kind === "user" ? String(a.user.id) : a.guest.id;
      if (body.value === null || body.value === "") delete item.reactions[key];
      else if (REACTIONS.includes(body.value)) item.reactions[key] = body.value;
      else return fail(res, 400, "تفاعل غير صالح.");
      touch(a); save(); return send(res, 200, { ok: true, reactions: item.reactions });
    }
    /* initiatives */
    if (p === "/api/initiatives" && req.method === "GET") return send(res, 200, { ok: true, initiatives: db.initiatives.filter(i => i.status !== "hidden" || isAdmin(a)) });
    if (p === "/api/initiatives" && req.method === "POST") {
      if (!needAuth()) return;
      const title = str(body.title, 160), description = str(body.description, 5000);
      if (title.length < 3 || !description) return fail(res, 400, "اكتب عنوانًا ووصفًا للمبادرة.");
      const init = { id: ++db.seq.initiative, title, category: str(body.category, 60) || "تطوعية", description,
        goals: str(body.goals, 3000), location: str(body.location, 160), status: "approved", progress: 0, beneficiaries: 0,
        team: a.kind === "user" ? [a.user.id] : [], updates: [], results: "",
        createdBy: a.kind === "user" ? a.user.id : null, authorKey: actorKey(a), guestName: a.kind === "guest" ? a.guest.name : "",
        reactions: {}, comments: [], createdAt: now(), updatedAt: null };
      db.initiatives.push(init); touch(a);
      notifyAdmins(a.kind === "user" ? a.user.id : null, "مبادرة جديدة منشورة", `نشر ${actorName(a)} مبادرة جديدة: «${title}».`);
      save(); return send(res, 201, { ok: true, initiative: init });
    }
    if ((m = p.match(/^\/api\/initiatives\/(\d+)$/)) && ["PATCH", "DELETE"].includes(req.method)) {
      if (!needAuth()) return;
      const init = db.initiatives.find(x => x.id === +m[1]); if (!init) return fail(res, 404, "المبادرة غير موجودة.");
      const mine = init.authorKey === actorKey(a);
      if (req.method === "DELETE") {
        if (!mine && !isAdmin(a)) return fail(res, 403, "لا يمكنك حذف هذه المبادرة.");
        db.initiatives = db.initiatives.filter(x => x.id !== init.id); save(); return send(res, 200, { ok: true });
      }
      if (!mine && !isAdmin(a)) return fail(res, 403, "لا يمكنك تعديل هذه المبادرة.");
      for (const k of ["title", "category", "description", "goals", "location", "results"]) if (body[k] !== undefined) init[k] = str(body[k], 5000);
      if (body.status && isAdmin(a) && ["approved", "hidden", "in_progress", "completed"].includes(body.status)) init.status = body.status;
      if (body.progress !== undefined && (mine || isAdmin(a))) init.progress = Math.min(100, Math.max(0, +body.progress || 0));
      init.updatedAt = now(); save(); return send(res, 200, { ok: true, initiative: init });
    }
    if ((m = p.match(/^\/api\/initiatives\/(\d+)\/team$/)) && req.method === "POST") {
      if (!needUser()) return;
      if (a.user.status !== "active") return fail(res, 403, "يلزم قبول عضويتك أولًا.");
      const init = db.initiatives.find(x => x.id === +m[1]); if (!init) return fail(res, 404, "المبادرة غير موجودة.");
      init.team = init.team || [];
      if (body.action === "leave") init.team = init.team.filter(id => id !== a.user.id);
      else if (!init.team.includes(a.user.id)) init.team.push(a.user.id);
      save(); return send(res, 200, { ok: true, team: init.team });
    }
    /* messages */
    if (p === "/api/messages" && req.method === "GET") {
      if (!needAuth()) return;
      const mine = actorKey(a), withKey = url.searchParams.get("with");
      const list = db.messages.filter(x => (x.from === mine || x.to === mine) && (!withKey || x.from === withKey || x.to === withKey));
      return send(res, 200, { ok: true, messages: list, unread: db.messages.filter(x => x.to === mine && !x.read).length });
    }
    if (p === "/api/messages" && req.method === "POST") {
      if (!needAuth()) return;
      const to = str(body.to, 90), text = str(body.text, 1000);
      if (!text || !/^(u:\d+|g:.+)$/.test(to)) return fail(res, 400, "رسالة غير صالحة.");
      const mine = actorKey(a); if (to === mine) return fail(res, 400, "لا يمكنك مراسلة نفسك.");
      const otherUser = to.startsWith("u:") ? db.users.find(u => u.id === +to.slice(2)) : null;
      const otherGuest = to.startsWith("g:") ? db.guests.find(g => g.id === to.slice(2)) : null;
      if (!otherUser && !otherGuest) return fail(res, 404, "الشخص غير موجود.");
      if (a.kind === "user" && otherUser && db.blocks.some(b => (b.from === a.user.id && b.to === otherUser.id) || (b.from === otherUser.id && b.to === a.user.id)))
        return fail(res, 403, "المراسلة محظورة بينكما.");
      const msg = { id: ++db.seq.message, from: mine, to, text, at: now(), read: false };
      db.messages.push(msg); touch(a);
      if (otherUser) {
        const existing = db.notifications.find(n => n.userId === otherUser.id && n.chatFrom === mine && !n.readBy.includes(otherUser.id));
        if (existing) { existing.body = text.slice(0, 140); existing.createdAt = now(); }
        else notify(otherUser.id, `رسالة جديدة من ${actorName(a)}`, text.slice(0, 140), { chatFrom: mine });
      }
      save(); return send(res, 201, { ok: true, message: msg });
    }
    if (p === "/api/messages/read" && req.method === "POST") {
      if (!needAuth()) return;
      const mine = actorKey(a);
      db.messages.forEach(x => { if (x.to === mine && (!body.from || x.from === body.from)) x.read = true; });
      save(); return send(res, 200, { ok: true });
    }
    /* friends */
    if (p === "/api/friends/request" && req.method === "POST") {
      if (!needUser()) return;
      const to = +body.to, other = db.users.find(u => u.id === to);
      if (!other || to === a.user.id) return fail(res, 404, "العضو غير موجود.");
      if (db.blocks.some(b => (b.from === a.user.id && b.to === to) || (b.from === to && b.to === a.user.id)))
        return fail(res, 403, "لا يمكن إرسال طلب لهذا الشخص.");
      const existing = db.friendRequests.find(r => (r.from === a.user.id && r.to === to) || (r.from === to && r.to === a.user.id));
      if (existing) {
        if (existing.status === "pending" && existing.from === to) {
          existing.status = "accepted"; existing.updatedAt = now();
          notify(to, "قُبل طلب صداقتك", `${a.user.name} قبل طلب صداقتك — أصبحتما صديقين.`, { friendFrom: a.user.id });
          save(); return send(res, 200, { ok: true, request: existing });
        }
        return fail(res, 409, "يوجد طلب أو صداقة أصلًا.");
      }
      const r = { id: ++db.seq.friendRequest, from: a.user.id, to, status: "pending", createdAt: now(), updatedAt: now() };
      db.friendRequests.push(r);
      notify(to, "طلب صداقة جديد", `${a.user.name} أرسل لك طلب صداقة.`, { friendFrom: a.user.id });
      save(); return send(res, 201, { ok: true, request: r });
    }
    if (p === "/api/friends/accept" && req.method === "POST") {
      if (!needUser()) return;
      const r = db.friendRequests.find(x => x.from === +body.from && x.to === a.user.id && x.status === "pending");
      if (!r) return fail(res, 404, "الطلب غير موجود.");
      r.status = "accepted"; r.updatedAt = now();
      notify(r.from, "قُبل طلب صداقتك", `${a.user.name} قبل طلب صداقتك — أصبحتما صديقين.`, { friendFrom: a.user.id });
      save(); return send(res, 200, { ok: true, request: r });
    }
    if ((m = p.match(/^\/api\/friends\/(\d+)$/)) && req.method === "DELETE") {
      if (!needUser()) return;
      db.friendRequests = db.friendRequests.filter(r => !((r.from === a.user.id && r.to === +m[1]) || (r.from === +m[1] && r.to === a.user.id)));
      save(); return send(res, 200, { ok: true });
    }
    if (p === "/api/friends/block" && req.method === "POST") {
      if (!needUser()) return;
      const to = +body.to;
      db.friendRequests = db.friendRequests.filter(r => !((r.from === a.user.id && r.to === to) || (r.from === to && r.to === a.user.id)));
      if (!db.blocks.some(b => b.from === a.user.id && b.to === to)) db.blocks.push({ from: a.user.id, to, at: now() });
      save(); return send(res, 200, { ok: true });
    }
    if (p === "/api/friends/unblock" && req.method === "POST") {
      if (!needUser()) return;
      db.blocks = db.blocks.filter(b => !(b.from === a.user.id && b.to === +body.to));
      save(); return send(res, 200, { ok: true });
    }
    /* notifications */
    if (p === "/api/notifications" && req.method === "GET") {
      if (!needUser()) return;
      return send(res, 200, { ok: true, notifications: db.notifications.filter(n => n.audience === "all" || n.userId === a.user.id) });
    }
    if (p === "/api/notifications/read-all" && req.method === "POST") {
      if (!needUser()) return;
      db.notifications.forEach(n => { if ((n.audience === "all" || n.userId === a.user.id) && !n.readBy.includes(a.user.id)) n.readBy.push(a.user.id); });
      save(); return send(res, 200, { ok: true });
    }
    if (p === "/api/notifications" && req.method === "POST") {
      if (!isAdmin(a)) return fail(res, 403, "للمسؤول فقط.");
      notify(body.userId ? +body.userId : null, str(body.title, 160), str(body.body, 2000));
      save(); return send(res, 201, { ok: true });
    }
    /* admin user management */
    if ((m = p.match(/^\/api\/admin\/users\/(\d+)$/)) && req.method === "PATCH") {
      if (!isAdmin(a)) return fail(res, 403, "للمسؤول فقط.");
      const u = db.users.find(x => x.id === +m[1]); if (!u) return fail(res, 404, "العضو غير موجود.");
      if (body.status && ["pending", "active", "rejected", "suspended"].includes(body.status)) {
        u.status = body.status;
        if (u.status === "active") notify(u.id, "تم قبول عضويتك", "مرحبًا بك في نادي صُنّاع الأثر. يمكنك الآن التسجيل في الأنشطة والانضمام لفرق المبادرات.");
      }
      if (body.role === "admin") { u.role = "admin"; u.status = "active"; }
      save(); return send(res, 200, { ok: true, user: publicUser(u) });
    }
    /* news / activities / gallery (API-ready, admin-managed) */
    if (p === "/api/news" && req.method === "GET") return send(res, 200, { ok: true, news: db.news });
    if (p === "/api/activities" && req.method === "GET") return send(res, 200, { ok: true, activities: db.activities });
    if (p === "/api/media" && req.method === "GET") return send(res, 200, { ok: true, media: db.media });
    if (["/api/news", "/api/activities", "/api/media"].includes(p) && req.method === "POST") {
      if (!isAdmin(a)) return fail(res, 403, "للمسؤول فقط.");
      const key = p.slice(5), seqKey = key === "news" ? "news" : key === "activities" ? "activity" : "media";
      const item = { ...body, id: ++db.seq[seqKey], createdAt: now() };
      if (key === "activities") item.registrations = item.registrations || [];
      db[key].push(item); save(); return send(res, 201, { ok: true, item });
    }
    if ((m = p.match(/^\/api\/activities\/(\d+)\/register$/)) && req.method === "POST") {
      if (!needUser()) return;
      const act = db.activities.find(x => x.id === +m[1]); if (!act) return fail(res, 404, "النشاط غير موجود.");
      act.registrations = act.registrations || [];
      if (!act.registrations.some(r => r.userId === a.user.id)) {
        const confirmed = act.registrations.filter(r => r.status === "registered").length;
        act.registrations.push({ userId: a.user.id, status: (!act.capacity || confirmed < act.capacity) ? "registered" : "waitlist", at: now() });
      }
      save(); return send(res, 200, { ok: true, activity: act });
    }
    return fail(res, 404, "المسار غير موجود.");
  } catch (e) {
    console.error(e);
    return fail(res, 500, "خطأ في الخادم.");
  }
});
server.listen(PORT, () => console.log(`Impact Makers Club central server on :${PORT} (data: ${DATA_DIR})`));
