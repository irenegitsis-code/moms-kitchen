import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, getDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* On phones and in the installed app, sign-in runs through the app's own address.
   Phones block sign-in data coming back from a different address (firebaseapp.com). */
const phoneLike = matchMedia("(display-mode: standalone)").matches || navigator.standalone || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
const ownHost = /(^|\.)mama-kitchen-5d9ba\.(web\.app|firebaseapp\.com)$/.test(location.hostname);
const firebaseConfig = {
  apiKey: "AIzaSyAV1HSR43hq4kO3Ew7iUmlAxhx-hNt38V4",
  authDomain: phoneLike && ownHost ? location.hostname : "mama-kitchen-5d9ba.firebaseapp.com",
  projectId: "mama-kitchen-5d9ba",
  storageBucket: "mama-kitchen-5d9ba.firebasestorage.app",
  messagingSenderId: "228032709421",
  appId: "1:228032709421:web:e402c5e05ff1ec043709a4"
};

const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
let db;
try { db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch { db = initializeFirestore(fb, {}); }

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
const arr = a => Array.isArray(a) ? a.filter(x => typeof x === "string" && x.trim()) : [];
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2600); }
function ago(ts) {
  if (!ts) return "";
  const d = Math.floor((Date.now() - (ts || 0)) / 86400000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 7 ? `${d} days ago` : d < 30 ? `${Math.floor(d / 7)} week${d < 14 ? "" : "s"} ago` : new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-4 4-4 14 0 18M12 3c4 4 4 14 0 18"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  cart: '<path d="M4 6h2l2 10h10l2-7H7"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 15c3 0 6 2 6 5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12l5 5 9-10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', users: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 6c0-1 1-2 1-3M14 6c0-1 1-2 1-3"/>',
  out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  cake: '<path d="M4 21h16M5 21v-7h14v7M5 17c2 1.5 4 1.5 7 0s5-1.5 7 0M12 10v4M12 6c1 1 1 2 0 3"/>', play: '<path d="M7 5l12 7-12 7z"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 8"/>'
};
const ic = (n, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- categories & art (olive kitchen palette) ---------- */
const CATS = [
  { k: "Soups", c: "#b5734e", art: "soup", fact: "#ece0c9" },
  { k: "Mains", c: "#7d9160", art: "pasta", fact: "#e3e6d0" },
  { k: "Baking", c: "#c9a24a", art: "cake", fact: "#f0e5c8" },
  { k: "Desserts", c: "#9b4a55", art: "dessert", fact: "#eedcdc" },
  { k: "Salads", c: "#a3b884", art: "salad", fact: "#e3e6d0" },
  { k: "Breakfast", c: "#c8ad8a", art: "pancake", fact: "#f3e8d6" },
  { k: "Drinks", c: "#7fa39e", art: "drink", fact: "#dfeae8" },
  { k: "Other", c: "#b08a6a", art: "bowl", fact: "#efe4d8" }
];
const OCCASIONS = ["Christmas", "Easter", "Birthdays", "Sunday lunch", "Summer", "Quick & easy"];
const cat = k => CATS.find(c => c.k === k) || CATS[CATS.length - 1];

/* ---------- kitchen sayings (one per day, tap for another) ---------- */
const SAYINGS = [
  "The kitchen is the heart of the home.",
  "Love is the secret ingredient.",
  "Happiness is homemade.",
  "There's always room at Mom's table.",
  "Family recipes are love letters written in flour.",
  "Sit down, eat up, stay a while.",
  "Mom's kitchen: open all day, no reservation needed.",
  "A pinch of patience, a cup of love.",
  "The best memories are made around the table.",
  "In this kitchen we lick the spoon.",
  "Good food, good mood, good family.",
  "Nothing tastes like home like Mom's cooking.",
  "Recipes are meant to be shared, just like love.",
  "Bless this kitchen and everyone who gathers here.",
  "Grandma's recipes, Mom's hands, our favourite meals.",
  "Kiss the cook!",
  "Home is wherever Mom's soup is warm.",
  "Made with love, served with a smile.",
  "Everyone brings an appetite. Mom brings the love.",
  "Cooking is love you can taste."
];
let sayingIdx = Math.floor(Date.now() / 86400000) % SAYINGS.length;
let letterIdx = 0, previewLetters = null, previewKind = "", hbdShown = false, settingsDocs = {};
/* on Mom's birthday the kids' secret messages show up in the little letter, one at a time */
function birthdayLetters() {
  if (previewLetters) return previewLetters;
  if (me()?.name !== "Mama") return [];
  return surprises.filter(x => (x.revealAt || 0) <= Date.now() && Date.now() - (x.revealAt || 0) < 14 * 86400000).map(x => ({ text: String(x.text || ""), by: String(x.by || ""), kind: x.kind === "christmas" ? "christmas" : "birthday" }));
}
function letterParts(toMom) {
  const L = birthdayLetters();
  if (L.length) {
    const i = letterIdx % L.length, x = L[i];
    return { date: (x.kind || previewKind) === "christmas" ? "Merry Christmas!" : "Happy Birthday!", hi: "Dear Mom,", q: x.text, sign: `With love, ${dn(x.by)} ♡`, small: L.length > 1 ? `tap for the next letter · ${i + 1} of ${L.length}` : "", bday: true };
  }
  return { date: new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), hi: toMom ? "Dear Mom," : me() ? `Dear ${dn(me().name)},` : "Hello,", q: SAYINGS[sayingIdx], sign: toMom ? "With love, your family ♡" : "From Mom's kitchen ♡", small: "tap for another", bday: false };
}
const letter = (toMom, where = "") => { const p = letterParts(toMom); return `<button type="button" class="letter ${where}${p.bday ? " bday-letter" : ""}" data-tomama="${toMom ? 1 : ""}" aria-label="${p.bday ? "Show the next birthday letter" : "Show another kitchen saying"}">
  <span class="l-date">${esc(p.date)}</span>
  <span class="l-hi">${esc(p.hi)}</span>
  <span class="l-q${p.q.length > 110 ? " long" : ""}">${esc(p.q)}</span>
  <span class="l-sign">${esc(p.sign)}</span>
  <small>${esc(p.small)}</small></button>`; };
function bindSticky() {
  document.querySelectorAll(".letter").forEach(b => b.onclick = () => {
    if (birthdayLetters().length) letterIdx++; else sayingIdx = (sayingIdx + 1) % SAYINGS.length;
    document.querySelectorAll(".letter").forEach(el => {
      const p = letterParts(!!el.dataset.tomama);
      el.querySelector(".l-q").textContent = p.q; el.querySelector(".l-q").classList.toggle("long", p.q.length > 110);
      el.querySelector(".l-sign").textContent = p.sign; el.querySelector("small").textContent = p.small;
      el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
    });
  });
}
const isMomBirthdayToday = () => { const b = mamaBirthday(); if (!b) return false; const [, mo, d] = b.split("-").map(Number), t = new Date(); return t.getMonth() + 1 === mo && t.getDate() === d; };
function showHappyBirthday() {
  const el = document.createElement("div"); el.className = "hbd"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Happy Birthday, Mom!");
  const bits = Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.25}s;animation-duration:${3 + (i % 5) * 0.5}s;background:${["#f1d6d3", "#c9a24a", "#8a2f3c", "#a3b884", "#fbf6ea"][i % 5]}"></i>`).join("");
  el.innerHTML = `<div class="hbd-bits">${bits}</div><div class="hbd-card"><div class="hbd-q1">From all of us</div><div class="hbd-q2">Happy Birthday,<br>Mom!</div>
    <div class="hbd-faces">${family.members.filter(m => m.name !== "Mama").map(m => face(m)).join("")}</div><div class="hbd-hint">Your letters are waiting in the little note at the top ♡</div></div>`;
  document.body.appendChild(el); hydrateImages(el);
  const go = () => { el.classList.add("out"); setTimeout(() => el.remove(), 700); };
  el.onclick = go; setTimeout(go, 6500);
}
/* Christmas: the first time Mom opens the installed app (home screen) from Christmas Eve on, once */
const isInstalled = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: window-controls-overlay)").matches || navigator.standalone === true;
const xmasEve = y => new Date(y, 11, 24).getTime();
function isChristmasTime() { const d = new Date(), m = d.getMonth(), day = d.getDate(); return (m === 11 && day >= 24) || (m === 0 && day <= 6); }
function showMerryChristmas() {
  const el = document.createElement("div"); el.className = "hbd xmas"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Merry Christmas, Mom!");
  const flakes = Array.from({ length: 44 }, (_, i) => `<i style="left:${(i * 23) % 100}%;animation-delay:${(i % 11) * 0.35}s;animation-duration:${4 + (i % 6) * 0.7}s;width:${6 + (i % 4) * 3}px;height:${6 + (i % 4) * 3}px"></i>`).join("");
  el.innerHTML = `<div class="hbd-bits">${flakes}</div><div class="hbd-card"><div class="hbd-q1">From all of us</div><div class="hbd-q2">Merry Christmas,<br>Mom!</div>
    <div class="hbd-sub">This app is our gift to you, so all your recipes and all of us are in one place.</div>
    <div class="hbd-faces">${family.members.filter(m => m.name !== "Mama").map(m => face(m)).join("")}</div><div class="hbd-hint">Your Christmas letters are waiting in the little note at the top ♡</div></div>`;
  document.body.appendChild(el); hydrateImages(el);
  const go = () => { el.classList.add("out"); setTimeout(() => el.remove(), 700); };
  el.onclick = go; setTimeout(go, 9000);
}
function maybeChristmas() {
  if (hbdShown || previewLetters || me()?.name !== "Mama" || !isInstalled() || !isChristmasTime() || !settingsLoaded) return false;
  /* "-2": shown once more for 2026, because the first time was only Irene setting it up */
  const key = "xmas-" + (new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()) + "-2";
  if (settingsDocs[key]) return false;
  hbdShown = true; showMerryChristmas();
  setDoc(doc(db, "settings", key), { shownAt: Date.now() }).catch(() => { });
  return true;
}
let settingsLoaded = false;
const SAMPLE_XMAS = [
  { by: "Irene", text: "Merry Christmas Mom! This app is for you, so all your recipes are finally in one place. (This is just an example.)", kind: "christmas" },
  { by: "Lydia", text: "Thank you for every Christmas dinner. I love you! (Example)", kind: "christmas" },
  { by: "Jason", text: "Merry Christmas! Can we make cinnamon rolls together? (Example)", kind: "christmas" }
];
const SAMPLE_LETTERS = [
  { by: "Irene", text: "Happy birthday Mom! Thank you for every meal you ever cooked for us. (This is just an example.)" },
  { by: "Lydia", text: "Your lentil soup still tastes like home. I love you! (Example)" },
  { by: "Jason", text: "Happy birthday! Can we have pancakes today? (Example)" }
];

