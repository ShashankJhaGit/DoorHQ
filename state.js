/* App state, helpers, alert logic and lock screen. All state lives in memory. */
const defaultItems = () => [
  { id: 'wallet', name: 'Wallet', icon: 'wallet', weight: 142, present: true, alert: true, snoozed: false },
  { id: 'keys', name: 'Keys', icon: 'keys', weight: 96, present: true, alert: true, snoozed: false },
  { id: 'sunglasses', name: 'Sunglasses', icon: 'sunglasses', weight: 34, present: true, alert: true, snoozed: false },
  { id: 'earbuds', name: 'Earbuds', icon: 'earbuds', weight: 52, present: true, alert: true, snoozed: false }
];
const PREMIUM_EXTRAS = [
  { name: 'Badge', icon: 'badge', weight: 28 },
  { name: 'Water Bottle', icon: 'bottle', weight: 310 }
];
const initial = () => ({
  tab: 'home', edit: false, layout: 'basic', radius: 500, distance: 0, auto: true,
  anchor: 'Front Entryway Shelf', items: defaultItems(), alert: null, notified: [],
  optAuto: true, optLock: true
});
let S = initial();
let uid = 1;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n).toLocaleString('en-US');
const cap = () => (S.layout === 'premium' ? 6 : 4);
const byId = id => S.items.find(i => i.id === id);
const nameList = (ids, bold) => {
  const n = ids.map(byId).filter(Boolean).map(i => (bold ? `<b>${esc(i.name)}</b>` : i.name));
  if (n.length < 3) return n.join(' and ');
  return n.slice(0, -1).join(', ') + ', and ' + n[n.length - 1];
};
/* "is" or "are": plural for several items, or one item whose name ends in s (Keys, Sunglasses, Earbuds) */
const isAre = ids => (ids.length > 1 || /s$/i.test((byId(ids[0]) || {}).name || '') ? 'are' : 'is');
/* Items that would trigger an alert right now: master toggle on, outside radius, on shelf, alert on, not snoozed */
const atRisk = () => (!S.auto || S.distance < S.radius ? [] : S.items.filter(i => i.present && i.alert && !i.snoozed).map(i => i.id));

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ===== Alert logic ===== */
function evaluate() {
  const r = atRisk();
  S.notified = S.notified.filter(id => r.includes(id));
  const fresh = r.filter(id => !S.notified.includes(id));
  if (fresh.length && S.optAuto) fire(r);
}
function fire(ids) {
  S.alert = { ids: ids.slice(), distance: S.distance };
  S.notified = [...new Set([...S.notified, ...ids])];
  if (S.optLock) { renderAll(); lockShow(); }
  else { S.tab = 'alert'; renderAll(); toast('Item left behind alert'); }
}
function forceAlert(ids) {
  ids.forEach(id => { const it = byId(id); if (it) { it.present = true; it.snoozed = false; } });
  if (S.distance < S.radius) S.distance = S.radius + 20;
  fire(ids);
}

/* ===== Lock screen ===== */
function lockShow() {
  const a = S.alert; if (!a) return;
  const ids = a.ids.filter(byId);
  const body = `Your ${nameList(ids)} ${isAre(ids)} still on your DoorHQ shelf at home. You're about ${fmt(a.distance)} ft away.`;
  $('#lockBanner').innerHTML = `<button class="banner" id="bannerBtn" aria-label="Open forgotten item alert"><div class="appicon">HQ</div><div style="min-width:0;flex:1"><div class="t"><span>DOORHQ</span><span>now</span></div><b>Did you forget something?</b><p>${esc(body)}</p></div></button>`;
  $('#lock').classList.add('show');
  $('#lock').setAttribute('aria-hidden', 'false');
}
function lockHide() {
  $('#lock').classList.remove('show');
  $('#lock').setAttribute('aria-hidden', 'true');
}

