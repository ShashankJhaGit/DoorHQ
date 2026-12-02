/* ===== Screens ===== */
function renderTabs() {
  const tabs = [['home', 'Shelf', 'shelf'], ['alert', 'Alerts', 'bell'], ['settings', 'Settings', 'sliders']];
  $('#tabs').innerHTML = tabs.map(([k, l, ic]) =>
    `<button class="tab ${S.tab === k ? 'on' : ''}" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${svg(ic)}${l}${k === 'alert' && S.alert ? '<span class="badge">' + S.alert.ids.length + '</span>' : ''}</button>`).join('');
}

function itemCard(it, risk) {
  const label = it.snoozed ? 'Snoozed · left on purpose' : it.alert ? 'Alert if left behind' : 'Alerts off';
  return `<div class="item ${it.present ? 'present' : ''} ${risk.includes(it.id) ? 'risk' : ''}">
    <div class="top"><div class="ico">${svg(it.icon)}</div>
      ${S.edit ? `<input class="field" data-act="rename" data-id="${it.id}" value="${esc(it.name)}" maxlength="18" aria-label="Zone name">` : `<div class="nm">${esc(it.name)}</div>`}</div>
    <div><span class="pill ${it.present ? 'ok' : 'mute'}"><i class="dot"></i>${it.present ? 'On Shelf (Detected)' : 'Removed'}</span></div>
    <div class="wt num">${it.present ? it.weight : 0}g</div>
    <div class="al"><span>${label}</span><label class="sw"><input type="checkbox" data-act="alert" data-id="${it.id}" ${it.alert ? 'checked' : ''} aria-label="Alert for ${esc(it.name)}"><i></i></label></div>
    ${S.edit ? `<button class="btn sm warn" data-act="remove" data-id="${it.id}" ${S.items.length <= 1 ? 'disabled' : ''}>Remove zone</button>` : ''}
  </div>`;
}

function renderHome() {
  const risk = atRisk(), over = S.distance >= S.radius;
  const st = !S.auto ? ['mute', 'Alerts off'] : over ? (risk.length ? ['bad', risk.length + ' at risk'] : ['ok', 'All clear']) : ['ok', 'Inside radius'];
  const pct = Math.min(100, (S.distance / Math.max(S.radius * 1.6, 1)) * 100);
  const markPct = Math.min(100, (S.radius / Math.max(S.radius * 1.6, 1)) * 100);
  return `
  <div class="head"><div><div class="sub">DoorHQ Shelf</div><h1 class="h1">${esc(S.anchor)}</h1></div><span class="pill ${st[0]}"><i class="dot"></i>${st[1]}</span></div>
  <div class="shelf"><div class="slots" style="--cols:${S.items.length}">
    ${S.items.map(it => `<div class="slot ${it.present ? 'on' : 'off'}">${svg(it.icon)}<div class="led"></div><small>${esc(it.name)}</small></div>`).join('')}
  </div><div class="plank"></div></div>
  <div class="stack">
    <div class="card">
      <div class="dist"><div><div class="sub">Simulated distance from DoorHQ</div><div class="big num">${fmt(S.distance)}<small>ft</small></div></div>
        <div style="text-align:right"><div class="sub">Alert radius</div><div class="big num" style="font-size:22px;color:var(--walnut-lt)">${fmt(S.radius)}<small>ft</small></div></div></div>
      <div class="meter"><div class="fill ${over ? 'over' : ''}" style="width:${pct}%"></div><div class="mark" style="left:${markPct}%"></div></div>
      <div class="sub">${over ? 'Outside the alert radius.' : 'Inside the alert radius.'}</div>
    </div>
    <div class="card" style="padding:11px 14px;display:flex;align-items:center;gap:10px"><span class="pill ok" style="padding:4px 8px"><i class="dot"></i></span><span class="sub" style="color:var(--fg)">Simulated ESP32 Connected • Wi-Fi/BLE • Battery 94%</span></div>
    <div class="head" style="margin:6px 0 0"><h2 class="h2">Sensor zones <span class="sub">· ${S.layout === 'premium' ? 'Premium 6-zone' : 'Basic 4-zone'}</span></h2><button class="btn sm" data-act="edit">${S.edit ? 'Done' : 'Edit zones'}</button></div>
    <div class="items">
      ${S.items.map(it => itemCard(it, risk)).join('')}
      ${S.edit && S.items.length < cap() ? `<button class="addzone" data-act="add">${svg('plus').replace('<svg', '<svg width="18" height="18"')} Add zone</button>` : ''}
    </div>
  </div>`;
}