/* ---------- state ---------- */
/* photos that come with the app (in the img folder, random file names) */
const BUILTIN = {"faces": {"Mama": "cfc13535eceea0a9", "Wiron": "11d66876a8e3290f", "Lydia": "eada1c7123c59a8f", "Irene": "d4105ff17c0ccdff", "Daphne": "317bf52f6888c790", "Victor": "e64cd0cc7bdb186b", "Jason": "d4b4de178e685eb4"}, "family": "700ec7b7179d3ff4", "moments": ["96222ad4bd1ccd68", "d8fbb36debd79071", "c98d1f85962458fe", "bd3274dc09da3bab", "5c2e0a67472f3e85", "d9591ae49564ebc1", "5819a2298f5e514e", "2e5630bb38a1924c", "84c62e2c2b240b2c", "eeb3e7f55bfc34be", "8f384662eeca949c", "794cf025a42744ba", "c70047f4fe792952", "cbf7357f8babfa9a", "4d4e8d0da0142dd0", "63a0874afd149849", "697b1aadde5c5dae", "262be1c147c2ca30", "77d9890347a640a2", "59fd9f52e73afafc", "f2ff2865bdc3eb0a", "501c089fc76c092f", "c1d214eb8c0dbacc", "9631d9f4fa3c5ec4", "55569da3e185cbef", "8f91ae4451860cd0", "02a0e2b834ec7362", "1f1ad7161d3aa9bf", "262fa0cbc78beebc", "4863e510d7c5ea31", "55b16562d2063bf6", "c69ad382d84edd2f", "b1845f8e151bb8f8", "7923b5345fe5e7b4", "03a504b291a3c8e2", "7baa36cf9b15073d", "adc7336127145165", "a58c136a1f95641a", "650a1d922400bba3", "e5bcb8b3858a63bc", "f8da293b7798e45b", "b2f83b1828e5c0bb", "df5e89a928ac1c48", "1bd3f49eb7e3bcef", "a64d7a77ccde3713"]};
const isB = id => String(id || "").startsWith("b:");
const bFace = n => BUILTIN.faces[n] ? "b:" + BUILTIN.faces[n] : "";
const B_MOMENTS = BUILTIN.moments.map(id => ({ id: "b:" + id, by: "", created: 0 }));
const okSrc = s => typeof s === "string" && (s.startsWith("data:image/") || s.startsWith("img/"));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fmtDate = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : ""; };
const DEFAULT_FAMILY = ["Mama", "Wiron", "Lydia", "Irene", "Daphne", "Victor", "Jason"].map(name => ({ name, photo: bFace(name), email: "", birthday: "" }));
let recipes = [], cooked = [], comments = [], surprises = [], surpriseKey = "", surpriseUnsub = null, family = { members: DEFAULT_FAMILY, photo: "b:" + BUILTIN.family, moments: [], hidden: [] };
let loaded = false, familyLoaded = false, draft = null, filter = { q: "", cat: "", who: "", occ: "" }, ticked = new Set(), recipeTab = "ing", whoSel = "", lastRecipeId = "";
let myEmail = "", whoAsked = false, whoMap = {}, whoLoaded = false, slideTimer = null, slideIdx = 0;
const imgCache = new Map();
const unsubs = [];
/* a link shared to the app from TikTok or Instagram (Android "Share" menu) */
let pendingShare = (() => { const q = new URLSearchParams(location.search), t = [q.get("url"), q.get("text"), q.get("title")].join(" "); return (t.match(/https?:\/\/[^\s"'<>]+/) || [""])[0]; })();
if (location.search) history.replaceState(null, "", location.pathname + (location.hash || "#home"));

const whoId = n => String(n).replace(/\//g, "-");
const emailOf = n => whoMap[whoId(n)] || "";
const me = () => { const m = family.members.find(x => emailOf(x.name) === myEmail); return m || null; };
const dn = n => n === "Mama" ? "Mom" : n;
const isBoss = () => me()?.name === "Mama";
/* "Our kitchens": Lydia, Irene and Daphne each keep their own recipes. Mom and the three girls see all of them;
   only the owner can change or delete hers. Dad and the boys don't see this part. */
const GIRLS = ["lydiagitsis@gmail.com", "irenegitsis@gmail.com", "daphnegitsis@gmail.com"];
const GIRL_NAME = { "lydiagitsis@gmail.com": "Lydia", "irenegitsis@gmail.com": "Irene", "daphnegitsis@gmail.com": "Daphne" };
const isGirl = () => GIRLS.includes(myEmail);
const seesKitchens = () => isGirl() || myEmail === "carolyngitsis@gmail.com";
let myRecipes = [], otherRecipes = [], mineUnsub = null, mineBlocked = false, kitchenWho = "";
const kitchenRecipes = () => [...myRecipes, ...otherRecipes];
const ownerName = r => GIRL_NAME[r.owner] || "";
function syncMine() {
  if (mineUnsub) { mineUnsub(); mineUnsub = null; }
  myRecipes = []; otherRecipes = []; mineBlocked = false;
  if (!seesKitchens()) return;
  const upd = () => { renderShell(); if (["mine", "mrecipe"].includes(route().name)) render(); };
  const ownOnly = () => { if (!isGirl()) { mineBlocked = true; upd(); return; }
    mineUnsub = onSnapshot(query(collection(db, "mine"), where("owner", "==", myEmail)), s => { mineBlocked = false; myRecipes = s.docs.map(d => ({ ...d.data(), id: d.id, mine: true })); otherRecipes = []; upd(); },
      e => { mineBlocked = e?.code === "permission-denied"; upd(); }); };
  mineUnsub = onSnapshot(collection(db, "mine"), s => {
    mineBlocked = false; const all = s.docs.map(d => ({ ...d.data(), id: d.id, mine: true }));
    myRecipes = all.filter(r => r.owner === myEmail); otherRecipes = all.filter(r => r.owner !== myEmail && GIRL_NAME[r.owner]); upd();
  }, e => { if (e?.code === "permission-denied") { mineUnsub = null; ownOnly(); } });
}
const meName = () => me()?.name || "";
const canAdd = () => !me() || me().name === "Mama";
const onlyMom = () => toast("Only Mom can add or change recipes");
const member = n => family.members.find(m => m.name === n) || { name: n };
/* photos without a name (the ones built in at the start) were all collected by Daphne */
const moments = () => [
  ...family.moments.map(m => typeof m === "string" ? { id: m, by: "", created: 0 } : m).filter(m => m && m.id).sort((a, b) => (b.created || 0) - (a.created || 0)),
  ...B_MOMENTS.filter(m => !family.hidden.includes(m.id))
].map(m => m.by ? m : { ...m, by: "Daphne" }).sort((a, b) => shuffleKey(a.id) - shuffleKey(b.id));
/* a new random order of the family photos each time the app is opened (stays the same while it is open) */
const shuffleKeys = new Map();
function shuffleKey(id) { if (!shuffleKeys.has(id)) shuffleKeys.set(id, Math.random()); return shuffleKeys.get(id); }

/* images live in their own documents so recipes stay small */
async function loadImg(id, small = false) {
  if (!id) return "";
  if (isB(id)) return `img/${id.slice(2).replace(/[^a-f0-9]/g, "")}${small ? "-t" : ""}.jpg?v=3`;
  if (imgCache.has(id)) return imgCache.get(id);
  const p = getDoc(doc(db, String(id).startsWith("m-") ? "myimages" : "images", id)).then(s => s.exists() ? String(s.data().data || "") : "").catch(() => "");
  imgCache.set(id, p);
  return p;
}
function hydrateImages(root = document) {
  root.querySelectorAll("img[data-img]:not([src])").forEach(async el => {
    const src = await loadImg(el.dataset.img, "small" in el.dataset);
    if (okSrc(src)) el.src = src; else el.style.visibility = "hidden";
  });
}
async function bitmap(file) {
  try { return await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { const url = URL.createObjectURL(file); const im = new Image(); im.src = url; await im.decode(); return im; }
}
async function shrink(file, max, maxBytes = 650000) {
  const bmp = await bitmap(file);
  let size = max, q = 0.82, out = "";
  for (let i = 0; i < 8; i++) {
    const w = bmp.width, h = bmp.height, k = Math.min(1, size / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    out = c.toDataURL("image/jpeg", q);
    if (out.length < maxBytes) break;
    if (q > 0.55) q -= 0.12; else size = Math.round(size * 0.8);
  }
  return out;
}
async function saveImage(file, max = 1600, priv = false) {
  const data = await shrink(file, max);
  const id = (priv ? "m-" : "") + newId();
  await setDoc(doc(db, priv ? "myimages" : "images", id), priv ? { data, owner: myEmail, created: Date.now() } : { data, created: Date.now() });
  imgCache.set(id, Promise.resolve(data));
  return id;
}
function face(m, cls = "face") {
  const n = dn(m?.name || "?");
  return m?.photo ? `<span class="${cls}" title="${esc(n)}"><img alt="${esc(n)}" data-img="${esc(m.photo)}" data-small></span>` : `<span class="${cls}" title="${esc(n)}">${esc(n[0])}</span>`;
}

/* ---------- Mom's paper recipes that come with the app (typed in once, seed.json) ----------
   Added once, by Mom's account. If she deletes one later, it stays deleted. */
let seeding = false, seedRecipes = [], seedFixes = [], seedDone = [], seedLoaded = false, dbRecipes = [];
/* Until Mom has opened the app once, everyone sees her paper recipes straight from seed.json (read-only) */
function rebuildRecipes() {
  const virt = seedRecipes.filter(r => !seedDone.includes(r.id) && !dbRecipes.some(x => x.id === r.id)).map((r, i) => ({
    id: r.id, title: r.title, category: r.category || "Other", time: r.time || "", servings: r.servings || "", ingredients: arr(r.ingredients), steps: arr(r.steps), notes: r.notes || "", story: "", url: "", image: "",
    source: "paper", pages: arr(r.pages), lovedBy: [], occasions: arr(r.occasions), fav: false, addedBy: "Mama", created: Date.now() - 86400000 - (r.order || i) * 60000, _virtual: true
  }));
  recipes = [...dbRecipes, ...virt];
}
fetch("seed.json").then(r => r.json()).then(d => {
  seedRecipes = (Array.isArray(d.recipes) ? d.recipes : []).filter(r => r && r.id);
  seedFixes = Array.isArray(d.fixes) ? d.fixes : [];
  rebuildRecipes(); renderShell(); refresh(); maybeSeed();
}).catch(() => { });
async function maybeSeed() {
  if (seeding || !loaded || !whoLoaded || !seedLoaded || !isBoss()) return;
  seeding = true;
  try {
    const have = seedDone;
    const data = { recipes: seedRecipes, fixes: seedFixes };
    const todo = data.recipes.filter(r => !have.includes(r.id) && !dbRecipes.some(x => x.id === r.id));
    /* small corrections to recipes that were already added; only if Mom hasn't changed that field herself */
    for (const f of Array.isArray(data.fixes) ? data.fixes : []) {
      const r = dbRecipes.find(x => x.id === f.id);
      if (r && r[f.field] === f.from) await updateDoc(doc(db, "recipes", f.id), { [f.field]: f.to }).catch(() => { });
    }
    if (!todo.length) return;
    const base = Date.now() - 86400000;
    for (const r of todo) {
      await setDoc(doc(db, "recipes", r.id), { title: r.title, category: r.category || "Other", time: r.time || "", servings: r.servings || "", ingredients: arr(r.ingredients), steps: arr(r.steps), notes: r.notes || "", story: "", url: "", image: "", source: "paper", pages: arr(r.pages), lovedBy: [], occasions: arr(r.occasions), fav: false, addedBy: "Mama", created: base - (r.order || 0) * 60000, updated: Date.now() });
    }
    await setDoc(doc(db, "settings", "seed"), { done: [...new Set([...have, ...todo.map(r => r.id)])] });
    toast(`${todo.length} of Mom's paper recipes were added ♡`);
  } catch (e) { console.warn("seed", e); } finally { seeding = false; }
}

/* ---------- auth ---------- */
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
$("#signin").addEventListener("click", async () => {
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  $("#loginMsg").textContent = "";
  try { if (standalone || phoneLike) { $("#loginMsg").textContent = "Opening Google…"; await signInWithRedirect(auth, p); } else await signInWithPopup(auth, p); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) { try { await signInWithRedirect(auth, p); } catch { } }
    else if (e.code !== "auth/popup-closed-by-user") $("#loginMsg").textContent = "Sign-in didn't work. Please try again.";
  }
});
getRedirectResult(auth).catch(e => { const m = $("#loginMsg"); if (m) m.textContent = `Sign-in didn't work (${e.code || "unknown error"}). Please try again, or send Irene a screenshot of this.`; });
onAuthStateChanged(auth, user => {
  unsubs.splice(0).forEach(u => u());
  if (!user) { if (favUnsub) { favUnsub(); favUnsub = null; } favKey = ""; myFavs = []; $("#app").hidden = true; $("#login").hidden = false; return; }
  myEmail = String(user.email || "").toLowerCase();
  $("#login").hidden = true; $("#app").hidden = false;
  start();
});
function denied() {
  $("#app").hidden = true; $("#login").hidden = false;
  $("#loginMsg").textContent = `${auth.currentUser?.email || "This account"} doesn't have access yet. Ask Civan to add it.`;
  signOut(auth);
}

/* ---------- data ---------- */
function start() {
  loaded = false; familyLoaded = false; whoAsked = false; whoLoaded = false; seedLoaded = false; whoMap = {}; render();
  syncMine(); unsubs.push(() => { if (mineUnsub) { mineUnsub(); mineUnsub = null; } myRecipes = []; });
  unsubs.push(onSnapshot(collection(db, "recipes"), s => {
    dbRecipes = s.docs.map(d => ({ ...d.data(), id: d.id })); rebuildRecipes(); loaded = true; syncLoves(); renderShell(); refresh(); maybeSeed();
  }, e => { if (e.code === "permission-denied") denied(); else toast("Can't reach the recipes right now."); }));
  unsubs.push(onSnapshot(collection(db, "comments"), s => {
    comments = s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (a.created || 0) - (b.created || 0)); if (["recipe", "lately"].includes(route().name)) render();
  }, () => { }));
  unsubs.push(onSnapshot(collection(db, "cooked"), s => {
    cooked = s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (b.created || 0) - (a.created || 0)); refresh();
  }, () => { }));
  unsubs.push(onSnapshot(collection(db, "who"), s => {
    whoMap = {}; s.docs.forEach(d => { const e = String(d.data().email || "").toLowerCase(); if (e) whoMap[d.id] = e; });
    whoLoaded = !(s.metadata && s.metadata.fromCache) || whoLoaded;
    syncSurprise(); syncFavs(); renderShell(); refresh(); maybeAskWho(); maybeSeed();
  }, () => { }));
  unsubs.push(onSnapshot(collection(db, "settings"), s => {
    const m = {}, all = {}; s.docs.forEach(d => { all[d.id] = d.data(); if (d.id.startsWith("favs-")) m[d.id.slice(5)] = arr(d.data().ids); }); allFavs = m; settingsDocs = all; settingsLoaded = true; renderShell(); refresh();
    if (route().name === "home" && maybeChristmas()) { }
  }, () => { }));
  unsubs.push(onSnapshot(doc(db, "settings", "seed"), s => {
    seedDone = s.exists() ? arr(s.data().done) : []; seedLoaded = true; rebuildRecipes(); renderShell(); refresh(); maybeSeed();
  }, () => { seedLoaded = true; }));
  unsubs.push(onSnapshot(doc(db, "settings", "family"), s => {
    if (s.exists()) {
      const v = s.data();
      family = {
        members: Array.isArray(v.members) && v.members.length ? v.members.filter(m => m && m.name).map(m => ({ name: String(m.name), photo: String(m.photo || "") || bFace(String(m.name)), email: "", birthday: /^\d{4}-\d{2}-\d{2}$/.test(m.birthday || "") ? m.birthday : "" })) : DEFAULT_FAMILY,
        photo: String(v.photo || "") || "b:" + BUILTIN.family,
        moments: Array.isArray(v.moments) ? v.moments.map(m => typeof m === "string" ? { id: m, by: "", created: 0 } : { id: String(m?.id || ""), by: String(m?.by || ""), created: +m?.created || 0 }).filter(m => m.id && !isB(m.id)) : [],
        hidden: Array.isArray(v.hidden) ? v.hidden.map(String).filter(isB) : []
      };
    }
    familyLoaded = true;
    syncSurprise();
    renderShell(); refresh();
    maybeAskWho();
  }, () => { }));
}
/* ---------- secret birthday card for Mom ---------- */
function mamaBirthday() { return family.members.find(m => m.name === "Mama")?.birthday || ""; }
function nextMomBirthday() {
  const b = mamaBirthday(); if (!b) return null;
  const [, mo, d] = b.split("-").map(Number); const now = new Date(); now.setHours(0, 0, 0, 0);
  let next = new Date(now.getFullYear(), mo - 1, d); if (next < now) next = new Date(now.getFullYear() + 1, mo - 1, d);
  return next;
}
/* what the kids are writing for right now: Christmas Eve or Mom's birthday, whichever comes first */
function nextOccasion() {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let x = xmasEve(now.getFullYear()); if (x < now.getTime()) x = xmasEve(now.getFullYear() + 1);
  const b = nextMomBirthday();
  if (b && b.getTime() < x) return { kind: "birthday", t: b.getTime(), date: b };
  return { kind: "christmas", t: x, date: new Date(x) };
}
function syncSurprise() {
  const key = me() ? (me().name === "Mama" ? "mama" : "kid") : "";
  if (key === surpriseKey) return;
  surpriseKey = key; if (surpriseUnsub) { surpriseUnsub(); surpriseUnsub = null; } surprises = [];
  if (!key) return;
  const q = key === "mama" ? query(collection(db, "surprise"), where("revealAt", "<=", Date.now() - 120000)) : collection(db, "surprise");
  surpriseUnsub = onSnapshot(q, s => { surprises = s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (a.created || 0) - (b.created || 0)); refresh(); }, () => { });
  unsubs.push(() => { if (surpriseUnsub) surpriseUnsub(); surpriseUnsub = null; surpriseKey = ""; });
}
function surprisePanel() {
  const my = me(); if (!my) return "";
  if (my.name === "Mama") return "";
  const o = nextOccasion(), xm = o.kind === "christmas";
  const days = Math.round((o.t - new Date().setHours(0, 0, 0, 0)) / 86400000);
  const forThis = surprises.filter(x => x.revealAt === o.t);
  const when = days === 0 ? "today!" : `in ${days} day${days === 1 ? "" : "s"}`;
  return `<section class="panel secret${xm ? " xmas-card" : ""}"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2>${xm ? "Secret Christmas letters for Mom" : "Secret birthday card for Mom"}</h2>
      <div class="muted" style="font-size:15px">${xm ? `Mom can't see this. From Christmas Eve (${when}), the first time she opens the app from her home screen, she sees a big “Merry Christmas” and can read your letters one by one in the little note on her start page.` : `Mom can't see this. On her birthday (${when}), she sees a big “Happy Birthday” and can read your messages one by one in the little letter on her start page.`}</div></div><span class="shh">Shh!</span></div>
    <a class="btn small ghost" href="#${xm ? "christmas" : "birthday"}-preview" style="align-self:flex-start">${ic("play", 16)}Preview what Mom will see</a>
    ${forThis.length ? `<div class="bnotes">${forThis.map(x => `<div class="bnote">${face(member(x.by))}<div><div class="bwho">${esc(dn(x.by))}${x.by === my.name ? ` · <button type="button" class="linkish" data-rms="${esc(x.id)}">delete</button>` : ""}</div><div class="btext">${esc(x.text)}</div></div></div>`).join("")}</div>` : ""}
    <form class="row" id="sform"><input id="sIn" maxlength="600" placeholder="${xm ? "Write your Christmas letter to Mom…" : "Write something for Mom…"}" aria-label="Secret message for Mom" style="flex:1 1 240px;min-height:50px;border-radius:999px;border:2px solid var(--line);padding:0 18px;font-size:16px;background:#fff"><button class="btn terra" type="submit">Add to the ${xm ? "letters" : "card"}</button></form></section>`;
}
function bindSurprise() {
  const f = $("#sform"); if (f) f.onsubmit = async e => {
    e.preventDefault(); const text = $("#sIn").value.trim(); const o = nextOccasion(); if (!text) return;
    $("#sIn").value = "";
    try { await setDoc(doc(db, "surprise", newId()), { by: meName(), text, revealAt: o.t, kind: o.kind, created: Date.now() }); toast(o.kind === "christmas" ? "Added to Mom's Christmas letters ♡" : "Added to Mom's secret card ♡"); } catch (err) { toast(err?.code === "permission-denied" ? "Your account still counts as Mom (test setting), so it can't write Mom a secret letter. Irene needs to do the handover step first." : "Couldn't save. Check the internet."); }
  };
  document.querySelectorAll("[data-rms]").forEach(b => b.onclick = async () => { if (await ask("Delete your message?", "It will be taken off Mom's card.", "Delete")) deleteDoc(doc(db, "surprise", b.dataset.rms)).catch(() => { }); });
}

const saveFamily = () => setDoc(doc(db, "settings", "family"), family).catch(() => toast("Couldn't save. Check the internet."));

/* first time on a new account: who are you? (locked once chosen) */
/* the heart is personal: each person's favourites live in their own list (settings/favs-<name>) */
let myFavs = [], favKey = "", favUnsub = null;
const isFav = r => myFavs.includes(r.id);
let allFavs = {}; /* whoId(name) -> recipe ids, from every person's heart list */
function loversOf(r) {
  return family.members.map(m => m.name).filter(n => (me() && n === me().name) ? myFavs.includes(r.id) : arr(allFavs[whoId(n)]).includes(r.id));
}
function syncFavs() {
  const k = me() ? "favs-" + whoId(me().name) : "";
  if (k === favKey) return;
  favKey = k; if (favUnsub) { favUnsub(); favUnsub = null; } myFavs = [];
  if (!k) return;
  favUnsub = onSnapshot(doc(db, "settings", k), s => { myFavs = s.exists() ? arr(s.data().ids) : []; syncLoves(); renderShell(); refresh(); }, () => { });
}
function syncLoves() { }
function toggleFav(r) {
  if (!me()) return toast("Tell us who you are first");
  const next = isFav(r) ? myFavs.filter(x => x !== r.id) : [...myFavs, r.id];
  myFavs = next; renderShell(); refresh();
  setDoc(doc(db, "settings", favKey), { ids: next }).catch(() => toast("Couldn't save."));
}
/* Mom's own Google account is recognized by itself: no "Who are you?" for her, so the Christmas greeting comes right after she signs in */
const MOM_EMAIL = "carolyngitsis@gmail.com";
function maybeAskWho() {
  if (!(familyLoaded && whoLoaded && !me() && !whoAsked)) return;
  whoAsked = true;
  if (myEmail === MOM_EMAIL && !emailOf("Mama")) { setDoc(doc(db, "who", whoId("Mama")), { email: myEmail, at: Date.now() }).catch(() => { whoAmI(); }); return; }
  whoAmI();
}
function whoAmI() {
  const free = family.members.filter(m => !emailOf(m.name));
  open(`<h2>Who are you?</h2><p class="muted">Tap your name. This is saved for good, so pick carefully. If it goes wrong, Mom can fix it.</p>
    <div class="whoami">${free.map(m => `<button type="button" data-me="${esc(m.name)}">${face(m)}${esc(dn(m.name))}</button>`).join("")}</div>
    <button class="btn ghost wide" type="button" id="later">Not now</button>`);
  hydrateImages($("#box"));
  $("#box").querySelectorAll("[data-me]").forEach(b => b.onclick = async () => {
    const n = b.dataset.me;
    if (!(await ask(`You are ${dn(n)}?`, "This can't be changed later, except by Mom.", `Yes, I'm ${dn(n)}`))) { whoAmI(); return; }
    try { await setDoc(doc(db, "who", whoId(n)), { email: myEmail, at: Date.now() }); toast(`Hello, ${dn(n)}!`); }
    catch { toast(n === "Mama" ? "Only Mom's own account can be Mom" : "That name is already taken"); whoAsked = false; maybeAskWho(); }
  });
  $("#later").onclick = close;
}

/* ---------- shell ---------- */
const NAV = [
  ["home", "Home", "home"], ["recipes", "All recipes", "book"], ["paper", "Mom's handwritten", "pen"],
  ["web", "From the internet", "globe"], ["fav", "My favourites", "heart"], ["family", "Our family", "people"]
];
function renderShell() {
  const r = route().name;
  const counts = { recipes: recipes.length, paper: recipes.filter(x => x.source === "paper").length, web: recipes.filter(x => x.source === "web").length, fav: recipes.filter(isFav).length, mine: kitchenRecipes().length };
  const nav = seesKitchens() ? [...NAV.slice(0, 5), ["mine", "Our kitchens", "pot"], ...NAV.slice(5)] : NAV;
  const cur = { mrecipe: "mine", medit: "mine", mnew: "mine" }[r] || r;
  $("#sideNav").innerHTML = nav.map(([k, label, icon]) => `<a href="#${k}" ${cur === k ? 'aria-current="page"' : ""}${k === "mine" ? ' class="mine-link"' : ""}>${ic(icon, 20)}<span>${label}</span><span class="count">${counts[k] ?? ""}</span></a>`).join("")
    + `<a href="#" id="signout">${ic("out", 20)}<span>Sign out${meName() ? ` (${esc(dn(meName()))})` : ""}</span></a>`;
  $("#signout").onclick = e => { e.preventDefault(); signOut(auth); };
  $("#sidePhoto").innerHTML = family.photo ? `<img alt="Our family" data-img="${esc(family.photo)}">` : `<span class="ph">Tap to add a family photo</span>`;
  $("#sideFaces").innerHTML = family.members.map(m => face(m)).join("");
  document.querySelectorAll(".bottom a").forEach(a => a.dataset.tab === r ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  /* 4th bottom tab: Our kitchens for Mom and the girls, Our family for everyone else */
  const last = $(".bottom a[data-last]"); if (last) { const k = seesKitchens() ? "mine" : "family"; if (last.dataset.tab !== k) { last.dataset.tab = k; last.href = "#" + k; last.setAttribute("aria-label", k === "mine" ? "Our kitchens" : "Our family"); last.innerHTML = ""; } }
  const bi = { home: "home", recipes: "book", fav: "heart", mine: "pot", family: "people" };
  document.querySelectorAll(".bottom a").forEach(a => { if (!a.innerHTML) a.innerHTML = ic(bi[a.dataset.tab]); });
  document.querySelectorAll(".bottom a").forEach(a => (a.dataset.tab === r || ({ mrecipe: "mine", medit: "mine", mnew: "mine" }[r] === a.dataset.tab)) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const plus = $(".bottom .plus"); if (!plus.innerHTML) plus.innerHTML = ic("plus", 26, 2.8);
  document.querySelectorAll("#side [data-action=add], .bottom .plus").forEach(b => b.hidden = !canAdd());
  $("#bottom").style.gridTemplateColumns = canAdd() ? "" : "repeat(4,minmax(0,1fr))";
  hydrateImages($("#side"));
  handleShare();
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-action=add]")) { closeMenu(); addDialog(); }
  if (e.target.closest("[data-action=menu]")) $("#app").classList.add("menu-open");
});
const closeMenu = () => $("#app").classList.remove("menu-open");
$("#closeMenu").onclick = closeMenu; $("#scrim").onclick = closeMenu;
$("#sideNav").addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
$("#sidePhoto").addEventListener("click", closeMenu);

/* ---------- routing ---------- */
function route() {
  const [name, id] = location.hash.slice(1).split("/");
  return { name: name || "home", id: id ? decodeURIComponent(id) : "" };
}
let lastRoute = route().name;
addEventListener("hashchange", () => {
  const n = route().name;
  if (n !== lastRoute && !["recipe", "edit", "new", "mrecipe", "medit", "mnew"].includes(n) && !["recipe", "edit", "new", "mrecipe", "medit", "mnew"].includes(lastRoute)) filter = { q: "", cat: "", who: "", occ: "" };
  if (!n.endsWith("-preview") && previewLetters) { previewLetters = null; previewKind = ""; letterIdx = 0; hbdShown = false; }
  lastRoute = n; render(); renderShell(); scrollTo(0, 0);
});
function refresh() { const n = route().name; if (["edit", "new", "medit", "mnew"].includes(n) || !$("#ov").hidden && $("#box").dataset.keep) return; render(); }
function render() {
  clearInterval(slideTimer);
  const r = route(), v = $("#view"); v.onclick = null;
  if (!loaded && r.name !== "family") { v.innerHTML = `<div class="empty"><div class="spin"></div><h2>Warming up the kitchen…</h2></div>`; return; }
  const views = { home: viewHome, recipes: () => viewList("All recipes", () => true, "new"), paper: () => viewList("Mom's handwritten", x => x.source === "paper", "abc"), web: () => viewList("From the internet", x => x.source === "web", "abc"), fav: () => viewList("My favourites", isFav), recipe: viewRecipe, edit: viewEdit, new: viewEdit, mine: viewMine, mrecipe: viewMyRecipe, medit: viewEdit, mnew: viewEdit, family: viewFamily, lately: viewLately, "birthday-preview": viewBirthdayPreview, "christmas-preview": viewChristmasPreview };
  (views[r.name] || viewHome)(r);
  hydrateImages(v);
}

/* ---------- pieces ---------- */
const menuBtn = `<button class="icon-btn only-phone" data-action="menu" type="button" aria-label="Open menu">${ic("menu")}</button>`;
const searchBox = () => `<div class="sbox"><label class="search">${ic("search", 20)}<input id="q" type="search" autocomplete="off" placeholder="Search a recipe or ingredient…" aria-label="Search recipes" aria-controls="sugg" value="${esc(filter.q)}"></label><div class="sugg" id="sugg" role="listbox" hidden></div></div>`;
function chips() {
  return `<div class="chips scroll occ" id="occs"><span class="occ-label">Occasions</span><button class="chip plain" type="button" data-occ="" aria-pressed="${!filter.occ}">All</button>${OCCASIONS.map(o => `<button class="chip plain" type="button" data-occ="${esc(o)}" aria-pressed="${filter.occ === o}">${esc(o)}</button>`).join("")}</div>
  ${filter.occ || filter.cat || filter.q ? `<div class="row"><button class="btn small olive" type="button" id="clearF">${ic("close", 16, 2.6)}Show all recipes again</button><span class="muted" style="font-size:15px">Showing: ${esc([filter.q && `“${filter.q}”`, filter.occ, filter.cat].filter(Boolean).join(" · "))}</span></div>` : ""}
  <div class="chips scroll" id="cats"><button class="chip" type="button" data-cat="" aria-pressed="${!filter.cat}"><span class="dot" style="background:var(--accent)"></span>All</button>${CATS.filter(c => c.k !== "Other").map(c => `<button class="chip" type="button" data-cat="${c.k}" aria-pressed="${filter.cat === c.k}"><span class="dot" style="background:${c.c}"></span>${c.k}</button>`).join("")}</div>`;
}
const srcLabel = r => r.platform === "tiktok" ? "From TikTok" : r.platform === "instagram" ? "From Instagram" : r.source === "paper" ? "Mom's handwriting" : r.source === "web" ? "From the internet" : "Typed in";
/* German titles get lang="de" so long words like "Buttermilchdinkelplätzchen" break with a proper hyphen */
const titleLang = t => /[äöüßÄÖÜ]|chen\b|kuchen|brot|plätzchen|torte|suppe|salat|soße|sauce|strudel|nudeln|teig|mit |und |vom |von /i.test(t || "") ? ' lang="de"' : "";
function card(r) {
  const lovers = loversOf(r), c = cat(r.category), ings = arr(r.ingredients);
  return `<a class="card${/^https:\/\//i.test(r.image || "") ? " has-img" : ""}" href="#recipe/${encodeURIComponent(r.id)}" style="--cat:${c.c}">${webImg(r, "cimg")}
    <div class="kind"><span class="dot"></span>${esc(c.k)}${isFav(r) ? `<span class="fav" aria-label="Favourite">${ICON_FILLED_HEART}</span>` : ""}</div>
    <div class="t"${titleLang(r.title)}>${esc(r.title || "Untitled")}</div>
    ${ings.length ? `<div class="ing">${esc(ings.slice(0, 4).join(" · "))}${ings.length > 4 ? " …" : ""}</div>` : r.source === "paper" ? `<div class="ing">On Mom's handwritten page</div>` : ""}
    <div class="foot"><span class="src">${ic(r.source === "paper" ? "pen" : r.source === "web" ? "globe" : "book", 15)}${esc([r.time, srcLabel(r)].filter(Boolean).join(" · "))}</span><span class="stack">${lovers.slice(0, 4).map(n => face(member(n))).join("")}</span></div></a>`;
}
const ICON_FILLED_HEART = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON.heart}</svg>`;
/* ---------- search like Google: first letters, any word, no accents, small typos ---------- */
const norm = t => String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const words = t => norm(t).split(" ").filter(Boolean);
function near(a, b) { /* a and b differ by at most one letter (typo) */
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return d + (a.length - i) + (b.length - j) <= 1;
}
const searchCache = new WeakMap();
function searchData(r) {
  let d = searchCache.get(r);
  if (!d || d.src !== r) { d = { src: r, title: norm(r.title), tw: words(r.title), iw: words(arr(r.ingredients).join(" ")), other: norm([r.notes, r.story, cat(r.category).k].join(" ")) }; searchCache.set(r, d); }
  return d;
}
function searchScore(r, q) {
  const qs = words(q); if (!qs.length) return 1;
  const d = searchData(r), full = qs.join(" ");
  let total = d.title.startsWith(full) ? 100 : 0;
  for (const t of qs) {
    let best = 0;
    d.tw.forEach((w, i) => { if (w.startsWith(t)) best = Math.max(best, i === 0 ? 70 : 60); else if (t.length >= 4 && near(w.slice(0, t.length), t)) best = Math.max(best, 20); });
    if (!best && d.title.includes(t)) best = 30;
    if (!best && t.length >= 4 && d.tw.some(w => { for (let k = 0; k + t.length - 1 <= w.length; k++) if (near(w.slice(k, k + t.length), t) || near(w.slice(k, k + t.length + 1), t)) return true; return false; })) best = 18;
    if (!best && d.iw.some(w => w.startsWith(t))) best = 15;
    if (!best && t.length >= 3 && d.other.includes(t)) best = 8;
    if (!best) return 0;
    total += best;
  }
  return total;
}
function matches(r) {
  return (!filter.cat || r.category === filter.cat) && (!filter.occ || arr(r.occasions).includes(filter.occ)) && (!filter.who || loversOf(r).includes(filter.who))
    && (!filter.q.trim() || searchScore(r, filter.q) > 0);
}
/* first letter for the A–Z list: accents dropped, Greek titles go by their first Latin letter, anything else under "#" */
const abcKey = r => String(r.title || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
const abcLetter = r => { const c = (abcKey(r).match(/[A-Za-z]/) && /^[A-Za-z]/.test(abcKey(r))) ? abcKey(r)[0].toUpperCase() : "#"; return c; };
const byTitle = (a, b) => abcKey(a).localeCompare(abcKey(b), "de", { sensitivity: "base", numeric: true });
const sorted = (list, abc = false) => filter.q.trim()
  ? list.map(r => [searchScore(r, filter.q), r]).sort((a, b) => b[0] - a[0] || String(a[1].title).localeCompare(String(b[1].title))).map(x => x[1])
  : abc ? list.slice().sort((a, b) => (abcLetter(a) === "#") - (abcLetter(b) === "#") || byTitle(a, b))
  : list.slice().sort((a, b) => (b.created || 0) - (a.created || 0));
function suggest(q, box, input) {
  const mineMode = route().name === "mine", pre = mineMode ? "#mrecipe/" : "#recipe/";
  const hits = q.trim() ? (mineMode ? kitchenRecipes() : recipes).map(r => [searchScore(r, q), r]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || String(a[1].title).localeCompare(String(b[1].title))).slice(0, 7).map(x => x[1]) : [];
  box.hidden = !hits.length; input.setAttribute("aria-expanded", String(!!hits.length));
  box.innerHTML = hits.map((r, i) => `<a role="option" href="${pre}${encodeURIComponent(r.id)}" data-i="${i}" style="--cat:${cat(r.category).c}">${ic("search", 17)}<span class="st">${esc(r.title || "Untitled")}</span><span class="sk">${esc(cat(r.category).k)}</span></a>`).join("");
}
function bindFilters(rerender) {
  const q = $("#q"), sg = $("#sugg");
  if (q) {
    let on = -1;
    const mark = () => sg.querySelectorAll("a").forEach((a, i) => a.classList.toggle("on", i === on));
    q.oninput = () => { filter.q = q.value; on = -1; suggest(q.value, sg, q); rerender(true); };
    q.onfocus = () => suggest(q.value, sg, q);
    q.onblur = () => setTimeout(() => { sg.hidden = true; }, 350);
    /* tapping a suggestion opens the recipe right away (before the keyboard closes and the list hides) */
    sg.onpointerdown = e => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); sg.hidden = true; q.blur(); location.hash = a.getAttribute("href"); };
    sg.onclick = e => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); sg.hidden = true; location.hash = a.getAttribute("href"); };
    q.onkeydown = e => {
      const n = sg.hidden ? 0 : sg.querySelectorAll("a").length;
      if (e.key === "ArrowDown" && n) { e.preventDefault(); on = (on + 1) % n; mark(); }
      else if (e.key === "ArrowUp" && n) { e.preventDefault(); on = (on - 1 + n) % n; mark(); }
      else if (e.key === "Escape") { sg.hidden = true; }
      else if (e.key === "Enter") { e.preventDefault(); const a = on >= 0 && sg.querySelectorAll("a")[on]; sg.hidden = true; if (a) location.hash = a.getAttribute("href"); else { q.blur(); const res = $("#res"); res && res.scrollIntoView({ behavior: "smooth", block: "start" }); } }
    };
  }
  const c = $("#cats"); if (c) c.onclick = e => { const b = e.target.closest("[data-cat]"); if (!b) return; filter.cat = b.dataset.cat; rerender(); };
  const o = $("#occs"); if (o) o.onclick = e => { const b = e.target.closest("[data-occ]"); if (!b) return; filter.occ = !b.dataset.occ || filter.occ === b.dataset.occ ? "" : b.dataset.occ; rerender(); };
  const cl = $("#clearF"); if (cl) cl.onclick = () => { filter = { q: "", cat: "", who: "", occ: "" }; render(); };
}
function results(list, emptyText, abc = false) {
  if (!list.length) return `<div class="empty"><h2>Nothing here yet</h2><p>${emptyText}</p>${canAdd() ? `<button class="btn olive" type="button" data-action="add">+ Add a recipe</button>` : ""}</div>`;
  /* "All recipes": newest first with a small heading; Mom's handwritten and From the internet: A–Z with letters */
  if (abc === "new" && !filter.q.trim()) return `<h3 class="abc-head">Newest first</h3><div class="grid">${list.map(card).join("")}</div>`;
  if (abc === "abc" && !filter.q.trim()) {
    const groups = []; list.forEach(r => { const l = abcLetter(r); if (!groups.length || groups[groups.length - 1][0] !== l) groups.push([l, []]); groups[groups.length - 1][1].push(r); });
    return groups.map(([l, rs]) => `<h3 class="abc-head">${l}</h3><div class="grid">${rs.map(card).join("")}</div>`).join("");
  }
  return `<div class="grid">${list.map(card).join("")}</div>`;
}
function post(c, withRecipe = true) {
  const r = recipes.find(x => x.id === c.recipeId);
  return `<article class="post">${c.photo ? `<div class="pimg"><img alt="" data-img="${esc(c.photo)}"></div>` : ""}
    <div class="pb"><div class="who">${face(member(c.by))}<span>${esc(dn(c.by || "Someone"))} cooked ${withRecipe && r ? `<a href="#recipe/${encodeURIComponent(r.id)}" style="text-decoration:underline">${esc(r.title)}</a>` : "it"}</span></div>
    ${c.text ? `<div class="txt">“${esc(c.text)}”</div>` : ""}<div class="when">${ago(c.created)}</div>
    ${c.by && c.by === meName() ? `<button class="btn small ghost" type="button" data-rmpost="${esc(c.id)}" style="align-self:flex-start">Remove</button>` : ""}</div></article>`;
}
function bindPosts(root) {
  root.querySelectorAll("[data-rmpost]").forEach(b => b.onclick = async () => {
    if (!(await ask("Remove this post?", "It disappears for everyone.", "Remove"))) return;
    const c = cooked.find(x => x.id === b.dataset.rmpost); await deleteDoc(doc(db, "cooked", b.dataset.rmpost)).catch(() => { });
    if (c?.photo) deleteDoc(doc(db, "images", c.photo)).catch(() => { });
  });
}
function nextBirthdays(days = 10) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return family.members.filter(m => m.birthday).map(m => {
    const [, mo, d] = m.birthday.split("-").map(Number);
    let next = new Date(now.getFullYear(), mo - 1, d); if (next < now) next = new Date(now.getFullYear() + 1, mo - 1, d);
    return { m, next, inDays: Math.round((next - now) / 86400000) };
  }).filter(x => x.inDays <= days).sort((a, b) => a.inDays - b.inDays);
}
const dayWord = (n, date) => n === 0 ? "today" : n === 1 ? "tomorrow" : `on ${date.toLocaleDateString("en-GB", { weekday: "long" })}`;

/* ---------- views ---------- */
function viewHome() {
  const my = me(), isMom = my?.name === "Mama";
  const h = new Date().getHours(), greet = h < 11 ? "Good morning" : h < 17 ? "Hello" : "Good evening";
  const list = sorted(recipes.filter(matches));
  const ms = moments();
  const bdays = nextBirthdays().filter(x => !(x.m.name === "Mama" && (isMom || previewLetters)));
  const tile = (m, i) => m ? `<a class="small" href="#family"><img alt="" data-img="${esc(m.id)}" data-small id="showS${i}"></a>` : `<a class="small" href="#family" style="display:grid;place-items:center;font-weight:800">+ Add photos</a>`;
  $("#view").innerHTML = `${previewLetters ? `<div class="preview-bar">${ic("cake", 20)}<span>Preview of Mom's ${previewKind === "christmas" ? "Christmas" : "birthday"}. Tap the little letter to read the messages.</span><a class="btn small" href="#home">Back to normal</a></div>` : ""}
  <div class="home-top"><div class="home-left"><div class="hello">${menuBtn}${face(my || member("Mama"))}<div><div class="script">${greet}${my ? ", " + esc(dn(my.name)) : ""}</div><h1>${(previewLetters && previewKind === "christmas") || (!previewLetters && isMom && isChristmasTime()) ? "Merry Christmas, Mom!" : previewLetters || (isMom && isMomBirthdayToday()) ? "Happy birthday, Mom!" : isMom || !my ? "What are we cooking today?" : "Welcome home!"}</h1></div></div><div class="home-search">${searchBox()}</div></div>${letter(isMom || !my, "l-wide")}</div>
  ${canAdd() ? `<div class="adds">
    <button class="add olive" type="button" data-new="paper">${ic("camera", 30)}<span><b>Photo of a paper recipe</b><span>Photo or file, it's read for you</span></span></button>
    <button class="add terra" type="button" data-new="web">${ic("globe", 30)}<span><b>From a website</b><span>Paste the link, the rest fills in</span></span></button>
    <button class="add gold" type="button" data-new="own">${ic("pen", 30)}<span><b>Type it myself</b><span>Write a new one</span></span></button>
  </div>` : ""}
  ${letter(isMom || !my, "l-phone")}
  ${surprisePanel()}
  ${ms.length ? `<div class="moments-show" id="show">
      <div class="big"><img class="bg" alt="" aria-hidden="true" data-img="${esc(ms[0].id)}" data-small id="showBg"><img alt="Family photo" data-img="${esc(ms[0].id)}" id="showImg"><div class="cap"><span><span class="k">Family moments</span><span class="w" id="showCap">${ms[0].by ? "From " + esc(dn(ms[0].by)) : ""}</span></span><span class="w" id="showNum">1 / ${ms.length}</span></div></div>
      ${tile(ms[1], 1)}${tile(ms[2], 2)}
    </div>` : `<div class="panel moments-empty"><div><h2>Family moments</h2><div class="muted" style="font-size:15px">Everyone can add photos here. They change by themselves.</div></div><a class="btn olive" href="#family">${ic("photo", 20)}Add photos</a></div>`}
  ${bdays.map(({ m, next, inDays }) => { const fav = recipes.filter(r => loversOf(r).includes(m.name)); return `<div class="bday">${face(m)}<div style="flex:1 1 220px"><b>${esc(dn(m.name))}'s birthday is ${dayWord(inDays, next)}!</b>${fav.length ? `Favourite${fav.length > 1 ? "s" : ""}: ${fav.slice(0, 3).map(r => `<a href="#recipe/${encodeURIComponent(r.id)}">${esc(r.title)}</a>`).join(", ")}${fav.length > 3 ? ` <button class="linkish more-fav" type="button" data-allfav="${esc(m.name)}">and ${fav.length - 3} more</button>` : ""}` : "No favourite dish saved yet."}</div>${ic("cake", 34)}</div>`; }).join("")}
  ${canAdd() ? finderPanel() : ""}
  ${chips()}
  <div id="res">${recipes.length ? results(list.slice(0, filter.q || filter.cat || filter.occ ? 200 : 8), "No recipe matches. Try another word.") : `<div class="empty"><h2>Your cookbook is waiting</h2><p>${canAdd() ? "Start with a favourite: take a photo of a paper recipe, or save one from a website." : "Mom's recipes will show up here as soon as she adds them."}</p></div>`}</div>
  ${recipes.length ? `<button class="pick" id="pick" type="button"><span class="pick-ic">${ic("pot", 26)}</span><span><b>What should I cook today?</b><span>Let the family's favourites decide</span></span></button>` : ""}
  <section class="panel whobox"><div class="who"><div style="flex:1 1 200px"><h2>Who loves what?</h2><div class="muted" style="font-size:15px">Tap someone to see their favourites</div></div>
    <div class="people" id="people">${family.members.map(m => `<button class="person" type="button" data-who="${esc(m.name)}" aria-pressed="${whoSel === m.name}">${face(m)}${esc(dn(m.name))}</button>`).join("")}</div></div>
    <div id="whoRes">${whoResults()}</div></section>
  <footer class="dedication">Made with love for Mom, from all of us ♡</footer>`;
  bindFilters(soft => { if (soft) { const l = sorted(recipes.filter(matches)); $("#res").innerHTML = results(l, "No recipe matches. Try another word."); hydrateImages($("#res")); } else render(); });
  $("#view").querySelectorAll("[data-new]").forEach(b => b.onclick = () => startNew(b.dataset.new));
  const showWho = (name, toggle) => {
    whoSel = toggle && whoSel === name ? "" : name;
    $("#people").querySelectorAll("[data-who]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.who === whoSel)));
    $("#whoRes").innerHTML = whoResults(); hydrateImages($("#whoRes"));
    if (whoSel) $("#whoRes").scrollIntoView({ behavior: "smooth", block: toggle ? "nearest" : "start" });
  };
  $("#people").onclick = e => { const b = e.target.closest("[data-who]"); if (b) showWho(b.dataset.who, true); };
  $("#view").querySelectorAll("[data-allfav]").forEach(b => b.onclick = () => showWho(b.dataset.allfav, false));
  bindSticky(); bindSurprise(); bindFinder();
  if (!hbdShown && previewLetters) { hbdShown = true; previewKind === "christmas" ? showMerryChristmas() : showHappyBirthday(); }
  else if (!hbdShown && isMom && isMomBirthdayToday()) { hbdShown = true; showHappyBirthday(); }
  else maybeChristmas();
  const pk = $("#pick"); if (pk) pk.onclick = () => pickDialog();
  if (ms.length > 1) {
    slideIdx = 0;
    const setImg = async (el, m, small) => { if (!el || !m) return; const src = await loadImg(m.id, small); if (okSrc(src)) el.src = src; };
    slideTimer = setInterval(async () => {
      const img = $("#showImg"); if (!img) return clearInterval(slideTimer);
      slideIdx = (slideIdx + 1) % ms.length; const m = ms[slideIdx];
      const src = await loadImg(m.id); if (!okSrc(src)) return;
      const pre = new Image(); pre.src = src; await pre.decode?.().catch(() => { });
      img.style.opacity = 0; setTimeout(() => { img.src = src; img.style.opacity = 1; }, 400);
      setImg($("#showBg"), m, true);
      $("#showCap").textContent = m.by ? `From ${dn(m.by)}` : "";
      $("#showNum").textContent = `${slideIdx + 1} / ${ms.length}`;
      setImg($("#showS1"), ms[(slideIdx + 1) % ms.length], true); setImg($("#showS2"), ms[(slideIdx + 2) % ms.length], true);
    }, 6000);
  }
}
function previewOf(kind) {
  const t = kind === "christmas" ? nextOccasion().kind === "christmas" ? nextOccasion().t : 0 : nextMomBirthday()?.getTime();
  const real = me() && me().name !== "Mama" && t ? surprises.filter(x => x.revealAt === t).map(x => ({ text: String(x.text || ""), by: String(x.by || ""), kind })) : [];
  if (!previewLetters || previewKind !== kind) { previewKind = kind; previewLetters = real.length ? real : kind === "christmas" ? SAMPLE_XMAS : SAMPLE_LETTERS; letterIdx = 0; hbdShown = false; }
  viewHome();
}
function viewBirthdayPreview() { previewOf("birthday"); }
function viewChristmasPreview() { previewOf("christmas"); }
function whoResults() {
  if (!whoSel) return "";
  const l = sorted(recipes.filter(r => loversOf(r).includes(whoSel)));
  return `<h3 class="whoh">${esc(dn(whoSel))} loves ${l.length ? `${l.length} recipe${l.length === 1 ? "" : "s"}` : "…"}</h3>`
    + (l.length ? `<div class="grid">${l.map(card).join("")}</div>` : `<p class="muted" style="margin:0">No favourites saved for ${esc(dn(whoSel))} yet. When ${esc(dn(whoSel))} taps the heart on a recipe, it shows up here.</p>`);
}
function viewList(title, pred, mode = "") {
  const list = sorted(recipes.filter(pred).filter(matches), mode === "abc");
  $("#view").innerHTML = `<div class="top"><div class="hello">${menuBtn}<h1>${esc(title)}</h1></div>${searchBox()}</div>${chips()}
  ${filter.who ? `<div class="row"><span class="chip plain">Loved by ${esc(filter.who)}</span><button class="btn small ghost" id="clearWho" type="button">Show everyone's</button></div>` : ""}
  <div id="res">${results(list, recipes.length ? "No recipe matches here." : "Add the first recipe and it shows up here.", mode)}</div>`;
  bindFilters(soft => { if (soft) { $("#res").innerHTML = results(sorted(recipes.filter(pred).filter(matches), mode === "abc"), "No recipe matches here.", mode); hydrateImages($("#res")); } else render(); });
  const cw = $("#clearWho"); if (cw) cw.onclick = () => { filter.who = ""; render(); };
}
/* ---------- My Kitchen (private) ---------- */
const mcard = r => card(r).replace('href="#recipe/', 'href="#mrecipe/').replace("On Mom's handwritten page", "On the photo")
  .replace('<div class="foot"><span class="src">', `<div class="foot"><span class="src">${r.owner === myEmail ? "My kitchen · " : ownerName(r) ? esc(ownerName(r)) + "'s kitchen · " : ""}`);
function mineList() { return sorted(kitchenRecipes().filter(r => (!kitchenWho || r.owner === kitchenWho) && (!filter.cat || r.category === filter.cat) && (!filter.q.trim() || searchScore(r, filter.q) > 0))); }
function mineResults() {
  const list = mineList();
  if (mineBlocked) return `<div class="empty"><h2>Almost ready</h2><p>Our kitchens still need a one-time setup step from Irene.</p></div>`;
  if (!kitchenRecipes().length && !isGirl()) return `<div class="empty"><h2>Nothing here yet</h2><p>When Lydia, Irene or Daphne save a recipe, it shows up here.</p></div>`;
  if (!kitchenRecipes().length) return `<div class="empty"><h2>Your own little cookbook</h2><p>Save the recipes you love here: a photo of a recipe, a link from a website, or type it in yourself.</p><button class="btn olive" type="button" data-madd>+ Add your first recipe</button></div>`;
  if (!list.length) return `<div class="empty"><h2>Nothing found</h2><p>No recipe matches here.</p></div>`;
  return `<div class="grid">${list.map(mcard).join("")}</div>`;
}
function viewMine() {
  if (!seesKitchens()) { location.hash = "#home"; return; }
  const whoChips = [["", "Everyone"], ...(isGirl() ? [[myEmail, "Mine"]] : []), ...GIRLS.filter(e => e !== myEmail).map(e => [e, GIRL_NAME[e]])];
  $("#view").innerHTML = `<div class="top"><div class="hello">${menuBtn}<h1>Our kitchens</h1></div>${searchBox()}</div>
  <div class="row mine-head"><p class="mine-lock">${ic("people", 18)}Lydia's, Irene's and Daphne's own recipes. Mom and the girls can see them, to get ideas from each other.</p>${isGirl() ? `<button class="btn olive" type="button" data-madd>${ic("plus", 18, 2.6)}Add a recipe</button>` : ""}</div>
  <div class="chips scroll who-chips" id="kwho">${whoChips.map(([e, l]) => `<button class="chip who-chip" type="button" data-kwho="${e}" aria-pressed="${kitchenWho === e}">${e ? face(member(GIRL_NAME[e]), "face who-face") : `<span class="who-all">${ic("people", 18)}</span>`}<span>${l}</span></button>`).join("")}</div>
  ${filter.cat || filter.q ? `<div class="row"><button class="btn small olive" type="button" id="clearF">${ic("close", 16, 2.6)}Show all again</button></div>` : ""}
  <div class="chips scroll" id="cats"><button class="chip" type="button" data-cat="" aria-pressed="${!filter.cat}"><span class="dot" style="background:var(--accent)"></span>All</button>${CATS.filter(c => c.k !== "Other").map(c => `<button class="chip" type="button" data-cat="${c.k}" aria-pressed="${filter.cat === c.k}"><span class="dot" style="background:${c.c}"></span>${c.k}</button>`).join("")}</div>
  <div id="res">${mineResults()}</div>`;
  bindFilters(soft => { if (soft) { $("#res").innerHTML = mineResults(); hydrateImages($("#res")); } else render(); });
  hydrateImages($("#kwho"));
  $("#view").onclick = e => { if (e.target.closest("[data-madd]")) addDialog(true); const k = e.target.closest("[data-kwho]"); if (k) { kitchenWho = k.dataset.kwho; render(); } };
}
function viewMyRecipe({ id }) {
  $("#view").onclick = null;
  if (!seesKitchens()) { location.hash = "#home"; return; }
  const r = kitchenRecipes().find(x => x.id === id), own = !!r && r.owner === myEmail;
  if (!r) { $("#view").innerHTML = `<div class="empty">${mineBlocked || myRecipes.length || !mineUnsub ? "" : `<div class="spin"></div>`}<h2>This recipe isn't here</h2><p><a class="btn olive" href="#mine">Back to Our kitchens</a></p></div>`; return; }
  const c = cat(r.category), pages = arr(r.pages), ings = arr(r.ingredients), steps = arr(r.steps);
  if (!pages.length && recipeTab === "pages") recipeTab = "ing";
  $("#view").innerHTML = `<div class="row rbar"><a class="btn small ghost" href="#mine">${ic("back", 18)}Our kitchens</a></div><div class="recipe">
  <div style="display:flex;flex-direction:column;gap:18px">
    ${socialEmbed(r) ? "" : webImg(r, "rimg")}
    <div class="panel" style="display:flex;flex-direction:column;gap:14px">
      <span class="kindtag" style="--cat:${c.cRaw || c.c}"><span class="dot"></span>${esc(c.k)} · ${r.source === "paper" ? "Photo of a recipe" : srcLabel(r)}</span>
      <h1${titleLang(r.title)}>${esc(r.title || "Untitled")}</h1>
      <div class="facts">
        <span class="fact" style="background:#ece0c9">${ic("clock", 20)}${esc(r.time || "–")}</span>
        <span class="fact" style="background:#e3e6d0">${ic("users", 20)}${r.servings ? "Serves " + esc(r.servings) : "–"}</span>
        <span class="fact" style="background:${c.fact}">${ic("pot", 20)}${esc(c.k)}</span>
      </div>
      <p class="mine-lock">${ic("pot", 18)}${own ? "From my kitchen. Mom and my sisters can see it." : `From ${esc(ownerName(r))}'s kitchen`}</p>
      ${safeUrl(r.url) ? `<a class="btn ghost small" href="${esc(r.url)}" target="_blank" rel="noopener">${ic(r.platform ? "video" : "globe", 18)}${r.platform ? "Open in " + socialName(r.platform) : "Open the website"}</a>` : ""}
      ${own ? `<div class="row"><a class="btn small" href="#medit/${encodeURIComponent(r.id)}">${ic("pen", 18)}Edit</a><button class="btn small danger" id="del" type="button">${ic("trash", 18)}Delete</button></div>`
        : isGirl() ? `<div class="row"><button class="btn small olive" id="copyMine" type="button">${ic("plus", 18, 2.6)}Save to my kitchen</button></div>` : ""}
    </div>
  </div>
  <div style="display:flex;flex-direction:column;gap:16px">
    ${socialVideo(r)}
    ${pages.length ? `<div class="tabs" role="tablist"><button type="button" role="tab" data-tab="ing" aria-selected="${recipeTab === "ing"}">Recipe</button><button type="button" role="tab" data-tab="pages" aria-selected="${recipeTab === "pages"}">Photo${pages.length > 1 ? "s" : ""}</button></div>` : ""}
    ${recipeTab === "pages" ? `<div class="pages">${pages.map(p => `<button type="button" data-big="${esc(p)}" style="border:0;padding:0;background:none"><img alt="Recipe page" data-img="${esc(p)}"></button>`).join("")}</div>` : `
      ${ings.length ? `<h2>Ingredients</h2><ul class="ings" id="ings">${ings.map((t, i) => `<li data-k="${i}" class="${ticked.has(r.id + ":" + i) ? "done" : ""}"><span class="tick">${ic("check", 15, 3)}</span><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}
      ${steps.length ? `<h2>How to make it</h2><ol class="steps">${steps.map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ol>` : ""}
      ${r.notes ? `<div class="note"><div class="label">My note</div><div>${esc(r.notes)}</div></div>` : ""}
      ${!ings.length && !steps.length && !r.notes ? `<div class="empty"><p>${pages.length ? "This recipe is on the photo. Tap “Photo” above." : "Nothing written down yet."}</p><a class="btn small" href="#medit/${encodeURIComponent(r.id)}">Add ingredients and steps</a></div>` : ""}`}
    ${r.story ? `<div class="story"><div class="label">The story behind it</div><p>${esc(r.story)}</p></div>` : ""}
  </div></div>`;
  $("#view").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { recipeTab = b.dataset.tab; render(); });
  const il = $("#ings"); if (il) il.onclick = e => { const li = e.target.closest("li"); if (!li) return; const k = r.id + ":" + li.dataset.k; ticked.has(k) ? ticked.delete(k) : ticked.add(k); li.classList.toggle("done"); };
  $("#view").querySelectorAll("[data-big]").forEach(b => b.onclick = async () => { const src = await loadImg(b.dataset.big); if (!okSrc(src)) return; zoomView(src); });
  const cp = $("#copyMine"); if (cp) cp.onclick = async () => {
    const id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const { mine, id: _i, owner: _o, created: _c, ...rest } = r;
    try { await setDoc(doc(db, "mine", id), { ...rest, owner: myEmail, created: Date.now(), notes: [rest.notes, `From ${ownerName(r)}'s kitchen`].filter(Boolean).join("\n") }); toast(`Saved to your kitchen ♡`); location.hash = "#mrecipe/" + id; }
    catch { toast("Couldn't save it. Please try again."); }
  };
  const dl = $("#del"); if (dl) dl.onclick = async () => { if (await ask("Delete this recipe?", `“${r.title || "Untitled"}” will be gone from My Kitchen.`, "Delete")) { await deleteDoc(doc(db, "mine", r.id)).catch(() => toast("Couldn't delete.")); for (const p of pages) if (String(p).startsWith("m-")) deleteDoc(doc(db, "myimages", p)).catch(() => { }); location.hash = "#mine"; } };
}
function viewRecipe({ id }) {
  const r = recipes.find(x => x.id === id);
  if (!r) { $("#view").innerHTML = `<div class="empty"><h2>This recipe isn't here any more</h2><p><a class="btn olive" href="#home">Back home</a></p></div>`; return; }
  const c = cat(r.category), lovers = loversOf(r), pages = arr(r.pages), ings = arr(r.ingredients), steps = arr(r.steps);
  const posts = cooked.filter(x => x.recipeId === r.id);
  /* a handwritten recipe opens on Mom's page first; switching to "Recipe" stays until another recipe is opened */
  if (lastRecipeId !== r.id) { lastRecipeId = r.id; recipeTab = pages.length && r.source === "paper" ? "pages" : "ing"; }
  if (!pages.length && recipeTab === "pages") recipeTab = "ing";
  $("#view").innerHTML = `<div class="row rbar" style="justify-content:space-between"><a class="btn small ghost" href="#recipes">${ic("back", 18)}All recipes</a>
      <button class="icon-btn" id="fav" type="button" aria-label="${isFav(r) ? "Remove from my favourites" : "Add to my favourites"}" style="color:var(--terra)">${isFav(r) ? ICON_FILLED_HEART.replace('width="18" height="18"', 'width="22" height="22"') : ic("heart", 22, 2.4)}</button></div><div class="recipe">
  <div style="display:flex;flex-direction:column;gap:18px">
    ${socialEmbed(r) ? "" : webImg(r, "rimg")}
    <div class="panel" style="display:flex;flex-direction:column;gap:14px">
      <span class="kindtag" style="--cat:${c.cRaw || c.c}"><span class="dot"></span>${esc(c.k)} · ${srcLabel(r)}${r.addedBy && r.addedBy !== "Mama" ? " · added by " + esc(dn(r.addedBy)) : ""}</span>
      <h1${titleLang(r.title)}>${esc(r.title || "Untitled")}</h1>
      ${arr(r.occasions).length ? `<div class="row" style="gap:6px">${arr(r.occasions).map(o => `<span class="chip plain" style="min-height:34px;padding:4px 12px;font-size:14px;box-shadow:none;border:1.5px solid var(--line)">${esc(o)}</span>`).join("")}</div>` : ""}
      <div class="facts">
        <span class="fact" style="background:#ece0c9">${ic("clock", 20)}${esc(r.time || "–")}</span>
        <span class="fact" style="background:#e3e6d0">${ic("users", 20)}${r.servings ? "Serves " + esc(r.servings) : "–"}</span>
        <span class="fact" style="background:${c.fact}">${ic("pot", 20)}${esc(c.k)}</span>
      </div>
      <button class="btn terra wide" id="cookedIt" type="button">${ic("camera", 18)}I cooked it!</button>
      <div><div class="label" style="color:var(--muted)">Who loves it? <span style="text-transform:none;letter-spacing:0;font-weight:600">(tap the ♡ above)</span></div><div class="lovers">${family.members.map(m => `<span class="lover${lovers.includes(m.name) ? " loved" : ""}">${face(m)}${esc(dn(m.name))}${lovers.includes(m.name) ? ` <span class="lheart">${ICON_FILLED_HEART}</span>` : ""}</span>`).join("")}</div></div>
      ${safeUrl(r.url) ? `<a class="btn ghost small" href="${esc(r.url)}" target="_blank" rel="noopener">${ic(r.platform ? "video" : "globe", 18)}${r.platform ? "Open in " + socialName(r.platform) : "Open the website"}</a>` : ""}
      ${canAdd() ? `<div class="row"><a class="btn small" href="#edit/${encodeURIComponent(r.id)}">${ic("pen", 18)}Edit</a><button class="btn small danger" id="del" type="button">${ic("trash", 18)}Delete</button></div>` : ""}
    </div>
    <div class="bg-quote" aria-hidden="true"><span class="q1">The kitchen is</span><span class="q2">the heart</span><span class="q3">of the home</span><svg viewBox="0 0 220 30" width="200" height="28"><path d="M4 15 C 50 15, 70 15, 96 15" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M124 15 C 150 15, 170 15, 216 15" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M110 23 C 96 13, 100 5, 106 6 C 109 6.5, 110 9, 110 10 C 110 9, 111 6.5, 114 6 C 120 5, 124 13, 110 23 Z" fill="currentColor"/></svg></div>
  </div>
  <div style="display:flex;flex-direction:column;gap:16px">
    ${socialVideo(r)}
    ${pages.length ? `<div class="tabs" role="tablist"><button type="button" role="tab" data-tab="pages" aria-selected="${recipeTab === "pages"}">Mom's page${pages.length > 1 ? "s" : ""}</button><button type="button" role="tab" data-tab="ing" aria-selected="${recipeTab === "ing"}">Recipe</button></div>` : ""}
    ${recipeTab === "pages" ? `<div class="pages">${pages.map(p => `<button type="button" data-big="${esc(p)}" style="border:0;padding:0;background:none"><img alt="Original recipe page" data-img="${esc(p)}"></button>`).join("")}</div>` : `
      ${ings.length ? `<h2>Ingredients</h2><ul class="ings" id="ings">${ings.map((t, i) => `<li data-k="${i}" class="${ticked.has(r.id + ":" + i) ? "done" : ""}"><span class="tick">${ic("check", 15, 3)}</span><span>${esc(t)}</span></li>`).join("")}</ul>
` : ""}
      ${steps.length ? `<h2>How to make it</h2><ol class="steps">${steps.map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ol>` : ""}
      ${r.notes ? `<div class="note"><div class="label">Mom's note</div><div>${esc(r.notes)}</div></div>` : ""}
      ${!ings.length && !steps.length && !r.notes ? `<div class="empty"><p>${pages.length ? "This recipe is on Mom's page. Tap “Mom's page” above." : "Nothing written down yet."}</p>${canAdd() ? `<a class="btn small" href="#edit/${encodeURIComponent(r.id)}">Add ingredients and steps</a>` : ""}</div>` : ""}`}
    ${r.story ? `<div class="story"><div class="label">The story behind it</div><p>${esc(r.story)}</p></div>` : ""}
    ${posts.length ? `<h2>Cooked by the family</h2><div class="feed" id="rposts">${posts.map(p => post(p, false)).join("")}</div>` : ""}
    <h2>Comments</h2>
    <div class="comments" id="comments">${comments.filter(x => x.recipeId === r.id).map(c => `<div class="comment">${face(member(c.by))}<div class="cbody"><div class="cmeta"><b>${esc(dn(c.by || "Someone"))}</b> · ${ago(c.created)}${c.by && c.by === meName() ? ` · <button type="button" class="linkish" data-rmc="${esc(c.id)}">delete</button>` : ""}</div><div>${esc(c.text)}</div></div></div>`).join("") || `<p class="muted" style="margin:0">No comments yet. Ask a question or leave a little note.</p>`}</div>
    <form class="row" id="cform"><input id="cIn" placeholder="${me() ? "Write a comment…" : "Tell us who you are to comment"}" aria-label="Write a comment" maxlength="500" style="flex:1 1 200px;min-height:50px;border-radius:999px;border:2px solid var(--line);padding:0 18px;font-size:16px;background:#fff"><button class="btn olive" type="submit">Send</button></form>
      </div></div>`;
  const ref = doc(db, "recipes", r.id);
  const waitMom = () => toast("This works as soon as Mom has opened the app once ♡");
  $("#fav").onclick = () => toggleFav(r);
  $("#view").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { recipeTab = b.dataset.tab; render(); });
  const il = $("#ings"); if (il) il.onclick = e => { const li = e.target.closest("li"); if (!li) return; const k = r.id + ":" + li.dataset.k; ticked.has(k) ? ticked.delete(k) : ticked.add(k); li.classList.toggle("done"); };
  $("#view").querySelectorAll("[data-big]").forEach(b => b.onclick = async () => { const src = await loadImg(b.dataset.big); if (!okSrc(src)) return; zoomView(src); });
  $("#cookedIt").onclick = () => cookedDialog(r);
  const rp = $("#rposts"); if (rp) bindPosts(rp);
  $("#cform").onsubmit = async e => {
    e.preventDefault(); const text = $("#cIn").value.trim(); if (!text) return;
    if (!me()) { whoAmI(); return; }
    $("#cIn").value = "";
    try { await setDoc(doc(db, "comments", newId()), { recipeId: r.id, by: meName(), text, created: Date.now() }); } catch { toast("Couldn't send. Check the internet."); }
  };
  $("#comments").onclick = async e => { const b = e.target.closest("[data-rmc]"); if (!b) return; if (await ask("Delete this comment?", "It disappears for everyone.", "Delete")) deleteDoc(doc(db, "comments", b.dataset.rmc)).catch(() => { }); };
  if ($("#del")) $("#del").onclick = async () => { if (await ask("Delete this recipe?", `“${r.title || "Untitled"}” will be gone for everyone.`, "Delete")) { await deleteDoc(ref).catch(() => toast("Couldn't delete.")); for (const p of pages) deleteDoc(doc(db, "images", p)).catch(() => { }); location.hash = "#recipes"; } };
}

/* ---------- "I cooked it!" ---------- */
function cookedDialog(r) {
  if (!me()) { whoAmI(); toast("Tell us who you are first"); return; }
  let photoFile = null;
  const draw = () => {
    open(`<h2>You cooked ${esc(r.title)}!</h2><p class="muted">Show the family how it turned out.</p>
      <div class="form" style="gap:12px">
        <button class="btn" type="button" id="cPhoto">${ic("camera", 20)}${photoFile ? "Photo added ✓ (change)" : "Add a photo"}</button>
        <label>A few words <small>Optional</small><textarea id="cText" style="min-height:90px" placeholder="Not quite like yours, but close!"></textarea></label>
        <div class="row"><button class="btn terra" type="button" id="cPost">Share with the family</button><button class="btn ghost" type="button" id="cCancel">Cancel</button></div>
      </div>`);
    $("#box").dataset.keep = "1";
    $("#cPhoto").onclick = () => { const t = $("#cText").value; pickFiles(false, ([f]) => { photoFile = f; draw(); $("#cText").value = t; }); };
    $("#cCancel").onclick = close;
    $("#cPost").onclick = async () => {
      const text = $("#cText").value.trim();
      busy("Sharing…");
      try {
        const photo = photoFile ? await saveImage(photoFile, 1400) : "";
        const id = newId();
        await setDoc(doc(db, "cooked", id), { recipeId: r.id, by: meName(), text, photo, created: Date.now() });
        unbusy(); toast("Shared with the family ♡");
      } catch { unbusy(); toast("Couldn't share. Check the internet."); }
    };
  };
  draw();
}

/* ---------- read a recipe from a website link ----------
   Most recipe sites hide the full recipe in the page as schema.org "Recipe" data.
   1) microlink.io reads the page for us (free, 25 a day)
   2) if that finds nothing, a free page proxy fetches the raw page and we read it here */
const ING_SEL = '[itemprop="recipeIngredient"],[itemprop="ingredients"],.wprm-recipe-ingredient,.tasty-recipes-ingredients li,.mv-create-ingredients li,.recipe-ingredients li,.ingredients li,.ingredient-list li,.ingredients-list li';
const STEP_SEL = '[itemprop="recipeInstructions"] li,[itemprop="recipeInstructions"] p,.wprm-recipe-instruction-text,.tasty-recipes-instructions li,.mv-create-instructions li,.recipe-instructions li,.instructions li,.directions li,.method li,.preparation li';
async function fetchJson(url, ms) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { signal: ctl.signal }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(t); }
}
async function fetchText(url, ms) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { signal: ctl.signal }); return r.ok ? await r.text() : ""; } catch { return ""; } finally { clearTimeout(t); }
}
async function viaMicrolink(url) {
  const q = new URLSearchParams({
    url, "data.jsonld.selectorAll": 'script[type="application/ld+json"]', "data.jsonld.attr": "text",
    "data.ing.selectorAll": ING_SEL, "data.ing.attr": "text", "data.steps.selectorAll": STEP_SEL, "data.steps.attr": "text"
  });
  let j = await fetchJson("https://api.microlink.io/?" + q.toString(), 20000);
  if (!j) j = await fetchJson("https://api.microlink.io/?" + q.toString(), 20000);
  if (!j || j.status !== "success") return null;
  const d = j.data || {};
  const base = { image: /^https:\/\//i.test(d.image?.url || "") ? d.image.url : "", title: cleanTitle(String(d.title || "")) };
  const rec = findRecipe(d.jsonld);
  if (rec) return { ...base, ...readRecipe(rec, base) };
  return withLists(base, d.ing, d.steps);
}
async function viaProxy(url) {
  const proxies = [u => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u), u => "https://corsproxy.io/?url=" + encodeURIComponent(u), u => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u)];
  for (const p of proxies) {
    const html = await fetchText(p(url), 15000);
    if (html.length < 500) continue;
    const page = new DOMParser().parseFromString(html, "text/html");
    const meta = n => page.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.getAttribute("content") || "";
    let img = meta("og:image"); try { img = img ? new URL(img, url).href : ""; } catch { img = ""; }
    const base = { image: /^https:\/\//i.test(img) ? img : "", title: cleanTitle(meta("og:title") || page.title || "") };
    const rec = findRecipe([...page.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent));
    if (rec) return { ...base, ...readRecipe(rec, base) };
    const texts = sel => [...page.querySelectorAll(sel)].map(e => e.textContent);
    return withLists(base, texts(ING_SEL), texts(STEP_SEL));
  }
  return null;
}
function withLists(base, ing, st) {
  const clean = a => [...new Set([].concat(a || []).map(plain).filter(t => t && t.length < 400))];
  const ingredients = clean(ing).slice(0, 60), stepsL = clean(st).slice(0, 40);
  return { ...base, ingredients, steps: stepsL, time: "", servings: "", category: guessCat({}, base.title), found: !!(ingredients.length || stepsL.length) };
}
async function lookupSite(url) {
  if (!safeUrl(url)) return null;
  const a = await viaMicrolink(url).catch(() => null);
  if (a?.found && a.ingredients.length) return a;
  const b = await viaProxy(url).catch(() => null);
  if (!a) return b;
  if (!b) return a;
  // keep the best of both
  return { ...a, ...Object.fromEntries(Object.entries(b).filter(([k, v]) => (Array.isArray(v) ? v.length : v) && !(Array.isArray(a[k]) ? a[k].length : a[k]))), found: a.found || b.found };
}
/* ---------- TikTok and Instagram ---------- */
const firstUrl = t => (String(t || "").match(/https?:\/\/[^\s"'<>]+/) || [""])[0].replace(/[).,!?]+$/, "");
function socialOf(u) {
  try { const h = new URL(u).hostname.toLowerCase(); if (/(^|\.)tiktok\.com$/.test(h)) return "tiktok"; if (/(^|\.)instagram\.com$|^instagr\.am$/.test(h)) return "instagram"; } catch { }
  return "";
}
function socialEmbed(r) {
  if (r.platform === "tiktok" && /^\d{8,25}$/.test(r.videoId || "")) return `https://www.tiktok.com/embed/v2/${r.videoId}`;
  if (r.platform === "instagram" && /^[\w-]{5,40}$/.test(r.videoId || "")) return `https://www.instagram.com/p/${r.videoId}/embed/captioned/`;
  return "";
}
const socialVideo = r => { const src = socialEmbed(r); return src ? `<div class="social-embed ${esc(r.platform)}"><iframe src="${esc(src)}" title="Video of the recipe" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ""; };
const socialName = p => p === "tiktok" ? "TikTok" : p === "instagram" ? "Instagram" : "";
function cleanCaption(t, platform) {
  t = String(t || "").replace(/\r/g, "").trim();
  if (platform === "instagram") t = t.replace(/^[\d.,KkMm]+\s+likes?,\s*[\d.,KkMm]+\s+comments?\s*-\s*[^:\n]{1,80}:\s*/i, "").replace(/^[^\n:]{1,60} on Instagram:\s*/i, "").replace(/^["“]/, "").replace(/["”]\.?\s*$/, "");
  return t.split("\n").map(l => l.replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, "").trim()).filter(l => l && !/^(#[\p{L}\p{N}_]+\s*)+$/u.test(l)).join("\n").trim();
}
function ids(url, d) {
  const tt = String(url).match(/\/(?:video|photo)\/(\d{8,25})/); if (tt) d.videoId = tt[1];
  const ig = String(url).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]{5,40})/i); if (ig) d.videoId = ig[1];
}
/* ---- splitCaption: turn the text under a TikTok / Instagram video into title, ingredients and steps ---- */
function splitCaption(text) {
  const H_ING = /^(ingredients?|zutaten|you(?:'ll)? need|what you(?:'ll)? need|einkaufsliste|for the [\p{L} ]{2,25}|für d(?:en|ie|as) [\p{L} ]{2,25})$/iu;
  const H_STEP = /^(instructions?|directions?|method|zubereitung|anleitung|so geht'?s|steps?|how to make(?: it)?|preparation|recipe|rezept|how to)$/i;
  const HEAD = /(ingredients?|zutaten|you(?:'ll)? need|instructions?|directions?|method|zubereitung|anleitung|so geht'?s|steps|how to make(?: it)?|preparation)\s*[:：]/giu;
  const QTY = /^([\d½¼¾⅓⅔⅛]+([.,/]\d+)?(\s*[-–]\s*[\d½¼¾]+)?\s*(g|gr|kg|ml|l|dl|cl|el|tl|tbsp|tsp|tbs|cups?|c\b|tassen?|oz|lbs?|pounds?|cloves?|zehen?|prisen?|pinch|stk|stück|bund|dosen?|cans?|becher|packs?|päckchen|pck|eggs?|eier)?\b|(a|an|one|ein|eine|einen|etwas|some|a pinch of|eine prise|salz|salt|pepper|pfeffer|olive oil|olivenöl|butter|optional)\b)/iu;
  let t = String(text || "").replace(/\r/g, "");
  t = t.replace(/[\p{Extended_Pictographic}][️‍\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*/gu, "\n");
  t = t.replace(/[•●▪︎◦►➡→✔✓☑]|(^|\s)[-–—*]\s+/gu, "\n");
  t = t.replace(HEAD, "\n$1:\n");
  t = t.replace(/(?<=[\p{Ll}\d)])\s+((?:\p{Lu}[\p{L}'’-]*\s+){0,3}\p{Lu}[\p{L}'’-]*\s*[:：])(?=\s|$)/gu, "\n$1\n");
  t = t.replace(/\s+(?=(?:step\s*)?\d{1,2}[.)]\s+\p{L})/giu, "\n");
  let lines = t.split("\n").map(l => l.replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, "").replace(/\s+/g, " ").trim()).filter(l => l && !/^(#[\p{L}\p{N}_]+\s*)+$/u.test(l) && /[\p{L}\p{N}]/u.test(l));
  /* where the quantities stop and the method starts ("… 300g flour Mix butter and sugar. …"), start a new line */
  const VERB = "Mix|Add|Bake|Blend|Serve|Stir|Combine|Heat|Cook|Put|Place|Pour|Whisk|Preheat|Fold|Beat|Roll|Chop|Cut|Fry|Boil|Simmer|Season|Top|Spread|Let|Then|Mische|Mischen|Gib|Gebe|Backe|Backen|Rühre|Rühren|Erhitze|Koche|Schneide|Vermische|Dann";
  lines = lines.flatMap(l => { const m = new RegExp(`(?:(?<=\\.)|(?<=[\\p{L}\\d)])(?<!\\b(?:to|and|und|zum|for)))\\s+(?=(?:${VERB})\\b)`, "u").exec(l); return m && m.index > 0 && QTY.test(l) ? [l.slice(0, m.index).trim(), l.slice(m.index).trim()] : (() => { const k = l.search(new RegExp(`\\.\\s+(?=(?:${VERB})\\b)`, "u")); return k > 0 ? [l.slice(0, k + 1).trim(), l.slice(k + 1).trim()] : [l]; })(); });
  const isHead = (l, re) => re.test(l.replace(/[:：.!\s]+$/u, "").trim());
  const splitIng = l => {
    if (l.includes(",") || l.includes(";")) {
      const PREP = /^(thinly|finely|roughly|coarsely|freshly|chopped|sliced|diced|minced|quartered|halved|grated|shredded|peeled|crushed|cubed|melted|softened|divided|drained|rinsed|beaten|packed|sifted|to taste|optional|cut |at room|room temp|or more|or less|plus more|fein|grob|frisch|gehackt|gewürfelt|geschnitten|gerieben|halbiert|geviertelt|geschält|zerdrückt|geschmolzen|weich|nach geschmack|nach belieben)/i;
      const parts = l.split(/\s*[,;]\s*(?![^()]*\))/).filter(Boolean).reduce((a, p) => { if (a.length && PREP.test(p)) a[a.length - 1] += ", " + p; else a.push(p); return a; }, []);
      if (parts.length > 1 && parts.every(p => p.length <= 70)) return parts; if (parts.length === 1) return parts;
    }
    const tok = l.split(" "), out = []; let cur = [];
    tok.forEach((w, i) => { const startsQty = /^[\d½¼¾⅓⅔]/.test(w) && !/^[\d½¼¾⅓⅔.,/]+$/.test(tok[i - 1] || "x") && cur.length && !/^(x|à|je|per|von|of|bis|to|-|–)$/i.test(tok[i - 1] || ""); if (startsQty && cur.length >= 2) { out.push(cur.join(" ")); cur = []; } cur.push(w); });
    if (cur.length) out.push(cur.join(" "));
    return out.length > 1 && out.every(p => p.length <= 60) ? out : [l];
  };
  const hasQty = l => QTY.test(l) || (l.length < 400 && splitIng(l).some(p => QTY.test(p)));
  const splitSteps = l => { const s = l.replace(/^(?:step\s*)?\d{1,2}[.)]\s*/i, ""); const parts = s.split(/(?<=[.!?])\s+(?=[\p{Lu}])/u).filter(Boolean); return parts.length > 1 && !/^\d/.test(l) ? parts : [s]; };
  const pre = [], ing = [], steps = [];
  const hasHeads = lines.some(l => isHead(l, H_ING) || isHead(l, H_STEP));
  let mode = "pre";
  for (let li = 0; li < lines.length; li++) {
    const l = lines[li];
    if (isHead(l, H_ING)) { mode = "ing"; if (!/^(ingredients?|zutaten|you(?:'ll)? need|what you(?:'ll)? need|einkaufsliste)$/i.test(l.replace(/[:：\s]+$/, ""))) ing.push(l.replace(/[:：\s]+$/, ":")); continue; }
    if (isHead(l, H_STEP)) { mode = "step"; continue; }
    if (new RegExp(`^(?:${VERB})\\b`, "u").test(l) && mode !== "pre") { steps.push(...splitSteps(l)); mode = "step"; continue; }
    /* a short "Garlic Sauce:" line right before quantities is a sub-heading of the ingredients */
    if (/^[\p{L}'’&\- ]{2,40}[:：]$/u.test(l) && hasQty(lines[li + 1] || "") && mode !== "step") { ing.push(l); mode = "ing"; continue; }
    if (!hasHeads) {
      if ((QTY.test(l) && (l.length <= 90 || splitIng(l).length > 1)) || (mode === "ing" && splitIng(l).length > 1 && hasQty(l))) { ing.push(...splitIng(l)); mode = "ing"; continue; }
      if (mode === "pre" && !ing.length) { pre.push(l); continue; }
      steps.push(...splitSteps(l)); mode = "step"; continue;
    }
    if (mode === "pre") pre.push(l);
    else if (mode === "ing") { if (/^(?:step\s*)?\d{1,2}[.)]\s+\p{L}/iu.test(l) || l.length > 110) { mode = "step"; steps.push(...splitSteps(l)); } else ing.push(...splitIng(l)); }
    else steps.push(...splitSteps(l));
  }
  if (!ing.length && !steps.length && pre.length > 1) { steps.push(...pre.splice(1).flatMap(splitSteps)); }
  if (!ing.length && !steps.length && pre.length === 1 && pre[0].length > 70) steps.push(...splitSteps(pre.pop()));
  const head = (pre[0] || "").trim();
  return { title: head.length > 70 ? head.slice(0, 67).replace(/\s+\S*$/, "") + "…" : head, extra: pre.slice(1).join("\n"), ingredients: ing.map(x => x.replace(/^[-•*]\s*/, "").trim()).filter(Boolean), steps: steps.map(x => x.trim()).filter(Boolean) };
}
async function socialLookup(url) {
  const platform = socialOf(url); if (!platform) return null;
  const out = { platform, videoId: "", caption: "", image: "", author: "" };
  ids(url, out);
  if (platform === "tiktok") {
    const o = await fetchJson("https://www.tiktok.com/oembed?url=" + encodeURIComponent(url), 12000) || await fetchJson("https://api.allorigins.win/raw?url=" + encodeURIComponent("https://www.tiktok.com/oembed?url=" + encodeURIComponent(url)), 15000);
    if (o) { out.caption = String(o.title || ""); out.image = String(o.thumbnail_url || ""); out.author = String(o.author_name || ""); if (!out.videoId && /^\d{8,25}$/.test(String(o.embed_product_id || ""))) out.videoId = String(o.embed_product_id); }
  }
  const j = await fetchJson("https://api.microlink.io/?url=" + encodeURIComponent(url), 20000);
  if (j?.status === "success") {
    const d = j.data || {};
    if (String(d.description || "").length > out.caption.length) out.caption = String(d.description);
    if (!out.image && /^https:\/\//i.test(d.image?.url || "")) out.image = d.image.url;
    if (!out.author) out.author = String(d.author || "");
    if (!out.videoId && d.url) ids(d.url, out);
  }
  if (!out.caption) {
    for (const p of [u => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u), u => "https://corsproxy.io/?url=" + encodeURIComponent(u)]) {
      const html = await fetchText(p(url), 15000); if (html.length < 500) continue;
      const page = new DOMParser().parseFromString(html, "text/html");
      const meta = n => page.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.getAttribute("content") || "";
      out.caption = meta("og:description") || meta("description"); if (!out.image) out.image = meta("og:image");
      if (!out.videoId) ids(meta("og:url"), out);
      if (out.caption) break;
    }
  }
  out.caption = cleanCaption(out.caption, platform);
  if (!/^https:\/\//i.test(out.image)) out.image = "";
  const sp = splitCaption(out.caption);
  out.ingredients = sp.ingredients; out.steps = sp.steps; out.extra = sp.extra;
  out.title = sp.title || `Recipe from ${socialName(platform)}`;
  out.category = guessCat({}, out.caption);
  return out;
}
async function keepImage(src, priv) {
  for (const u of [src, "https://api.allorigins.win/raw?url=" + encodeURIComponent(src), "https://corsproxy.io/?url=" + encodeURIComponent(src)]) {
    try { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000); const r = await fetch(u, { signal: ctl.signal }); clearTimeout(t); if (!r.ok) continue; const b = await r.blob(); if (!/^image\//.test(b.type) || b.size < 1500) continue; return await saveImage(b, 1000, priv); } catch { }
  }
  return "";
}
/* shared to the app from TikTok or Instagram (Android "Share" menu) */
function handleShare() {
  if (!pendingShare || !loaded || !familyLoaded || !whoLoaded) return;
  const u = pendingShare; pendingShare = "";
  const go = mine => { draft = { source: "web", social: true, url: u, autoLook: true, category: "Other", pages: [], lovedBy: [], occasions: [], mine }; location.hash = mine ? "#mnew" : "#new"; render(); };
  const a = canAdd() && me(), g = isGirl();
  if (a && g) {
    open(`<h2>Where should it go?</h2><div class="choice"><button class="add yellow" type="button" data-to="mom">${ic("book", 30)}<span><b>Mom's cookbook</b><span>The whole family sees it</span></span></button><button class="add pink" type="button" data-to="mine">${ic("pot", 30)}<span><b>My kitchen</b><span>Mom and your sisters see it</span></span></button></div><button class="btn ghost wide" type="button" id="cx">Cancel</button>`);
    $("#box").querySelectorAll("[data-to]").forEach(b => b.onclick = () => { close(); go(b.dataset.to === "mine"); }); $("#cx").onclick = close;
  } else if (a) go(false); else if (g) go(true); else toast("Only Mom can add recipes to the cookbook");
}
function findRecipe(blocks) {
  const list = Array.isArray(blocks) ? blocks : blocks ? [blocks] : [];
  const isRecipe = o => o && typeof o === "object" && [].concat(o["@type"] || []).some(t => String(t).toLowerCase().endsWith("recipe"));
  const walk = (o, depth = 0) => {
    if (!o || typeof o !== "object" || depth > 8) return null;
    if (Array.isArray(o)) { for (const x of o) { const r = walk(x, depth + 1); if (r) return r; } return null; }
    if (isRecipe(o)) return o;
    for (const v of Object.values(o)) { if (v && typeof v === "object") { const r = walk(v, depth + 1); if (r) return r; } }
    return null;
  };
  for (const b of list) {
    let o = b;
    if (typeof b === "string") {
      const txt = b.trim().replace(/^<!\[CDATA\[|\]\]>$/g, "");
      try { o = JSON.parse(txt); } catch { try { o = JSON.parse(txt.replace(/[\u0000-\u001F]+/g, " ")); } catch { continue; } }
    }
    const r = walk(o); if (r) return r;
  }
  return null;
}
const plain = s => { const d = new DOMParser().parseFromString(String(s ?? ""), "text/html"); return (d.body.textContent || "").replace(/\s+/g, " ").trim(); };
const cleanTitle = t => plain(t).replace(/\s*[|–-]\s*[^|–-]{2,40}$/, "").replace(/\s+von\s+\S+$/i, "").trim().slice(0, 120);
function isoMins(v) {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i.exec(String(v || "")); if (!m) return 0;
  return (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0);
}
const fmtMins = mins => { if (!mins) return ""; const h = Math.floor(mins / 60), mm = mins % 60; return h ? `${h} h${mm ? " " + mm + " min" : ""}` : `${mm} min`; };
function steps(x) {
  if (!x) return [];
  if (typeof x === "string") { const t = x.includes("\n") ? x.split(/\n+/) : [x]; return t.flatMap(p => plain(p).split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9])/)).map(t => t.trim()).filter(Boolean); }
  if (Array.isArray(x)) return x.flatMap(steps);
  if (typeof x === "object") {
    if (x.itemListElement) return steps(x.itemListElement);
    if (x.text) return [plain(x.text)].filter(Boolean);
    if (x.name) return [plain(x.name)].filter(Boolean);
  }
  return [];
}
function guessCat(rec, title) {
  const hay = (plain([].concat(rec.recipeCategory || []).join(" ")) + " " + title + " " + plain([].concat(rec.keywords || []).join(" ")) + " " + plain([].concat(rec.recipeCuisine || []).join(" "))).toLowerCase();
  const map = [["Soups", /soup|suppe|eintopf|stew|chowder|brühe/], ["Desserts", /dessert|nachtisch|pudding|eis\b|ice cream|tiramisu|mousse/], ["Baking", /cake|kuchen|torte|bread|brot|backen|baking|muffin|cookie|keks|plätzchen|pie\b|tarte/],
    ["Salads", /salad|salat/], ["Breakfast", /breakfast|frühstück|pancake|pfannkuchen|porridge|müsli/], ["Drinks", /drink|getränk|cocktail|smoothie|punsch|lemonade|limonade/],
    ["Mains", /main|hauptgericht|hauptspeise|dinner|abendessen|mittagessen|pasta|nudel|lasagne|chicken|hähnchen|fleisch|meat|fish|fisch|curry|auflauf|reis|rice|gratin/]];
  return (map.find(([, re]) => re.test(hay)) || ["Other"])[0];
}
function readRecipe(rec, base) {
  const img = [].concat(rec.image || []).map(i => typeof i === "string" ? i : i?.url || i?.contentUrl || "").find(u => /^https:\/\//i.test(u)) || base.image;
  const yieldTxt = [].concat(rec.recipeYield || []).map(String).find(Boolean) || "";
  const total = isoMins(rec.totalTime) || (isoMins(rec.prepTime) + isoMins(rec.cookTime)) || isoMins(rec.performTime);
  const ingredients = [...new Set([].concat(rec.recipeIngredient || rec.ingredients || []).map(plain).filter(Boolean))].slice(0, 60);
  const st = steps(rec.recipeInstructions).slice(0, 40);
  return {
    title: plain(rec.name || "").slice(0, 120) || base.title,
    image: img,
    ingredients, steps: st,
    time: fmtMins(total),
    servings: (yieldTxt.match(/\d+/) || [""])[0],
    category: guessCat(rec, rec.name || base.title),
    found: !!(ingredients.length || st.length)
  };
}
const webImg = (r, cls) => r.cover ? `<div class="${cls}"><img alt="" data-img="${esc(r.cover)}"></div>` : /^https:\/\//i.test(r.image || "") ? `<div class="${cls}"><img alt="" src="${esc(r.image)}" referrerpolicy="no-referrer" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";

/* ---------- find a new recipe (opens a normal web search) ---------- */
const FINDERS = [
  ["Google", q => "https://www.google.com/search?q=" + encodeURIComponent(q + " recipe")],
  ["Chefkoch", q => "https://www.chefkoch.de/rs/s0/" + encodeURIComponent(q) + "/Rezepte.html"]
];
const finderPanel = () => `<section class="panel finder"><div><h2>Find a new recipe</h2><div class="muted" style="font-size:15px">Type what you feel like, pick where to look. Found one you like? Copy the link and tap “Save it here”.</div></div>
  <form id="finder" class="row"><label class="search" style="flex:1 1 260px;width:auto;box-shadow:none;border:2px solid var(--line)">${ic("search", 20)}<input id="findIn" type="search" placeholder="e.g. lasagne, apple cake, quick soup…" aria-label="What recipe are you looking for?"></label>
    ${FINDERS.map(([n], i) => `<button class="btn ${i ? "ghost" : "olive"} small" type="submit" data-site="${i}">${n}</button>`).join("")}</form>
  <button class="btn small" type="button" data-new="web" style="align-self:flex-start">${ic("globe", 18)}Save it here</button></section>`;
function bindFinder() {
  const f = $("#finder"); if (!f) return;
  f.onsubmit = e => {
    e.preventDefault(); const q = $("#findIn").value.trim();
    if (!q) { $("#findIn").focus(); return; }
    const i = +(e.submitter?.dataset.site || 0);
    window.open(FINDERS[i][1](q), "_blank", "noopener");
  };
}

/* ---------- what should I cook today? ---------- */
function pickDialog(prev) {
  const favs = recipes.filter(r => isFav(r) || loversOf(r).length);
  let pool = (favs.length >= 2 ? favs : recipes).filter(r => r.id !== prev);
  if (!pool.length) pool = recipes;
  const r = pool[Math.floor(Math.random() * pool.length)]; if (!r) return;
  const c = cat(r.category), lovers = loversOf(r);
  open(`<div class="label" style="color:var(--muted)">How about…</div>
    <div class="pickcard" style="--cat:${c.c}"><div class="kind"><span class="dot"></span>${esc(c.k)}</div><h2 style="font-size:30px">${esc(r.title)}</h2>
      ${lovers.length ? `<div class="row" style="gap:8px;font-weight:700;font-size:15px">${lovers.slice(0, 4).map(n => face(member(n))).join("")}<span>${esc(lovers.join(", "))} love${lovers.length === 1 ? "s" : ""} it</span></div>` : ""}
      ${r.time ? `<div class="muted">${ic("clock", 16)} ${esc(r.time)}</div>` : ""}</div>
    <div class="row"><a class="btn olive" href="#recipe/${encodeURIComponent(r.id)}" id="pgo">Let's cook this</a><button class="btn ghost" type="button" id="pagain">Something else</button></div>`);
  hydrateImages($("#box"));
  $("#pgo").onclick = close; $("#pagain").onclick = () => pickDialog(r.id);
}

/* ---------- read a photographed recipe (free, runs on this device, no outside service) ---------- */
let ocrWorker = null, ocrProgress = null;
const abs = p => new URL(p, location.href).href;
function loadScript(src) {
  return new Promise((res, rej) => { if (document.querySelector(`script[data-src="${src}"]`)) return res(); const s = document.createElement("script"); s.src = src; s.dataset.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
async function getWorker() {
  if (ocrWorker) return ocrWorker;
  await loadScript("ocr/tesseract.min.js");
  ocrWorker = await Tesseract.createWorker(["deu", "eng"], 1, {
    workerPath: abs("ocr/worker.min.js"), corePath: abs("ocr/core/"), langPath: abs("ocr/lang"), gzip: true,
    logger: m => { if (ocrProgress && m.status === "recognizing text") ocrProgress(m.progress); }
  });
  return ocrWorker;
}
async function pdfToImages(file) {
  await loadScript("ocr/pdf.min.js");
  pdfjsLib.GlobalWorkerOptions.workerSrc = abs("ocr/pdf.worker.min.js");
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, out = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 6); i++) {
    const p = await pdf.getPage(i), v = p.getViewport({ scale: 2 }), c = document.createElement("canvas");
    c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
    out.push(await new Promise(r => c.toBlob(b => r(b), "image/jpeg", .9)));
  }
  return out;
}
const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");
async function expandFiles(files) { const out = []; for (const f of files) { if (isPdf(f)) out.push(...await pdfToImages(f)); else out.push(f); } return out; }
/* grey, a bit sharper contrast, sensible size: helps the reader */
async function ocrCanvas(src) {
  const bmp = await bitmap(src), k = Math.min(2400 / Math.max(bmp.width, bmp.height), 2);
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d"); g.filter = "grayscale(1) contrast(1.35)"; g.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
/* returns { lines: [{ text, conf, words }], conf } */
async function readPages(blobs, onStep) {
  const lines = []; let conf = 0, n = 0;
  const w = await getWorker();
  for (let i = 0; i < blobs.length; i++) {
    ocrProgress = p => onStep(i, p);
    const { data } = await w.recognize(await ocrCanvas(blobs[i]));
    if (Array.isArray(data.lines) && data.lines.length) data.lines.forEach(l => lines.push({ text: String(l.text || ""), conf: l.confidence || 0, words: (l.words || []).map(x => ({ t: String(x.text || ""), c: x.confidence || 0 })) }));
    else String(data.text || "").split(/\r?\n/).forEach(t => lines.push({ text: t, conf: data.confidence || 0, words: null }));
    conf += data.confidence || 0; n++;
  }
  ocrProgress = null;
  return { lines, conf: n ? conf / n : 0 };
}
/* clean one line: drop checkboxes and stray symbols, fix fractions read as % and glued units */
function cleanOcrLine(l) {
  let words = l.words && l.words.length ? l.words.slice() : String(l.text).split(/\s+/).map(t => ({ t, c: l.conf }));
  const box = /^[\[\]|()□☐■▢{}<>=•*·°_~"'`»«]{1,3}$/;
  while (words.length && (box.test(words[0].t) || (/^[0-9a-zA-Z]$/.test(words[0].t) && words[0].c < 70 && words[1] && /^[\d½¼¾%]/.test(words[1].t)))) words.shift();
  words = words.filter(x => !(box.test(x.t) && x.c < 95) && !(/^[^\wÄÖÜäöüß½¼¾%]+$/.test(x.t) && x.c < 60));
  let t = words.map(x => x.t).join(" ");
  t = t.replace(/(^|\s)[%“”"'’‘»«°*]+\s*(?=(tsp|tbsp|cups?|teaspoons?|tablespoons?|el|tl|g|ml)\b)/gi, "$1½ ").replace(/\b(\d)(1\/2|1\/4|3\/4|1\/3|2\/3)\b/g, "$1 $2").replace(/(^|\s)(\d)7%(?=\s|[a-z])/gi, "$1$2½").replace(/(\d)%(?=\s|[a-z]|$)/gi, "$1½").replace(/(^|\s)%(?=\s|[a-z])/gi, "$1½")
    .replace(/(\d|½|¼|¾)(tsp|tbsp|cups?|kg|g|ml|l|el|tl|oz|lbs?|pck)\b/gi, "$1 $2").replace(/\bThsp\b/g, "Tbsp").replace(/\bthsp\b/g, "tbsp")
    .replace(/[|]+/g, " ").replace(/\s+/g, " ").trim().replace(/^[-–—:;,.]+\s*/, "");
  const good = words.filter(x => /[A-Za-zÄÖÜäöüß]{3,}/.test(x.t) && x.c >= 70).length;
  const q = words.length ? words.filter(x => x.c >= 70).length / words.length : 0;
  return { text: t, good, q, conf: l.conf };
}
const JUNK = /©|®|™|\bTM\b|https?:|www\.|\b[\w-]+\.(com|de|net|org|co|uk|at|ch|gr)\b|zum shop|shop now|jetzt kaufen|kaufen|anzeige|werbung|sponsored|advertisement|\bad\b|learn more|mehr erfahren|buy now|print recipe|rezept drucken|pin (it|recipe)|save recipe|jump to recipe|zum rezept|us customary|\bmetric\b|nutrition|nährwerte|calories|kalorien|kcal|rate this|bewerten|subscribe|newsletter|comments?\b|kommentar/i;
const STATUS = /^\d{1,2}:\d{2}\b/;
function parseRecipeText(input) {
  const raw = typeof input === "string" ? input.split(/\r?\n/).map(t => ({ text: t, conf: 90, words: null })) : input || [];
  const lines = raw.map(cleanOcrLine).filter(l => l.text && /[A-Za-zÄÖÜäöüß0-9½¼¾]{2,}/.test(l.text) && !JUNK.test(l.text) && !STATUS.test(l.text) && (l.good > 0 || /^[\d½¼¾]/.test(l.text)));
  const full = lines.map(l => l.text).join("\n");
  const H_ING = /^(zutaten|ingredients?|you need|du brauchst|man braucht|einkaufsliste)\b[\s:–-]*/i;
  const H_STEP = /^(zubereitung|anleitung|zubereitungsschritte|arbeitsschritte|method|directions?|instructions?|preparation|so geht'?s|steps?|how to make( it)?)\b[\s:–-]*/i;
  const QTY = /^([-•*o]\s*)?([\d½¼¾⅓⅔]+([.,/]\d+)?\s*(g|gr|kg|ml|l|el|tl|essl\.?|teel\.?|esslöffel|teelöffel|tbsp|tsp|cups?|tassen?|prise|pck\.?|päckchen|stk\.?|stück|bund|dosen?|becher|oz|lbs?|pound|cloves?|zehen?)?\b|(eine?|ein|1\/2|halbe?)\s|prise\b|etwas\b|salz\b|pfeffer\b|a pinch\b)/i;
  const LOOSE = /\b(salt|pepper|oil|water|zum|nach geschmack|to taste|optional|for garnish|salz|pfeffer|öl|wasser|butter|zucker|sugar|petersilie|parsley)\b/i;
  const TIME = /(?:zeit|time|dauer|ready in|backzeit|kochzeit|garzeit|backen|bake|cook|prep)[^\d\n]{0,20}(\d+(?:[.,]\d+)?\s*(?:min(?:uten|utes|\.)?|std\.?|stunden?|hours?|hrs?|h)\b(?:\s*\d+\s*min(?:uten|utes|\.)?)?)/i;
  const SERV = /(?:^|\b)(?:für|for|serves|servings|portionen|ergibt|makes|yield)\s*:?[\s\-–+]*(\d{1,2})\s*(?:portionen|personen|servings|people|persons|pers\.?|stück|pieces)?/i;
  const SERV2 = /(\d{1,2})\s*(?:portionen|personen|servings|people|persons|pers\.)/i;
  const toMin = t => { let m = 0; const h = /(\d+(?:[.,]\d+)?)\s*(?:std\.?|stunden?|hours?|hrs?|h)\b/i.exec(t), mi = /(\d+)\s*min/i.exec(t); if (h) m += parseFloat(h[1].replace(",", ".")) * 60; if (mi) m += +mi[1]; return Math.round(m); };
  const allT = [...full.matchAll(new RegExp(TIME.source, "gi"))];
  const totalT = allT.find(x => /gesamt|total|insgesamt|ready in/i.test(x[0]));
  const mins = totalT ? toMin(totalT[1]) : allT.reduce((a, x) => a + toMin(x[1]), 0);
  const time = mins ? fmtMins(mins) : "";
  const sv = SERV.exec(full) || SERV2.exec(full);
  const servings = sv ? sv[1] : "";
  const metaLine = l => l.length < 50 && (TIME.test(l) || SERV.test(l) || SERV2.test(l) || /^(zeit|time|backzeit|kochzeit|portionen|servings|serves|prep|cook)\b/i.test(l));
  let title = "", mode = "", hadStepHeader = false; const ings = [], st = [];
  for (const { text: l, q } of lines) {
    if (H_ING.test(l)) { mode = "ing"; const rest = l.replace(H_ING, ""); if (rest && !metaLine(rest) && QTY.test(rest)) ings.push(rest); continue; }
    if (H_STEP.test(l)) { mode = "step"; hadStepHeader = true; const rest = l.replace(H_STEP, ""); if (rest.length > 3) st.push(rest); continue; }
    if (metaLine(l)) continue;
    if (!title && !mode && !QTY.test(l) && l.length >= 3 && l.length <= 70 && l.split(" ").length <= 9) { title = l.replace(/[:.]+$/, ""); continue; }
    if (mode === "ing" && !hadStepHeader && l.length > 55 && !QTY.test(l)) mode = "step";
    if (mode === "ing") {
      const prev = ings[ings.length - 1];
      const cont = prev && !QTY.test(l) && q >= 0.75 && (/^[a-zäöü(]/.test(l) || /[,(-]$/.test(prev));
      if (cont) ings[ings.length - 1] = prev + " " + l;
      else if (QTY.test(l) || (LOOSE.test(l) && q >= 0.75 && l.split(" ").length <= 7)) ings.push(l);
      // anything else in the ingredient list (ads, buttons, headings) is skipped
    }
    else if (mode === "step") { const prev = st[st.length - 1]; if (l.split(" ").length >= 2 || (prev && !/[.!?:]$/.test(prev) && q >= 0.75)) st.push(l); }
    else if (QTY.test(l) && l.length < 70) ings.push(l);
    else if (l.length > 25) st.push(l);
  }
  const stepsOut = [];
  for (const l of st) {
    const numbered = /^(\d{1,2}[.)]|[-•*])\s*/.test(l), clean = l.replace(/^(\d{1,2}[.)]|[-•*])\s*/, "");
    const prev = stepsOut[stepsOut.length - 1];
    if (prev && !numbered && !/[.!?:]$/.test(prev)) stepsOut[stepsOut.length - 1] = prev + " " + clean; else stepsOut.push(clean);
  }
  return {
    title: title.slice(0, 100), time, servings,
    ingredients: ings.map(l => l.replace(/^[-•*o]\s+/, "").replace(/\s+([,.)])/g, "$1").trim()).filter(Boolean).slice(0, 60),
    steps: stepsOut.filter(Boolean).slice(0, 40),
    category: guessCat({}, title + " " + ings.join(" "))
  };
}
/* fills only the empty fields of the draft */
function fillFromScan(d, p, conf) {
  if (!d.title && p.title) d.title = p.title;
  if (!d.time && p.time) d.time = p.time;
  if (!d.servings && p.servings) d.servings = p.servings;
  if (!arr(d.ingredients).length && p.ingredients.length) d.ingredients = p.ingredients;
  if (!arr(d.steps).length && p.steps.length) d.steps = p.steps;
  if ((!d.category || d.category === "Other") && p.category) d.category = p.category;
  const got = [p.title && "name", p.ingredients.length && "ingredients", p.steps.length && "steps", p.time && "time", p.servings && "servings"].filter(Boolean);
  d.msg = !got.length || conf < 35 ? "This page was hard for the app to read (handwriting is tricky for it), so little or nothing was filled in. The photo of the page is saved with the recipe. You can type in whatever you need."
    : `The app read the page and filled in: ${got.join(", ")}. Please check it, because words can be misread. Anything that isn't on the page stays empty.`;
}
async function scanInto(d, blobs) {
  let cancelled = false;
  open(`<div class="spin"></div><h2 style="text-align:center" id="scanT">Reading the recipe…</h2><p class="muted" style="text-align:center" id="scanP">Getting ready. The first time takes a little longer.</p><button class="btn ghost wide" type="button" id="scanX">Skip, I'll type it myself</button>`);
  busyOn = true; $("#box").dataset.keep = "1";
  $("#scanX").onclick = () => { cancelled = true; };
  const done = () => { busyOn = false; close(); };
  try {
    const res = await Promise.race([
      readPages(blobs, (i, p) => { const el = $("#scanP"); if (el) el.textContent = `${blobs.length > 1 ? `Page ${i + 1} of ${blobs.length} · ` : ""}${Math.round(p * 100)}%`; }),
      new Promise(r => { const t = setInterval(() => { if (cancelled) { clearInterval(t); r(null); } }, 200); })
    ]);
    done();
    if (!res) { d.msg = "Skipped reading. The photo of the page is saved with the recipe."; return; }

    fillFromScan(d, parseRecipeText(res.lines), res.conf);
  } catch { done(); d.msg = "The page couldn't be read on this device. The photo is saved, you can type the recipe in."; }
}

/* ---------- add / edit ---------- */
function addDialog(mine = false) {
  if (mine ? !isGirl() : !canAdd()) return onlyMom();
  open(`<h2>${mine ? "Add to my kitchen" : "Add a recipe"}</h2>${mine ? `<p class="muted" style="margin:-4px 0 4px">Mom and your sisters can see it too.</p>` : ""}<div class="choice">
    <button class="add pink" type="button" data-new="paper">${ic("camera", 30)}<span><b>Photo of a paper recipe</b><span>${mine ? "Keep the page as a photo" : "Keep the original page"}</span></span></button>
    <button class="add sky" type="button" data-new="social">${ic("video", 30)}<span><b>From TikTok or Instagram</b><span>Copy the link of the video</span></span></button>
    <button class="add sky" type="button" data-new="web">${ic("globe", 30)}<span><b>From a website</b><span>Paste the link and recipe</span></span></button>
    <button class="add yellow" type="button" data-new="own">${ic("pen", 30)}<span><b>Type it myself</b><span>Write a new one</span></span></button></div>
    <button class="btn ghost wide" type="button" id="cx">Cancel</button>`);
  $("#box").querySelectorAll("[data-new]").forEach(b => b.onclick = () => { close(); startNew(b.dataset.new, mine); });
  $("#cx").onclick = close;
}
function startNew(kind, mine = false) {
  if (mine ? !isGirl() : !canAdd()) return onlyMom();
  draft = { source: kind === "social" ? "web" : kind, social: kind === "social", category: "Other", pages: [], lovedBy: [], occasions: [], mine };
  const to = mine ? "mnew" : "new";
  if (kind === "paper") {
    pickFiles(true, async files => {
      let imgs = files;
      try { if (files.some(isPdf)) { busy("Opening the file…"); imgs = await expandFiles(files); unbusy(); } } catch { unbusy(); toast("This file couldn't be opened."); return; }
      if (!imgs.length) return;
      await addPages(imgs);
      await scanInto(draft, imgs);
      location.hash = "#" + to; if (route().name === to) render();
    });
    return;
  }
  location.hash = "#" + to;
}
let pickCb = null;
function pickFiles(multi, cb) { pickCb = cb; const el = multi ? $("#filesIn") : $("#fileIn"); el.value = ""; el.click(); }
["#fileIn", "#filesIn"].forEach(s => $(s).addEventListener("change", e => { const f = [...e.target.files]; if (f.length && pickCb) { const cb = pickCb; pickCb = null; cb(f); } }));
async function addPages(files) {
  busy(files.length > 1 ? "Saving the photos…" : "Saving the photo…");
  try { for (const f of files) draft.pages.push(await saveImage(f, 1700, !!draft.mine)); }
  catch { toast("A photo couldn't be saved."); }
  unbusy();
}
function viewEdit({ name, id }) {
  const mineMode = name === "mnew" || name === "medit", home = mineMode ? "#mine" : "#home", rbase = mineMode ? "#mrecipe/" : "#recipe/";
  if (mineMode ? !isGirl() : !canAdd()) { if (!mineMode) onlyMom(); location.hash = "#home"; return; }
  if ((name === "edit" || name === "medit") && (!draft || draft.id !== id)) { const r = (mineMode ? myRecipes : recipes).find(x => x.id === id); if (!r) { location.hash = home; return; } draft = { ...r, pages: arr(r.pages), lovedBy: arr(r.lovedBy), mine: mineMode }; }
  if (!draft || !!draft.mine !== mineMode) { location.hash = home; return; }
  const d = draft;
  const back = d.id ? rbase + encodeURIComponent(d.id) : home;
  $("#view").innerHTML = `<div class="form">
    <div class="row"><a class="icon-btn" href="${back}" aria-label="Back">${ic("back")}</a><h1>${d.id ? "Edit recipe" : d.source === "paper" ? (mineMode ? "Paper recipe" : "Mom's paper recipe") : d.source === "web" ? (d.social || d.platform ? "Recipe from TikTok or Instagram" : "Recipe from a website") : "New recipe"}</h1></div>
    ${d.msg ? `<p class="status-msg">${esc(d.msg)}</p>` : ""}
    ${d.source === "paper" || d.pages.length ? `<div><div class="label" style="color:var(--muted)">Photos of the page</div><div class="thumbs" id="thumbs">${d.pages.map((p, i) => `<div class="thumb"><img alt="Page ${i + 1}" data-img="${esc(p)}"><button type="button" data-rm="${i}" aria-label="Remove photo">✕</button></div>`).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn small" id="morePages" type="button">${ic("camera", 18)}${d.pages.length ? "Add another page" : "Take a photo"}</button>${d.pages.length ? `<button class="btn small" id="rescan" type="button">${ic("search", 18)}Read the page again</button>` : ""}</div></div>` : ""}
    ${d.source === "web" ? (d.social || d.platform ? `<label>Link to the video <small>In TikTok or Instagram tap “Share”, then “Copy link”. Come back here and tap “Paste link”.</small><input id="fU" type="url" inputmode="url" placeholder="https://www.tiktok.com/…" value="${esc(d.url)}"></label>
      <div class="row"><button class="btn olive" type="button" id="pasteU">${ic("plus", 18, 2.6)}Paste link</button><button class="btn small" type="button" id="refill">${ic("video", 18)}Fill in from the video</button></div>
      ${socialEmbed(d) ? `<p class="status-msg" style="margin:0">${ic("check", 16, 3)} Video from ${socialName(d.platform)} is linked. It will show on the recipe page.</p>` : ""}` : `<label>Link to the website <small>Paste it and the recipe is filled in by itself. No link yet? Use “Find a new recipe” on the start page.</small><input id="fU" type="url" inputmode="url" placeholder="https://…" value="${esc(d.url)}"></label>
      <button class="btn small" type="button" id="refill" style="align-self:flex-start">${ic("globe", 18)}Fill in from the website</button>`) + `
      <div id="fImg">${d.image && !socialEmbed(d) ? `<div class="thumbs"><div class="thumb" style="width:160px;height:110px"><img alt="Picture from the website" src="${esc(d.image)}" referrerpolicy="no-referrer"><button type="button" id="rmImg" aria-label="Remove picture">✕</button></div></div>` : ""}</div>` : ""}
    <label>Name of the recipe<input id="fT" value="${esc(d.title)}" placeholder="Grandma's lentil soup"></label>
    <div><div class="label" style="color:var(--muted)">Kind of dish</div><div class="catpick" id="fC">${CATS.map(c => `<button class="chip" type="button" data-cat="${c.k}" aria-pressed="${d.category === c.k}"><span class="dot" style="background:${c.c}"></span>${c.k}</button>`).join("")}</div></div>
    <div${mineMode ? " hidden" : ""}><div class="label" style="color:var(--muted)">Occasions <small style="text-transform:none;letter-spacing:0">Optional, tap all that fit</small></div><div class="catpick" id="fO">${OCCASIONS.map(o => `<button class="chip plain" type="button" data-occ="${esc(o)}" aria-pressed="${arr(d.occasions).includes(o)}">${esc(o)}</button>`).join("")}</div></div>
    <div class="two"><label>Time<input id="fTi" value="${esc(d.time)}" placeholder="45 min"></label><label>Serves<input id="fS" value="${esc(d.servings)}" placeholder="4" inputmode="numeric"></label></div>
    <label>Ingredients <small>${d.source === "paper" ? "Optional, but makes the recipe searchable. One per line." : "One per line."}</small><textarea id="fI" placeholder="250 g red lentils&#10;1 onion">${esc(arr(d.ingredients).join("\n"))}</textarea></label>
    <label>How to make it <small>One step per line.${d.source === "paper" ? " Optional." : ""}</small><textarea id="fSt">${esc(arr(d.steps).join("\n"))}</textarea></label>
    <label>The story behind it <small>Optional. Who taught it, when it's cooked, a memory.</small><textarea id="fStory" style="min-height:90px" placeholder="From Grandma. Always on Christmas Eve.">${esc(d.story)}</textarea></label>
    <label>${mineMode ? "My note" : "Mom's note"} <small>Optional. A tip or a change.</small><textarea id="fN" style="min-height:90px">${esc(d.notes)}</textarea></label>
    ${mineMode ? `<p class="mine-lock">${ic("pot", 18)}Mom and your sisters can see this recipe.</p>` : ""}
    <div class="row"><button class="btn olive" id="save" type="button">Save recipe</button><a class="btn ghost" href="${back}">Cancel</a></div>
  </div>`;
  const grab = () => {
    Object.assign(d, { title: $("#fT").value.trim(), time: $("#fTi").value.trim(), servings: $("#fS").value.trim(), ingredients: lines($("#fI").value), steps: lines($("#fSt").value), notes: $("#fN").value.trim(), story: $("#fStory").value.trim() });
    if ($("#fU")) d.url = $("#fU").value.trim();
  };
  $("#fC").onclick = e => { const b = e.target.closest("[data-cat]"); if (!b) return; d.category = b.dataset.cat; $("#fC").querySelectorAll("[data-cat]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); };
  $("#fO").onclick = e => { const b = e.target.closest("[data-occ]"); if (!b) return; const o = b.dataset.occ, l = arr(d.occasions); d.occasions = l.includes(o) ? l.filter(x => x !== o) : [...l, o]; b.setAttribute("aria-pressed", String(d.occasions.includes(o))); };
  const fu = $("#fU");
  if (fu) {
    const look = async (force = false) => {
      const u = firstUrl(fu.value) || fu.value.trim(); if (u !== fu.value.trim()) fu.value = u;
      if (!safeUrl(u)) { if (force) toast("Paste the link to the recipe first"); return; }
      if (u === d.lookedUp && !force) return;
      d.lookedUp = u; grab(); d.url = u;
      const platform = socialOf(u);
      if (platform) {
        $("#fImg").innerHTML = `<p class="muted" style="margin:0">Reading the video's text…</p>`;
        const v = await socialLookup(u).catch(() => null);
        d.platform = platform; d.social = true; d.cover = "";
        if (v) {
          d.videoId = v.videoId || d.videoId || ""; if (v.image) d.image = v.image;
          if (!d.title) d.title = v.title;
          if (!arr(d.ingredients).length) d.ingredients = v.ingredients;
          if (!arr(d.steps).length) d.steps = v.steps;
          if (!d.category || d.category === "Other") d.category = v.category;
          if (!d.story) d.story = [v.extra, v.author ? `From ${v.author} on ${socialName(platform)}` : ""].filter(Boolean).join("\n");
        }
        d.msg = v && v.caption ? (v.ingredients.length && v.steps.length ? `Filled in from the text under the video. Have a quick look, then tap Save.` : v.ingredients.length ? `The ingredients were filled in. The steps are only in the video, add them if you like, then tap Save.` : `The text under the video was put into “How to make it”. The ingredients seem to be only in the video, add them if you like, then tap Save.`)
          : `${socialName(platform)} didn't share the text of this video. The video is saved with the recipe: give it a name and tap Save, or type the recipe in.`;
        if (!d.title) d.title = `Recipe from ${socialName(platform)}`;
        render(); return;
      }
      $("#fImg").innerHTML = `<p class="muted" style="margin:0">Reading the recipe from the website…</p>`;
      const info = await lookupSite(u);
      if (!info) { d.msg = "The website couldn't be read right now. Fill in the name, or try again later."; render(); return; }
      if (info.image) d.image = info.image;
      if (!d.title) d.title = info.title || "";
      if (info.found) {
        if (!arr(d.ingredients).length) d.ingredients = info.ingredients;
        if (!arr(d.steps).length) d.steps = info.steps;
        if (!d.time) d.time = info.time; if (!d.servings) d.servings = info.servings;
        if (!d.category || d.category === "Other") d.category = info.category;
        const missing = [!arr(d.ingredients).length && "ingredients", !arr(d.steps).length && "steps", !d.time && "time", !d.servings && "servings"].filter(Boolean);
        d.msg = missing.length ? `Filled in from the website. The website didn't say: ${missing.join(", ")}. Add it if you like, then tap Save.` : "Everything was filled in from the website. Have a quick look, then tap Save.";
      } else d.msg = "This website hides its recipe, so only the name and picture were added. You can copy the ingredients from the website and paste them below.";
      render();
    };
    fu.addEventListener("change", () => look()); fu.addEventListener("paste", () => setTimeout(look, 50));
    $("#refill").onclick = () => look(true);
    const pu = $("#pasteU");
    if (pu) pu.onclick = async () => {
      let t = ""; try { t = await navigator.clipboard.readText(); } catch { }
      const u = firstUrl(t);
      if (!u) { fu.focus(); toast("Tap into the field, hold your finger and choose “Paste”."); return; }
      fu.value = u; d.lookedUp = ""; look(true);
    };
    if (d.autoLook) { d.autoLook = false; setTimeout(() => look(true), 50); }
  }
  const ri = $("#rmImg"); if (ri) ri.onclick = () => { grab(); d.image = ""; d.lookedUp = d.url; render(); };
  const mp = $("#morePages"); if (mp) mp.onclick = () => { grab(); pickFiles(true, async f => { let imgs = f; try { imgs = await expandFiles(f); } catch { toast("This file couldn't be opened."); return; } const fresh = !arr(d.ingredients).length && !arr(d.steps).length; await addPages(imgs); if (fresh) await scanInto(d, imgs); render(); }); };
  const rs = $("#rescan"); if (rs) rs.onclick = async () => {
    grab();
    const blobs = []; for (const p of d.pages) { const src = await loadImg(p); if (okSrc(src)) blobs.push(await (await fetch(src)).blob()); }
    if (!blobs.length) return toast("The photo couldn't be loaded.");
    await scanInto(d, blobs); render();
  };
  const th = $("#thumbs"); if (th) th.onclick = e => { const b = e.target.closest("[data-rm]"); if (!b) return; grab(); d.pages.splice(+b.dataset.rm, 1); render(); };
  $("#save").onclick = async () => {
    grab();
    if (!d.title) { $("#fT").focus(); $("#fT").placeholder = "Please give the recipe a name"; toast("Please give the recipe a name"); return; }
    const id = d.id || newId();
    const data = { title: d.title, category: d.category || "Other", time: d.time || "", servings: d.servings || "", ingredients: arr(d.ingredients), steps: arr(d.steps), notes: d.notes || "", story: d.story || "", url: safeUrl(d.url), image: /^https:\/\//i.test(d.image || "") ? d.image : "", source: d.source || "own", pages: arr(d.pages), lovedBy: arr(d.lovedBy), occasions: arr(d.occasions).filter(o => OCCASIONS.includes(o)), fav: !!d.fav, addedBy: d.addedBy || meName(), created: d.created || Date.now(), updated: Date.now() };
    if (d.platform) {
      Object.assign(data, { platform: d.platform, videoId: d.videoId || "" });
      if (!d.cover && /^https:\/\//i.test(d.image || "")) { busy("Saving the picture…"); d.cover = await keepImage(d.image, mineMode); unbusy(); }
      data.cover = d.cover || ""; data.image = "";
    } else if (d.cover) data.cover = d.cover;
    if (mineMode) { data.owner = myEmail; data.addedBy = meName(); data.lovedBy = []; data.fav = false; data.occasions = []; }
    busy("Saving…");
    try { await setDoc(doc(db, mineMode ? "mine" : "recipes", id), data); unbusy(); draft = null; recipeTab = "ing"; location.hash = rbase + encodeURIComponent(id); toast(mineMode ? "Saved to your kitchen ♡" : "Saved to the family cookbook ♡"); }
    catch (e) { unbusy(); toast(e?.code === "permission-denied" ? (mineMode ? "My Kitchen isn't switched on yet. Irene needs to do the one-time setup." : "Only Mom can add or change recipes") : "Couldn't save. Check the internet and try again."); }
  };
}

/* ---------- lately in the kitchen ---------- */
function viewLately() {
  const items = [
    ...cooked.map(c => ({ t: "cooked", at: c.created || 0, c })),
    ...comments.map(c => ({ t: "comment", at: c.created || 0, c })),
    ...recipes.map(r => ({ t: "recipe", at: r.created || 0, r }))
  ].filter(x => x.at).sort((a, b) => b.at - a.at).slice(0, 120);
  const link = r => r ? `<a href="#recipe/${encodeURIComponent(r.id)}">${esc(r.title || "a recipe")}</a>` : "a recipe";
  const row = x => {
    if (x.t === "cooked") { const c = x.c, r = recipes.find(y => y.id === c.recipeId); return `<article class="act">${face(member(c.by))}<div class="act-b"><div class="act-h"><b>${esc(dn(c.by || "Someone"))}</b> cooked ${link(r)} <span class="act-w">${ago(c.at || c.created)}</span></div>${c.text ? `<div class="act-q">“${esc(c.text)}”</div>` : ""}${c.photo ? `<div class="act-img"><img alt="" data-img="${esc(c.photo)}"></div>` : ""}${c.by && c.by === meName() ? `<button class="linkish" type="button" data-rmpost="${esc(c.id)}">remove</button>` : ""}</div></article>`; }
    if (x.t === "comment") { const c = x.c, r = recipes.find(y => y.id === c.recipeId); return `<article class="act">${face(member(c.by))}<div class="act-b"><div class="act-h"><b>${esc(dn(c.by || "Someone"))}</b> commented on ${link(r)} <span class="act-w">${ago(c.created)}</span></div><div class="act-c">${esc(c.text)}</div>${c.by && c.by === meName() ? `<button class="linkish" type="button" data-rmc="${esc(c.id)}">delete</button>` : ""}</div></article>`; }
    const r = x.r; return `<article class="act">${face(member(r.addedBy || "Mama"))}<div class="act-b"><div class="act-h"><b>${esc(dn(r.addedBy || "Mama"))}</b> added a new recipe: ${link(r)} <span class="act-w">${ago(r.created)}</span></div></div></article>`;
  };
  $("#view").innerHTML = `<div class="top"><div class="hello">${menuBtn}<div><div class="script">What's new</div><h1>Lately in the kitchen</h1></div></div></div>
  <div class="acts" id="acts">${items.length ? items.map(row).join("") : `<div class="empty"><h2>All quiet so far</h2><p>Comments, “I cooked it!” photos and new recipes will show up here.</p></div>`}</div>`;
  bindPosts($("#acts"));
  $("#acts").addEventListener("click", async e => { const b = e.target.closest("[data-rmc]"); if (!b) return; if (await ask("Delete this comment?", "It disappears for everyone.", "Delete")) deleteDoc(doc(db, "comments", b.dataset.rmc)).catch(() => { }); });
}

/* ---------- family ---------- */
function viewFamily() {
  const ms = moments();
  $("#view").innerHTML = `<div class="top"><div class="hello">${menuBtn}<div><div class="script">Our family</div><h1>Photos, names and birthdays</h1></div></div></div>
  <div class="panel" style="display:flex;flex-direction:column;gap:14px">
    <h2>Everyone</h2><p class="muted" style="margin:0">Everyone looks after their own card: tap your face to change your photo, pick your birthday, then tap Save.</p>
    <div class="members" id="members">${family.members.map((m, i) => `<div class="member${mine(m) ? " is-me" : ""}">${mine(m) ? `<button type="button" data-photo="${i}" style="border:0;background:none;padding:0" aria-label="Change your photo">${face(m)}</button><span class="tapnote">tap to change</span>` : face(m)}
      <input data-name="${i}" value="${esc(dn(m.name))}" aria-label="Name" ${isBoss() ? "" : "readonly"}>
      ${mine(m) ? bdayFields(m, i) : `<div class="bfield"><div class="blabel">Birthday</div><div class="bshow">${m.birthday ? fmtDate(m.birthday) : "–"}</div></div>`}
      <span style="font-size:12px;color:var(--muted);text-align:center;overflow-wrap:anywhere">${emailOf(m.name) ? (emailOf(m.name) === myEmail ? "This is you" : "Signed in") : "Not signed in yet"}</span>
      ${isBoss() && emailOf(m.name) ? `<button class="btn small ghost" type="button" data-unlink="${i}">Unlink account</button>` : ""}
      ${isBoss() && m.name !== "Mama" ? `<button class="btn small ghost" type="button" data-del="${i}">Remove</button>` : ""}</div>`).join("")}</div>
    <div class="row">${me() || isBoss() ? `<button class="btn olive small" id="saveNames" type="button">Save</button>` : ""}${isBoss() ? `<button class="btn small" id="addMember" type="button">+ Add a person</button>` : ""}</div>
    ${isBoss() ? `<div class="fresh"><div><b>Start fresh</b><div class="muted" style="font-size:14px">Deletes test recipes, comments and “I cooked it!” posts. Mom’s paper recipes that came with the app, birthdays and photos stay.</div></div><button class="btn small danger" id="startFresh" type="button">${ic("trash", 18)}Start fresh</button></div>` : ""}
  </div>
  <div class="panel" style="display:flex;flex-direction:column;gap:14px">
    <h2>Big family photo</h2><div class="muted" style="font-size:15px;margin-top:-8px">Shown at the top of the menu.</div>
    <div style="border-radius:22px;overflow:hidden;max-width:560px;background:var(--blush);min-height:120px;display:grid;place-items:center">${family.photo ? `<img alt="Our family" data-img="${esc(family.photo)}" style="width:100%;display:block">` : `<span class="muted" style="padding:30px">No family photo yet</span>`}</div>
    <div class="row"><button class="btn small" id="famPhoto" type="button">${ic("camera", 18)}${family.photo ? "Change family photo" : "Add family photo"}</button></div>
  </div>
  <div class="panel" style="display:flex;flex-direction:column;gap:14px">
    <div class="row" style="justify-content:space-between"><div><h2>Family moments</h2><div class="muted" style="font-size:15px">Everyone can add photos. The newest show on the start page and change by themselves.</div></div><button class="btn olive" id="addMoment" type="button">${ic("photo", 20)}Add photos</button></div>
    ${ms.length ? `<div class="moments" id="moments">${ms.map(m => `<div class="moment"><img alt="" data-img="${esc(m.id)}" data-small loading="lazy">${m.by ? `<div style="font-family:Caveat,cursive;font-size:20px;text-align:center;margin-top:4px">from ${esc(dn(m.by))}</div>` : ""}${(m.by && m.by === meName()) || isBoss() ? `<button type="button" data-rmm="${esc(m.id)}" aria-label="Remove photo">✕</button>` : ""}</div>`).join("")}</div>` : `<p class="muted" style="margin:0">No photos yet.</p>`}
  </div>`;
  $("#famPhoto").onclick = () => pickFiles(false, async ([f]) => { busy("Saving the photo…"); try { family.photo = await saveImage(f, 1600); await saveFamily(); } catch { toast("Couldn't save the photo."); } unbusy(); render(); renderShell(); });
  $("#members").onclick = e => {
    const p = e.target.closest("[data-photo]"), del = e.target.closest("[data-del]"), un = e.target.closest("[data-unlink]");
    if (p && mine(family.members[+p.dataset.photo])) pickFiles(false, async ([f]) => { busy("Saving the photo…"); try { const id = await saveImage(await squareCrop(f), 500); family.members[+p.dataset.photo].photo = id; await saveFamily(); } catch { toast("Couldn't save the photo."); } unbusy(); render(); renderShell(); });
    if (del) ask("Remove this person?", "Their name disappears from the family list.", "Remove").then(ok => { if (!ok) return; family.members.splice(+del.dataset.del, 1); saveFamily(); render(); renderShell(); });
    if (un) { const n = family.members[+un.dataset.unlink].name; ask(`Unlink ${dn(n)}?`, `${dn(n)} will be asked “Who are you?” again next time.`, "Unlink").then(async ok => { if (!ok) return; try { await deleteDoc(doc(db, "who", whoId(n))); whoAsked = false; maybeAskWho(); } catch { toast("Only Mom can do that"); } }); }
  };
  $("#members").addEventListener("change", e => { const i = e.target.dataset.bi; if (i == null) return; const v = readBday(i); $(`#bshow${i}`).textContent = v === null ? "Pick day, month and year" : fmtDate(v); });
  if ($("#saveNames")) $("#saveNames").onclick = () => {
    const n = [...document.querySelectorAll("[data-name]")].map((el, i) => { const v = el.value.trim(); return family.members[i]?.name === "Mama" && /^(mom|mama)$/i.test(v) ? "Mama" : v; });
    const b = family.members.map((m, i) => mine(m) ? readBday(i) : m.birthday);
    const bad = b.findIndex(x => x === null);
    if (bad >= 0) { toast(`Please pick day, month and year for ${family.members[bad].name}`); return; }
    const renamed = {};
    family.members = family.members.map((m, i) => { if (n[i] && n[i] !== m.name) renamed[m.name] = n[i]; return { ...m, name: n[i] || m.name, birthday: /^\d{4}-\d{2}-\d{2}$/.test(b[i] || "") ? b[i] : "" }; });
    saveFamily();
    Object.entries(renamed).forEach(([o, nn]) => {
      const e = emailOf(o); if (e) setDoc(doc(db, "who", whoId(nn)), { email: e, at: Date.now() }).then(() => deleteDoc(doc(db, "who", whoId(o)))).catch(() => { });
      recipes.filter(r => arr(r.lovedBy).includes(o)).forEach(r => updateDoc(doc(db, "recipes", r.id), { lovedBy: arr(r.lovedBy).map(x => x === o ? nn : x) }).catch(() => { }));
      cooked.filter(c => c.by === o).forEach(c => updateDoc(doc(db, "cooked", c.id), { by: nn }).catch(() => { }));
      comments.filter(c => c.by === o).forEach(c => updateDoc(doc(db, "comments", c.id), { by: nn }).catch(() => { }));
    });
    toast("Saved"); renderShell(); render();
  };
  if ($("#startFresh")) $("#startFresh").onclick = async () => {
    if (!(await ask("Start fresh?", `This deletes ${dbRecipes.filter(r => !String(r.id).startsWith("seed")).length} test recipes, ${comments.length} comments and ${cooked.length} “I cooked it!” posts for everyone. Mom's paper recipes that came with the app, birthdays, profile pictures and family photos stay. This can't be undone.`, "Delete everything"))) return;
    busy("Cleaning up…");
    try {
      const del = dbRecipes.filter(r => !String(r.id).startsWith("seed"));
      const imgs = [...del.flatMap(r => arr(r.pages)), ...cooked.map(c => c.photo)].filter(id => id && !isB(id));
      const jobs = [...del.map(r => deleteDoc(doc(db, "recipes", r.id))), ...comments.map(c => deleteDoc(doc(db, "comments", c.id))), ...cooked.map(c => deleteDoc(doc(db, "cooked", c.id))), ...imgs.map(id => deleteDoc(doc(db, "images", id)))];
      for (let i = 0; i < jobs.length; i += 20) await Promise.allSettled(jobs.slice(i, i + 20));
      unbusy(); toast("All clean. Ready for Mom ♡");
    } catch { unbusy(); toast("Something went wrong. Check the internet and try again."); }
  };
  if ($("#addMember")) $("#addMember").onclick = () => { family.members.push({ name: "New person", photo: "", email: "", birthday: "" }); saveFamily(); render(); renderShell(); };
  $("#addMoment").onclick = () => pickFiles(true, async files => {
    busy(files.length > 1 ? "Saving photos…" : "Saving the photo…");
    const added = [];
    try { for (const f of files) added.push({ id: await saveImage(f, 1400), by: meName(), created: Date.now() }); }
    catch { toast("A photo couldn't be saved."); }
    if (added.length) { family.moments = [...family.moments, ...added]; await saveFamily(); toast("Added to family moments"); }
    unbusy(); render();
  });
  const mo = $("#moments"); if (mo) mo.onclick = async e => {
    const b = e.target.closest("[data-rmm]"); if (!b) return; const id = b.dataset.rmm;
    if (!(await ask("Remove this photo?", "It disappears from Family moments for everyone.", "Remove"))) return;
    if (isB(id)) family.hidden = [...family.hidden, id];
    else { family.moments = family.moments.filter(m => m.id !== id); deleteDoc(doc(db, "images", id)).catch(() => { }); }
    saveFamily(); render();
  };
}
/* only the person themself can change their own photo and birthday */
function mine(m) { return !!me() && me().name === m.name; }
function bdayFields(m, i) {
  const [y, mo, d] = (m.birthday || "--").split("-");
  const sel = (key, label, opts, cur) => `<select data-b${key}="${i}" data-bi="${i}" aria-label="${label} for ${esc(dn(m.name))}"><option value="">${label}</option>${opts.map(([v, t]) => `<option value="${v}" ${+v === +cur ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  const thisYear = new Date().getFullYear();
  return `<div class="bfield"><div class="blabel">Birthday</div><div class="bsel">
    ${sel("d", "Day", Array.from({ length: 31 }, (_, k) => [k + 1, k + 1]), d)}
    ${sel("m", "Month", MONTHS.map((t, k) => [k + 1, t]), mo)}
    ${sel("y", "Year", Array.from({ length: thisYear - 1919 }, (_, k) => [thisYear - k, thisYear - k]), y)}
  </div><div class="bshow" id="bshow${i}">${m.birthday ? fmtDate(m.birthday) : ""}</div></div>`;
}
/* "" = no birthday, null = only partly filled in, else YYYY-MM-DD */
function readBday(i) {
  const g = k => { const el = document.querySelector(`[data-b${k}="${i}"]`); return el ? el.value : ""; };
  const d = g("d"), m = g("m"), y = g("y");
  if (!d && !m && !y) return "";
  if (!d || !m || !y) return null;
  const dt = new Date(+y, +m - 1, +d); if (dt.getMonth() !== +m - 1) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
async function squareCrop(file) {
  const bmp = await bitmap(file);
  const s = Math.min(bmp.width, bmp.height), c = document.createElement("canvas"); c.width = c.height = Math.min(s, 800);
  c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 3, s, s, 0, 0, c.width, c.height);
  return await new Promise(r => c.toBlob(b => r(b || file), "image/jpeg", .9));
}

/* ---------- dialogs ---------- */
let busyOn = false;
/* ---------- full-screen page viewer with zoom (pinch, double tap, + / − buttons, mouse wheel) ---------- */
function zoomView(src) {
  const el = document.createElement("div");
  el.className = "zv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Recipe page");
  el.innerHTML = `<div class="zv-stage"><img alt="Original recipe page" draggable="false"></div>
    <div class="zv-bar"><button type="button" data-z="out" aria-label="Zoom out">${ic("minus", 26, 2.6)}</button><button type="button" data-z="in" aria-label="Zoom in">${ic("plus", 26, 2.6)}</button><button type="button" class="zv-close" data-z="close">${ic("close", 22, 2.6)}Close</button></div>
    <div class="zv-hint">Pinch with two fingers or tap twice to zoom in</div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden";
  const stage = el.querySelector(".zv-stage"), img = el.querySelector("img");
  let s = 1, tx = 0, ty = 0, w0 = 0, h0 = 0;
  const MAX = 6;
  const apply = () => { img.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };
  const clamp = () => {
    const sw = stage.clientWidth, sh = stage.clientHeight, w = w0 * s, h = h0 * s;
    tx = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, tx));
    ty = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, ty));
  };
  const fit = () => {
    const sw = stage.clientWidth, sh = stage.clientHeight, f = Math.min(sw / img.naturalWidth, sh / img.naturalHeight);
    w0 = img.naturalWidth * f; h0 = img.naturalHeight * f; img.style.width = w0 + "px"; img.style.height = h0 + "px";
    s = 1; clamp(); apply();
  };
  const zoomAt = (ns, px, py) => { ns = Math.min(MAX, Math.max(1, ns)); tx = px - (px - tx) * (ns / s); ty = py - (py - ty) * (ns / s); s = ns; clamp(); apply(); };
  const center = () => [stage.clientWidth / 2, stage.clientHeight / 2];
  img.onload = fit; img.src = src;
  const onResize = () => fit(); window.addEventListener("resize", onResize);
  const done = () => { window.removeEventListener("resize", onResize); window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; el.remove(); };
  const onKey = e => { if (e.key === "Escape") done(); else if (e.key === "+" || e.key === "=") zoomAt(s * 1.5, ...center()); else if (e.key === "-") zoomAt(s / 1.5, ...center()); };
  window.addEventListener("keydown", onKey);
  el.querySelector(".zv-bar").onclick = e => { const b = e.target.closest("[data-z]"); if (!b) return; const z = b.dataset.z; if (z === "close") done(); else { el.querySelector(".zv-hint").hidden = true; zoomAt(z === "in" ? s * 1.6 : s / 1.6, ...center()); img.classList.add("anim"); setTimeout(() => img.classList.remove("anim"), 220); } };
  const pts = new Map(); let last = null, pinch = null, lastTap = 0, moved = false;
  const pos = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); moved = false; el.querySelector(".zv-hint").hidden = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s }; } else last = pos(e); });
  stage.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; const p = pos(e); pts.set(e.pointerId, p);
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(pinch.s * d / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); moved = true; }
    else if (pts.size === 1 && last) { const dx = p[0] - last[0], dy = p[1] - last[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; tx += dx; ty += dy; last = p; clamp(); apply(); } });
  const up = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null; last = pts.size === 1 ? [...pts.values()][0] : null;
    if (!moved && p && pts.size === 0) { const now = Date.now(); if (now - lastTap < 320) { img.classList.add("anim"); zoomAt(s > 1.05 ? 1 : 2.5, ...p); setTimeout(() => img.classList.remove("anim"), 220); lastTap = 0; } else lastTap = now; } };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("wheel", e => { e.preventDefault(); zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), ...pos(e)); }, { passive: false });
  el.querySelector(".zv-close").focus();
}
function open(html) { $("#box").innerHTML = html; delete $("#box").dataset.keep; $("#ov").hidden = false; const f = $("#box").querySelector("button,input"); f && f.focus(); }
function close() { $("#ov").hidden = true; $("#box").innerHTML = ""; delete $("#box").dataset.keep; }
$("#ov").addEventListener("click", e => { if (e.target.id === "ov" && !busyOn) close(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#ov").hidden && !busyOn) close(); });
function busy(t) { busyOn = true; open(`<div class="spin"></div><h2 style="text-align:center">${esc(t)}</h2>`); }
function unbusy() { busyOn = false; close(); }
function ask(title, text, yes) {
  return new Promise(res => {
    open(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn olive" id="y" type="button">${esc(yes)}</button><button class="btn ghost" id="n" type="button">Cancel</button></div>`);
    $("#y").onclick = () => { close(); res(true); }; $("#n").onclick = () => { close(); res(false); };
  });
}
