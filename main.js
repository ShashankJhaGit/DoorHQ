/* Event wiring, clock and startup. */
/* ===== Events ===== */
const view = $('#view');
view.addEventListener('click', e => {
  const t = e.target.closest('[data-tab],[data-act]');
  if (!t || t.tagName === 'INPUT') return;
  if (t.dataset.tab) return setTab(t.dataset.tab);
  const a = t.dataset.act;
  if (a === 'edit') { S.edit = !S.edit; renderAll(); }
  else if (a === 'add') {
    if (S.items.length < cap()) { S.items.push({ id: 'z' + uid++, name: 'New zone', icon: 'box', weight: 40 + Math.round(Math.random() * 160), present: true, alert: true, snoozed: false }); renderAll(); }
  }
  else if (a === 'remove') removeZone(t.dataset.id);
  else if (a === 'preset') setRadius(t.dataset.v);
  else if (a === 'layout') setLayout(t.dataset.v);
  else if (a === 'ack') ack();
  else if (a === 'intentional') intentional();
});
view.addEventListener('input', e => {
  if (e.target.id === 'radRange') { S.radius = +e.target.value; syncBinds(); }
});
view.addEventListener('change', e => {
  const t = e.target, a = t.dataset.act, it = byId(t.dataset.id);
  if (t.id === 'radRange') return setRadius(t.value);
  if (t.id === 'radNum') return setRadius(t.value);
  if (a === 'rename' && it) { it.name = t.value.trim() || it.name; renderAll(); }
  else if (a === 'alert' && it) { it.alert = t.checked; evaluate(); renderAll(); }
  else if (a === 'snooze' && it) { it.snoozed = t.checked; evaluate(); renderAll(); }
  else if (a === 'master') { S.auto = t.checked; evaluate(); renderAll(); }
  else if (a === 'anchor') { S.anchor = t.value.trim() || 'Front Entryway Shelf'; renderAll(); }
});
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });

$('#lock').addEventListener('click', e => {
  if (e.target.closest('#bannerBtn')) { lockHide(); setTab('alert'); }
  else if (e.target.closest('#unlock')) { lockHide(); setTab('home'); }
});

/* panel */
$('#panel').addEventListener('click', e => {
  const s = e.target.closest('[data-scn]'); if (s) return scenario(+s.dataset.scn);
  const f = e.target.closest('[data-force]'); if (f) return forceAlert([f.dataset.force]);
  const p = e.target.closest('[data-pres]');
  if (p) { const it = byId(p.dataset.pres); it.present = !it.present; evaluate(); renderAll(); }
});
$('#trigAll').addEventListener('click', () => {
  const ids = S.items.filter(i => i.present).map(i => i.id);
  if (!ids.length) { toast('Nothing is on the shelf. Put an item back or force one.'); return; }
  forceAlert(ids);
});
function setDistance(v) {
  S.distance = Math.max(0, Math.min(2500, Math.round(+v) || 0));
  renderPhone(); syncBinds(); evaluate();
}
$('#distRange').addEventListener('input', e => setDistance(e.target.value));
$('#distNum').addEventListener('input', e => setDistance(e.target.value));
$('#optAuto').addEventListener('change', e => { S.optAuto = e.target.checked; });
$('#optLock').addEventListener('change', e => { S.optLock = e.target.checked; });
$('#reset').addEventListener('click', () => { S = initial(); lockHide(); renderAll(); toast('Demo reset'); });
$('#togglePanel').addEventListener('click', e => {
  const p = $('#panel'); p.hidden = !p.hidden;
  e.currentTarget.textContent = p.hidden ? 'Show judge controls' : 'Hide judge controls';
  e.currentTarget.setAttribute('aria-expanded', String(!p.hidden));
});

/* clock */
function tick() {
  const d = new Date();
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  $('#clock').textContent = t.replace(/\s?[AP]M/i, '');
  $('#lockClock').textContent = t.replace(/\s?[AP]M/i, '');
  $('#lockDate').textContent = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
tick(); setInterval(tick, 15000);
renderAll();