function renderAlert() {
  const a = S.alert;
  const ids = a ? a.ids.filter(byId) : [];
  if (!a || !ids.length) {
    return `<div class="alertwrap" style="padding-top:60px"><div class="ring calm">${svg('check')}</div>
      <h1 class="h1">All clear</h1>
      <p class="sub" style="max-width:260px">No forgotten items right now. If you leave the radius with items still on the shelf, they show up here.</p>
      <button class="btn wide" data-tab="home" style="margin-top:8px">View shelf status</button></div>`;
  }
  return `<div class="alertwrap">
    <div class="ring">${svg('warn')}</div>
    <div><h1 class="h1">Did you forget something?</h1><p class="sub" style="margin-top:6px;text-transform:uppercase;letter-spacing:.08em;font-weight:600">Item left behind</p></div>
    <p style="font-size:15px;line-height:1.45">Your ${nameList(ids, true)} ${ids.length > 1 ? 'are' : 'is'} still on your DoorHQ shelf at home.</p>
    <div class="lostlist">${ids.map(id => { const it = byId(id); return `<div class="lost"><div class="ico">${svg(it.icon)}</div><div><b>${esc(it.name)}</b><small class="num">${it.weight}g still detected on shelf</small></div></div>`; }).join('')}</div>
    <p class="sub">You are approximately <b class="num" style="color:var(--fg)">${fmt(a.distance)} ft</b> away from DoorHQ.</p>
    <div class="stack" style="width:100%;margin-top:4px">
      <button class="btn primary wide" data-act="ack">Acknowledge / Heading Back</button>
      <button class="btn wide" data-act="intentional">Mark as Intentionally Left</button>
      <button class="btn ghost wide" data-tab="home">View Shelf Status</button>
    </div></div>`;
}

function renderSettings() {
  const presets = [100, 250, 500, 1000, 2000];
  return `
  <div class="head"><div><div class="sub">Preferences</div><h1 class="h1">Alert settings</h1></div></div>
  <div class="stack">
    <div class="card">
      <div class="dist"><h2 class="h2">Notification radius</h2><div class="big num" style="font-size:24px"><span data-b="radius">${fmt(S.radius)}</span><small>ft</small></div></div>
      <input type="range" id="radRange" min="50" max="2500" step="10" value="${Math.min(S.radius, 2500)}" aria-label="Notification radius in feet">
      <div class="chips" style="margin:6px 0 12px">${presets.map(p => `<button class="chip ${S.radius === p ? 'on' : ''}" data-act="preset" data-v="${p}">${fmt(p)} ft</button>`).join('')}</div>
      <div class="dist" style="align-items:center"><span class="sub">Custom distance</span><input class="field num" id="radNum" type="number" min="10" max="5000" step="10" value="${S.radius}" style="width:96px;text-align:right" aria-label="Custom radius in feet"></div>
    </div>
    <div class="card">
      <div class="row"><div><b>Automatic Departure Alerts</b><small>Notify me when I walk past the radius with items on the shelf.</small></div><label class="sw"><input type="checkbox" data-act="master" ${S.auto ? 'checked' : ''} aria-label="Automatic departure alerts"><i></i></label></div>
    </div>
    <div class="card">
      <h2 class="h2">Per-item alert rules</h2><p class="sub" style="margin:2px 0 4px">Choose which items alert you if left behind.</p>
      ${S.items.map(it => `<div class="row"><div style="display:flex;align-items:center;gap:10px"><div class="ico" style="width:32px;height:32px">${svg(it.icon)}</div><b>${esc(it.name)}</b></div><label class="sw"><input type="checkbox" data-act="alert" data-id="${it.id}" ${it.alert ? 'checked' : ''} aria-label="Alert for ${esc(it.name)}"><i></i></label></div>`).join('')}
    </div>
    <div class="card">
      <h2 class="h2">Intentionally left home</h2><p class="sub" style="margin:2px 0 4px">Snooze an item for today so it does not alert you.</p>
      ${S.items.map(it => `<div class="row"><div><b>${esc(it.name)}</b><small>${it.snoozed ? 'Snoozed until tomorrow, 6:00 AM' : 'Alerts active'}</small></div><label class="sw"><input type="checkbox" data-act="snooze" data-id="${it.id}" ${it.snoozed ? 'checked' : ''} aria-label="Snooze ${esc(it.name)}"><i></i></label></div>`).join('')}
    </div>
    <div class="card">
      <h2 class="h2" style="margin-bottom:10px">Your shelf</h2>
      <div class="lbl">Shelf location label</div>
      <input class="field" data-act="anchor" value="${esc(S.anchor)}" maxlength="30" aria-label="Shelf anchor label">
      <div class="lbl" style="margin-top:14px">Layout</div>
      <div class="seg"><button class="${S.layout === 'basic' ? 'on' : ''}" data-act="layout" data-v="basic">Basic · 4 zones</button><button class="${S.layout === 'premium' ? 'on' : ''}" data-act="layout" data-v="premium">Premium · 6 zones</button></div>
    </div>
  </div>`;
}

function renderPhone() {
  const v = $('#view'), st = v.scrollTop;
  v.innerHTML = S.tab === 'home' ? renderHome() : S.tab === 'alert' ? renderAlert() : renderSettings();
  v.scrollTop = st;
  renderTabs();
}
