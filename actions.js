
/* ===== Judge panel ===== */
function renderPanel() {
  $('#forceList').innerHTML = S.items.map(it => `<button class="chip" data-force="${it.id}">${esc(it.name)}</button>`).join('');
  $('#presList').innerHTML = S.items.map(it => `<button class="chip ${it.present ? 'on' : ''}" data-pres="${it.id}" aria-pressed="${it.present}"><i></i>${esc(it.name)}</button>`).join('');
  syncBinds();
}
function setIfIdle(el, val) { if (document.activeElement !== el) el.value = val; }
function syncBinds() {
  document.querySelectorAll('[data-b="radius"]').forEach(e => (e.textContent = fmt(S.radius)));
  $('#pDist').textContent = fmt(S.distance);
  $('#pRad').textContent = fmt(S.radius);
  setIfIdle($('#distRange'), S.distance);
  setIfIdle($('#distNum'), S.distance);
  $('#optAuto').checked = S.optAuto;
  $('#optLock').checked = S.optLock;
}
function renderAll() { renderPhone(); renderPanel(); }

/* ===== Actions ===== */
function setTab(t) { S.tab = t; $('#view').scrollTop = 0; renderAll(); }
function scenario(n) {
  S.items.forEach(i => { i.snoozed = false; i.alert = true; });
  S.alert = null; S.notified = []; lockHide(); S.tab = 'home'; S.auto = true;
  if (n === 1) { S.items.forEach(i => (i.present = true)); S.distance = 0; }
  if (n === 2) {
    const target = byId('sunglasses') || S.items[0];
    S.items.forEach(i => (i.present = i === target));
    S.radius = 500; S.distance = 520;
    S.notified = atRisk(); /* hold the alert until the presenter presses Trigger */
  }
  if (n === 3) { S.items.forEach(i => (i.present = false)); S.distance = 620; }
  renderAll();
  toast(['', 'Scenario 1 loaded: all items on shelf', 'Scenario 2 loaded: press Trigger alert', 'Scenario 3 loaded: all essentials taken'][n]);
}
function setLayout(l) {
  S.layout = l;
  if (l === 'basic') S.items = S.items.slice(0, 4);
  else { let k = 0; while (S.items.length < 6 && k < PREMIUM_EXTRAS.length) { S.items.push({ id: 'z' + uid++, present: true, alert: true, snoozed: false, ...PREMIUM_EXTRAS[k++] }); } }
  S.notified = S.notified.filter(byId);
  renderAll();
}
function removeZone(id) {
  if (S.items.length <= 1) return;
  S.items = S.items.filter(i => i.id !== id);
  if (S.alert) { S.alert.ids = S.alert.ids.filter(byId); if (!S.alert.ids.length) S.alert = null; }
  S.notified = S.notified.filter(byId);
  renderAll();
}
function setRadius(v) {
  v = Math.max(10, Math.min(5000, Math.round(+v) || S.radius));
  S.radius = v; evaluate(); renderAll();
}
function ack() { S.alert = null; renderAll(); toast('Got it. Head back and grab it.'); }
function intentional() {
  const ids = S.alert ? S.alert.ids.filter(byId) : [];
  const n = nameList(ids);
  ids.forEach(id => (byId(id).snoozed = true));
  S.alert = null; renderAll();
  toast(n ? n + ' snoozed until tomorrow' : 'Snoozed');
}

