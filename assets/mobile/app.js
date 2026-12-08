'use strict'
/* ---------- helpers ---------- */
const $ = (s, e = document) => e.querySelector(s)
const $$ = (s, e = document) => [...e.querySelectorAll(s)]
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
const fmt = (v) => { const n = num(v); return Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 4 }) }
const initials = (s) => String(s || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const store = {
  get token() { return localStorage.getItem('inv_token') },
  set token(v) { v ? localStorage.setItem('inv_token', v) : localStorage.removeItem('inv_token') },
}

class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status } }
function errText(j) {
  if (!j) return ''
  if (typeof j === 'string') return j
  if (j.detail) return String(j.detail)
  if (j.error) return String(j.error)
  return Object.entries(j).map(([k, v]) => {
    const t = [].concat(v).map((x) => (typeof x === 'object' ? JSON.stringify(x) : x)).join(', ')
    return k === 'non_field_errors' ? t : `${k}: ${t}`
  }).join('; ')
}
async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json', Authorization: 'Token ' + store.token }
  const form = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json'
  let r
  try { r = await fetch(path, { method, headers, body: body !== undefined ? (form ? body : JSON.stringify(body)) : undefined }) }
  catch { throw new ApiError(0, 'Cannot reach the server. Check your connection.') }
  if (r.status === 401) { store.token = null; location.hash = '#/'; render(); throw new ApiError(401, 'Signed out') }
  let j = null
  try { j = await r.json() } catch { /* empty */ }
  if (!r.ok) throw new ApiError(r.status, errText(j) || 'Error ' + r.status)
  return j
}
/* rows carry the server's total, so a list cut at its limit can say so */
const results = (j) => { const r = Array.isArray(j) ? j : j.results || []; r.total = Array.isArray(j) ? r.length : j.count ?? r.length; return r }
const moreNote = (rows) => (rows.total > rows.length ? `<div class="s" style="margin:8px 4px">Showing the first ${fmt(rows.length)} of ${fmt(rows.total)}. Use search to find the rest.</div>` : '')
const q = (o) => new URLSearchParams(o).toString()

function toast(msg, bad) {
  const t = document.createElement('div')
  t.className = 'toast' + (bad ? ' bad' : '')
  t.textContent = msg
  document.body.appendChild(t)
  setTimeout(() => t.remove(), bad ? 4200 : 2200)
}

/* Pictures need the token, so they are fetched and shown as blobs */
const blobs = new Map()
async function loadImages(root = document) {
  for (const img of $$('img[data-src]', root)) {
    const url = img.dataset.src
    img.removeAttribute('data-src')
    if (!url.startsWith('/') || url.startsWith('//')) { img.remove(); continue }
    if (url.startsWith('/static/')) { img.src = url; continue }
    try {
      if (!blobs.has(url)) {
        const r = await fetch(url, { headers: { Authorization: 'Token ' + store.token } })
        if (!r.ok) throw 0
        blobs.set(url, URL.createObjectURL(await r.blob()))
      }
      img.src = blobs.get(url)
    } catch { img.remove() }
  }
}
const thumb = (p) => {
  const url = p.thumbnail || p.image
  const real = url && !url.includes('blank_image')
  return `<div class="thumb">${real ? `<img alt="" data-src="${esc(url)}">` : ''}<span>${esc(initials(p.name))}</span></div>`
}
const ICON = {
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.35-4.35"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="9.5"/><path d="M12 8v8M8 12h8"/>',
  edit: '<path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
}
const icon = (n, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`
const unitOf = (p) => (p && p.units ? ' ' + p.units : '')

/* ---------- screens ---------- */
const app = $('#app')
let current = 0

function shell(title, body, { back = true, actions = '' } = {}) {
  const hash = location.hash || '#/'
  const tab = (h, e, l, on) => `<a href="${h}" class="${on ? 'on' : ''}"${on ? ' aria-current="page"' : ''}>${e}${l}</a>`
  const r = hash.split('/')[1] || ''
  return `<header class="top">
      ${back ? '<button class="icon-btn" data-act="back" aria-label="Back">‹</button>' : ''}
      <h1>${esc(title)}</h1>${actions}
    </header>
    <main>${body}</main>
    <nav class="tabs"><div>
      ${tab('#/', icon('box'), 'Low stock', r === '' || r === 'part')}
      ${tab('#/search', icon('search'), 'Search', r === 'search')}
      ${tab('#/cat', icon('grid'), 'Categories', r === 'cat')}
      ${tab('#/new', icon('plusCircle'), 'New part', r === 'new')}
    </div></nav>`
}

function loginView(msg) {
  app.innerHTML = `<div class="login">
    <h1>InvenTree</h1><div class="s" style="color:var(--muted)">Sign in to your inventory</div>
    ${msg ? `<div class="err">${esc(msg)}</div>` : ''}
    <form id="login">
      <label for="u">Username</label><input id="u" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" required>
      <label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required>
      <button class="btn primary block" style="margin-top:20px">Sign in</button>
    </form></div>`
  $('#login').onsubmit = async (e) => {
    e.preventDefault()
    const btn = $('#login button'); btn.disabled = true
    try {
      const cred = btoa(String.fromCharCode(...new TextEncoder().encode($('#u').value + ':' + $('#p').value)))
      const r = await fetch('/api/user/token/?' + q({ name: 'mobile-' + Date.now() }), { headers: { Authorization: 'Basic ' + cred, Accept: 'application/json' } })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.token) throw new Error(r.status === 401 || r.status === 403 ? 'Wrong username or password.' : errText(j) || 'Sign-in failed.')
      store.token = j.token
      location.hash = '#/'
      render()
    } catch (err) { loginView(err.message) }
  }
}

function partRow(p) {
  const total = p.total_in_stock ?? p.in_stock ?? 0
  const low = num(p.minimum_stock) > 0 && num(total) < num(p.minimum_stock)
  return `<a class="row" href="#/part/${p.pk}">${thumb(p)}
    <div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${esc(p.IPN ? p.IPN + ' · ' : '')}${esc(p.description || p.category_name || '')}</div></div>
    <div class="qty">${fmt(total)}<small>${esc(p.units || 'in stock')}${p.active === false ? ' · inactive' : low ? ' · low' : ''}</small></div></a>`
}

async function homeView() {
  if (wide()) { app.innerHTML = shell('Inventory', '<div class="hint"><b>Pick a part on the left</b>Search above, or choose one of the parts running low. Use New part to add something.</div>', { back: false }); return }
  app.innerHTML = shell('Low stock', '<div class="spinner"></div>', { back: false })
  const mine = current
  const parts = results(await api('/api/part/?' + q({ low_stock: true, active: true, limit: 100, ordering: 'name' })))
  if (mine !== current) return
  app.innerHTML = shell('Low stock', `
    <a class="btn primary block" href="#/new" style="margin-bottom:6px">${icon('plus', 20)}New part</a>
    <h2>Running low (${fmt(parts.total)})</h2>
    ${parts.length ? `<div class="list">${parts.map(partRow).join('')}</div>${moreNote(parts)}`
      : '<div class="empty">Nothing is running low.<br>Open a part and set its low-stock level to have it show up here.</div>'}
    <div style="text-align:center;margin-top:26px"><button class="btn" data-act="logout">Sign out</button></div>`, { back: false })
  loadImages(app)
}

async function searchView(term) {
  if (wide()) { app.innerHTML = shell('Search', '<div class="hint"><b>Search is on the left</b>Type in the search box above the list.</div>'); setTimeout(() => $('#sideq')?.focus(), 50); return }
  app.innerHTML = shell('Search', `<form class="search" id="sf"><input id="sq" type="search" value="${esc(term)}" placeholder="Search parts" enterkeyhint="search" autocomplete="off"><button class="btn primary">Go</button></form>${term ? '<div class="spinner"></div>' : ''}`)
  $('#sf').onsubmit = (e) => { e.preventDefault(); const v = $('#sq').value.trim(); if (v) location.hash = '#/search/' + encodeURIComponent(v) }
  if (!term) { $('#sq').focus(); return }
  const mine = current
  const parts = results(await api('/api/part/?' + q({ search: term, limit: 40 })))
  if (mine !== current) return
  $('.spinner').outerHTML = parts.length
    ? `<div class="list">${parts.map(partRow).join('')}</div>${moreNote(parts)}`
    : `<div class="empty">No parts match “${esc(term)}”.<br><br><a class="btn" href="#/new">Create it as a new part</a></div>`
  loadImages(app)
}

function stockCard(it, part) {
  const u = unitOf(part)
  const bits = [it.batch && 'Batch ' + it.batch, it.serial && 'Serial ' + it.serial].filter(Boolean).join(' · ')
  const loc = it.location_detail
  return `<div class="card stock" data-item="${it.pk}">
    <div class="top">
      <div><div class="loc">${esc(loc ? loc.pathstring || loc.name : 'No location')}</div>
        <div class="meta">${esc(bits)}${it.status !== 10 ? ` <span class="badge warn">${esc(it.status_text)}</span>` : ''}</div></div>
      <div class="n">${fmt(it.quantity)}<div class="meta" style="font-weight:400">${esc(part.units || '')}</div></div>
    </div>
    <div class="acts"${it.serial ? ' style="grid-template-columns:1fr"' : ''}>
      ${/* InvenTree ignores take, add and count on a serial-numbered item without an error, so only Move is offered */ it.serial ? '' : `<button class="btn" data-act="take" data-item="${it.pk}">Take</button>
      <button class="btn" data-act="addq" data-item="${it.pk}">Add</button>
      <button class="btn" data-act="count" data-item="${it.pk}">Count</button>`}
      <button class="btn" data-act="move" data-item="${it.pk}">Move</button>
    </div></div>`
}

let partTab = 'stock'
let partCache = { part: null, items: [] }
async function partView(id, focus) {
  app.innerHTML = shell('Part', '<div class="spinner"></div>')
  const mine = current
  const [part, items, sps, breaks, bought] = await Promise.all([
    api(`/api/part/${id}/`),
    api('/api/stock/?' + q({ part: id, in_stock: true, location_detail: true, limit: 100 })).then(results),
    api('/api/company/part/?' + q({ part: id, supplier_detail: true, limit: 100 })).then(results),
    api('/api/company/price-break/?' + q({ base_part: id, limit: 500 })).then(results),
    api('/api/stock/?' + q({ part: id, has_purchase_price: true, supplier_part_detail: true, ordering: '-creation_date', limit: 200 })).then(results),
  ])
  if (mine !== current) return
  if (partCache.part?.pk !== part.pk) partTab = 'stock'
  partCache = { part, items, sps, breaks }
  const total = items.reduce((s, i) => s + num(i.quantity), 0)
  const low = num(part.minimum_stock) > 0 && total < num(part.minimum_stock)
  app.innerHTML = shell(part.name, `
    <div class="summary one"><div class="card hero">${thumb(part)}<div style="flex:1;min-width:0"><h2>${esc(part.name)}${part.active === false ? ' <span class="badge warn">Inactive</span>' : ''}</h2><div class="s">${esc(part.description || '')}</div>
      <div class="s">${esc(part.IPN || '')}</div>${part.category ? `<a class="crumb" href="#/cat/${part.category}">${esc(part.category_name || 'Category')}</a>` : ''}</div>
      <button class="icon-btn" data-act="editpart" aria-label="Edit part" title="Edit part">${icon('edit', 20)}</button></div>
    </div>
    <div class="card total" style="margin:12px 0 8px"><span>In stock</span><b>${fmt(total)}<small style="font-size:16px;color:var(--muted);font-weight:400">${esc(unitOf(part))}</small></b></div>
    <div class="levels">
      <button class="row" data-act="minlevel"${low ? ' style="border-color:var(--warn)"' : ''}><div class="grow"><div class="t">${low ? 'Running low' : 'Low-stock level'}</div>
        <div class="s">${num(part.minimum_stock) > 0 ? `Below ${fmt(part.minimum_stock)}${esc(unitOf(part))}` : 'Not set'}</div></div><span class="chev">${icon('edit', 18)}</span></button>
      <button class="row" data-act="maxlevel"><div class="grow"><div class="t">Maximum stock</div>
        <div class="s">${num(part.maximum_stock) > 0 ? `Up to ${fmt(part.maximum_stock)}${esc(unitOf(part))}` : 'Not set'}</div></div><span class="chev">${icon('edit', 18)}</span></button></div>
    <div class="seg" role="tablist">${[['stock', 'Stock', items.length], ['suppliers', 'Suppliers', sps.length], ['prices', 'Prices', bought.filter((i) => num(i.purchase_price) > 0).length]]
      .map(([k, l, n]) => `<button role="tab" aria-selected="${partTab === k}" data-act="tab" data-tab="${k}" class="${partTab === k ? 'on' : ''}">${l}<small>${n}</small></button>`).join('')}</div>
    <div class="panel" data-panel="stock" ${partTab === 'stock' ? '' : 'hidden'}>
      ${items.length ? `<div class="stocks">${items.map((i) => stockCard(i, part)).join('')}</div>` : '<div class="empty">None in stock.</div>'}
      <button class="btn primary block" data-act="newstock" style="margin-top:6px">${icon('plus', 20)}New stock entry</button></div>
    <div class="panel" data-panel="suppliers" ${partTab === 'suppliers' ? '' : 'hidden'}>${suppliersHtml(sps, breaks)}</div>
    <div class="panel" data-panel="prices" ${partTab === 'prices' ? '' : 'hidden'}>${historyHtml(bought, sps)}</div>`)
  loadImages(app)
  if (focus) { const el = $(`[data-item="${focus}"].stock`); if (el) { el.scrollIntoView({ block: 'center' }); el.style.outline = '3px solid var(--primary)' } }
}

const money = (v, cur) => `${num(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}${cur ? ' ' + esc(cur) : ''}`
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '')

function suppliersHtml(sps, breaks) {
  const rows = sps.map((sp) => {
    const pb = breaks.filter((b) => b.part === sp.pk).sort((a, b) => num(a.quantity) - num(b.quantity))
    const pack = num(sp.pack_quantity_native) > 0 && num(sp.pack_quantity_native) !== 1
    const url = safeUrl(sp.link)
    return `<div class="card sup"><div class="t">${esc(sp.supplier_detail?.name || 'Supplier')}${sp.active === false ? ' <span class="badge warn">Inactive</span>' : ''}</div>
      <div class="s">${esc(sp.SKU)}${pack ? ' · sold in packs of ' + fmt(sp.pack_quantity_native) : ''}${sp.MPN ? ' · ' + esc(sp.MPN) : ''}</div>
      ${pb.length ? `<div class="pb">${pb.map((b) => `<span>${fmt(b.quantity)}+ <b>${money(b.price, b.price_currency)}</b></span>`).join('')}</div>` : '<div class="s">No price breaks.</div>'}
      <div class="sup-act">${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open page</a>` : ''}<button class="btn" data-act="addbreak" data-sp="${sp.pk}">${icon('plus', 18)}Price break</button></div></div>`
  }).join('')
  return rows ? `<div class="stocks">${rows}</div>` : '<div class="empty">No supplier parts yet. Add one when you add stock.</div>'
}

const spName = (sps, id) => { const sp = sps.find((x) => x.pk === id); return sp ? `${sp.supplier_detail?.name || ''} ${sp.SKU}`.trim() : '' }

function historyHtml(bought, sps) {
  /* InvenTree sorts by day only, so entries from one day are put in creation order here (higher pk = newer) */
  const rows = bought.filter((i) => i.purchase_price != null && num(i.purchase_price) > 0)
    .sort((x, y) => (y.creation_date || '').localeCompare(x.creation_date || '') || y.pk - x.pk)
  if (!rows.length) return '<div class="empty">No purchase prices recorded yet.</div>'
  const cur = rows[0].purchase_price_currency
  const same = rows.filter((i) => i.purchase_price_currency === cur).map((i) => num(i.purchase_price))
  const stat = (label, v) => `<div class="card total" style="flex-direction:column;align-items:flex-start;gap:4px"><span>${label}</span><b style="font-size:22px">${money(v, cur)}</b></div>`
  return `<div class="summary">${stat('Latest', same[0])}${stat('Lowest', Math.min(...same))}${stat('Highest', Math.max(...same))}</div>
    <div class="list">${rows.slice(0, 50).map((i) => `<div class="row"><div class="grow"><div class="t">${money(i.purchase_price, i.purchase_price_currency)} each</div>
      <div class="s">${esc((i.creation_date || '').slice(0, 10))}${i.supplier_part ? ' · ' + esc(spName(sps, i.supplier_part)) : ''}</div></div>
      <div class="qty">${fmt(i.quantity)}<small>${i.quantity > 0 ? 'in stock' : 'used up'}</small></div></div>`).join('')}</div>
    ${same.length < rows.length ? '<div class="s" style="margin:6px 4px">Latest, lowest and highest use only entries in ' + esc(cur) + '.</div>' : ''}`
}

function priceBreakSheet(spId) {
  const sp = partCache.sps.find((x) => x.pk === Number(spId)); if (!sp) return
  const s = sheet(`<h3>Price break</h3><div class="sub">${esc(sp.supplier_detail?.name || '')} ${esc(sp.SKU)}: the price each when buying this many or more.</div>
    <label for="pbq">Quantity</label><input id="pbq" type="number" inputmode="decimal" min="1" step="any" value="1">
    <label for="pbp">Price each</label><input id="pbp" type="number" inputmode="decimal" min="0" step="any">
    <div id="warn"></div>
    <div class="actions"><button class="btn" data-x type="button">Cancel</button><button class="btn primary" id="go">Save</button></div>`)
  $('[data-x]', s.el).onclick = s.close
  $('#go', s.el).onclick = async () => {
    const qv = $('#pbq', s.el).value, pv = $('#pbp', s.el).value
    if (!(num(qv) > 0) || pv === '' || !(num(pv) >= 0)) { $('#warn', s.el).innerHTML = '<div class="err">Enter a quantity and a price.</div>'; return }
    try {
      await api('/api/company/price-break/', { method: 'POST', body: { part: sp.pk, quantity: num(qv), price: num(pv) } })
      s.close(); toast('Saved'); render(true)
    } catch (err) { $('#warn', s.el).innerHTML = `<div class="err">${esc(err.message)}</div>` }
  }
}

async function browseView(id) {
  app.innerHTML = shell('Categories', '<div class="spinner"></div>')
  const mine = current
  const kidsQ = id ? { parent: id, cascade: false, limit: 100 } : { cascade: false, limit: 100 }
  const [node, kids, content] = await Promise.all([
    id ? api('/api/part/category/' + id + '/') : null,
    api('/api/part/category/?' + q(kidsQ)).then(results),
    id ? api('/api/part/?' + q({ category: id, cascade: false, limit: 100 })).then(results) : [],
  ])
  if (mine !== current) return
  /* The API gives only the parent's id, so walk up to link each level */
  const trail = []
  for (let n = node; n; n = n.parent ? await api('/api/part/category/' + n.parent + '/') : null) trail.unshift(n)
  if (mine !== current) return
  const crumbHtml = `<div class="crumbs"><a href="#/cat">All categories</a>${trail.map((c, i) => `› <a ${i === trail.length - 1 ? '' : `href="#/cat/${c.pk}"`}>${esc(c.name)}</a>`).join('')}</div>`
  const kidRow = (k) => `<a class="row" href="#/cat/${k.pk}"><div class="thumb">${icon('grid', 22)}</div>
    <div class="grow"><div class="t">${esc(k.name)}</div><div class="s">${esc(k.description || '')}</div></div>
    <div class="qty">${fmt(k.part_count)}<small>parts</small></div></a>`
  app.innerHTML = shell(node ? node.name : 'Categories', `${crumbHtml}
    ${kids.length ? `<h2>Sub-categories</h2><div class="list">${kids.map(kidRow).join('')}</div>${moreNote(kids)}` : ''}
    ${id ? `<h2>Parts here</h2>${content.length ? `<div class="list">${content.map(partRow).join('')}</div>${moreNote(content)}` : '<div class="empty">Nothing directly here.</div>'}` : ''}
    ${!kids.length && !id ? '<div class="empty">Nothing set up yet.</div>' : ''}`)
  loadImages(app)
}

/* ---------- sheets ---------- */
function sheet(html) {
  const bg = document.createElement('div')
  bg.className = 'sheet-bg'
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove() })
  $('#layer').appendChild(bg)
  return { el: $('.sheet', bg), close: () => bg.remove() }
}

function quantitySheet({ title, sub, max, start, label, unit, danger, depleteWarning, onSubmit, quick = [], allowZero = false }) {
  const s = sheet(`<h3>${esc(title)}</h3><div class="sub">${esc(sub || '')}</div>
    <div class="stepper"><button class="btn" data-s="-" type="button">−</button>
      <input id="qv" type="number" inputmode="decimal" min="0" step="any" value="${esc(start)}" aria-label="Quantity"><button class="btn" data-s="+" type="button">+</button></div>
    ${quick.length ? `<div class="quick">${quick.map((x) => `<button type="button" class="btn" data-q="${esc(x)}">${esc(x === 'all' ? 'All' : x)}</button>`).join('')}</div>` : ''}
    ${unit ? `<div class="sub" style="margin-top:8px">${esc(unit)}</div>` : ''}
    <div id="warn"></div>
    <label for="nt">Note (optional)</label><input id="nt" type="text" autocomplete="off">
    <div class="actions"><button class="btn" data-x type="button">Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" id="go">${esc(label)}</button></div>`)
  const input = $('#qv', s.el), go = $('#go', s.el), warn = $('#warn', s.el)
  let sure = !depleteWarning
  const check = () => {
    const v = num(input.value)
    const bad = !(v >= 0) || (max !== undefined && v > max) || input.value === ''
    const empties = depleteWarning && max !== undefined && v === max
    warn.innerHTML = max !== undefined && v > max ? `<div class="err">Only ${fmt(max)} on hand.</div>`
      : empties ? `<label class="check"><input type="checkbox" id="sure"><span>${esc(depleteWarning)}</span></label>` : ''
    if (empties) { $('#sure', s.el).onchange = (e) => { sure = e.target.checked; go.disabled = bad || !sure }; sure = false } else sure = true
    go.disabled = bad || !sure || (!allowZero && v === 0)
  }
  input.addEventListener('input', check)
  s.el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.s) { const step = num(input.value) >= 100 ? 10 : 1; input.value = Math.max(0, num(input.value) + (b.dataset.s === '+' ? step : -step)); check() }
    if (b.dataset.q) { input.value = b.dataset.q === 'all' ? max : b.dataset.q; check() }
    if (b.hasAttribute('data-x')) s.close()
  })
  go.onclick = async () => {
    go.disabled = true
    try { await onSubmit(num(input.value), $('#nt', s.el).value.trim()); s.close() } catch (err) { toast(err.message, true); check() }
  }
  check(); input.focus(); input.select()
}

async function adjust(kind, item, qtyV, notes, location) {
  const body = { items: [{ pk: item.pk, quantity: qtyV }], notes }
  if (kind === 'transfer') body.location = location
  await api('/api/stock/' + kind + '/', { method: 'POST', body })
}

function findItem(id) { return partCache.items.find((i) => String(i.pk) === String(id)) }
/* Refresh whatever page is open now: a save that finishes after you left the part cannot draw it over the new page, and a failed refresh shows the error page. */
const afterChange = (msg) => { toast(msg); render(true); refreshSide() }

function takeSheet(item) {
  const part = partCache.part, u = part.units || ''
  quantitySheet({
    title: 'Take from stock', sub: `${part.name} · ${item.location_detail?.pathstring || 'no location'}`, max: num(item.quantity), start: 1,
    unit: `${fmt(item.quantity)}${unitOf(part)} on hand`, label: 'Take', danger: false, quick: [1, 5, 10, 'all'],
    depleteWarning: item.delete_on_deplete ? 'This takes all of it, and the empty stock entry will be removed.' : 'This takes all of it and leaves the count at zero.',
    onSubmit: async (v, n) => { await adjust('remove', item, v, n); afterChange(`Took ${fmt(v)}${u ? ' ' + u : ''}`) },
  })
}
function addSheet(item) {
  const part = partCache.part
  quantitySheet({
    title: 'Add to stock', sub: `${part.name} · ${item.location_detail?.pathstring || 'no location'}`, start: 1, unit: `${fmt(item.quantity)}${unitOf(part)} on hand`, label: 'Add', quick: [1, 5, 10, 50],
    onSubmit: async (v, n) => { await adjust('add', item, v, n); afterChange(`Added ${fmt(v)}`) },
  })
}
function countSheet(item) {
  const part = partCache.part
  quantitySheet({
    title: 'Set the count', sub: `${part.name} · ${item.location_detail?.pathstring || 'no location'}`, start: num(item.quantity), unit: `Counted now: how many are really there?`, label: 'Set count', allowZero: true,
    onSubmit: async (v, n) => { await adjust('count', item, v, n); afterChange('Count saved') },
  })
}
function moveSheet(item) {
  const part = partCache.part
  quantitySheet({
    title: 'Move stock', sub: `${part.name} · from ${item.location_detail?.pathstring || 'no location'}`, max: num(item.quantity), start: num(item.quantity), quick: ['all'],
    unit: `${fmt(item.quantity)}${unitOf(part)} here. Choose how many to move, then where.`, label: 'Next: choose place',
    onSubmit: async (v, n) => new Promise((resolve) => {
      resolve()
      pickLocation(async (loc) => {
        try { await adjust('transfer', item, v, n, loc.pk); afterChange(`Moved ${fmt(v)} to ${loc.name}`) } catch (e) { toast(e.message, true) }
      }, `Move ${fmt(v)} where?`)
    }),
  })
}

function minLevelSheet() {
  const part = partCache.part
  quantitySheet({
    title: 'Low-stock level', sub: `${part.name}: show it on the main page when the total is below this. 0 turns it off.`, start: num(part.minimum_stock),
    unit: `${fmt(part.in_stock)}${unitOf(part)} in stock now`, label: 'Save', allowZero: true,
    onSubmit: async (v) => { await api(`/api/part/${part.pk}/`, { method: 'PATCH', body: { minimum_stock: v } }); afterChange('Saved') },
  })
}

function maxLevelSheet() {
  const part = partCache.part
  quantitySheet({
    title: 'Maximum stock', sub: `${part.name}: an upper limit for the total. 0 clears it.`, start: num(part.maximum_stock),
    unit: `${fmt(part.in_stock)}${unitOf(part)} in stock now`, label: 'Save', allowZero: true,
    onSubmit: async (v) => { await api(`/api/part/${part.pk}/`, { method: 'PATCH', body: { maximum_stock: v } }); afterChange('Saved') },
  })
}

/* Shrink a phone photo before upload: longest side 1600 px, JPEG */
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file)
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read that picture.'))), 'image/jpeg', 0.85)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture.')) }
    img.src = url
  })
}

function editPartSheet() {
  const part = partCache.part
  let cat = part.category ? { pk: part.category, pathstring: part.category_name || '' } : null
  const sw = (id, on, title, help) => `<label class="sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${title}<small>${help}</small></span></label>`
  const s = sheet(`<h3>Edit part</h3><div class="sub">${esc(part.name)}</div>
    <label for="en">Name</label><input id="en" type="text" value="${esc(part.name)}" autocomplete="off">
    <label for="ed">Description</label><input id="ed" type="text" value="${esc(part.description || '')}" autocomplete="off">
    <label>Category</label><button class="row" id="ec" type="button"><div class="grow"><div class="t" id="ect">${esc(cat ? cat.pathstring : 'No category')}</div></div><span class="chev">›</span></button>
    <label for="ei">Picture</label><input id="ei" type="file" accept="image/*"><div class="sub" id="eis">${part.image ? 'Choose a photo to replace the current picture.' : 'No picture yet. Choose a photo to add one.'}</div>
    <div class="switches">
      ${sw('sa', part.active, 'Active', 'Turn off for a part you no longer use. It stops showing in the low-stock list.')}
      ${sw('sp', part.purchaseable, 'Purchaseable', 'Can be bought from suppliers. Needed to add a supplier part.')}
      ${sw('sc', part.consumable, 'Consumable', 'Used up in use, such as glue or a fastener.')}
      ${sw('sl', part.locked, 'Locked', 'Protects its parameters and bill of materials from changes, and stops the part being deleted.')}
    </div>
    <div class="actions"><button class="btn" data-x type="button">Cancel</button><button class="btn primary" id="go">Save</button></div>`)
  const go = $('#go', s.el), name = $('#en', s.el)
  const check = () => { go.disabled = !name.value.trim() }
  name.addEventListener('input', check)
  $('#ec', s.el).onclick = () => pickCategory((c) => { cat = c; $('#ect', s.el).textContent = c.pathstring })
  s.el.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) s.close() })
  go.onclick = async () => {
    go.disabled = true
    const body = {}, want = {
      name: name.value.trim(), description: $('#ed', s.el).value.trim(), category: cat ? cat.pk : null,
      active: $('#sa', s.el).checked, purchaseable: $('#sp', s.el).checked, consumable: $('#sc', s.el).checked, locked: $('#sl', s.el).checked,
    }
    for (const k of Object.keys(want)) if (want[k] !== (k === 'description' ? part.description || '' : part[k] ?? null)) body[k] = want[k]
    const file = $('#ei', s.el).files[0]
    let saved = false
    try {
      if (Object.keys(body).length) { await api(`/api/part/${part.pk}/`, { method: 'PATCH', body }); saved = true }
      if (file) {
        const fd = new FormData(); fd.append('image', await shrinkImage(file), `part-${part.pk}.jpg`)
        await api(`/api/part/${part.pk}/`, { method: 'PATCH', body: fd })
      }
      s.close()
      if (!Object.keys(body).length && !file) return toast('Nothing changed')
      afterChange('Saved')
    } catch (e) {
      if (saved) { s.close(); afterChange('Saved, but the picture failed: ' + e.message) }
      else { toast(e.message, true); check() }
    }
  }
}

/* Picker for locations and categories: search, or drill down level by level */
function picker({ title, base, onPick, field }) {
  const s = sheet(`<h3>${esc(title)}</h3>
    <input id="ps" type="search" placeholder="Search by name" autocomplete="off" style="margin-top:8px">
    <div class="crumbs" id="pc" style="margin-top:10px"></div>
    <div id="pl" class="list"><div class="spinner"></div></div>
    <div class="actions" style="grid-template-columns:1fr"><button class="btn" data-x>Cancel</button></div>`)
  let stack = [], timer
  const list = $('#pl', s.el)
  const load = async (parent, search) => {
    list.innerHTML = '<div class="spinner"></div>'
    const params = search ? { search, limit: 30 } : parent ? { parent: parent.pk, cascade: false, limit: 100 } : { cascade: false, limit: 100 }
    let rows
    try { rows = results(await api(base + '?' + q(params))) } catch (e) { list.innerHTML = `<div class="err">${esc(e.message)}</div>`; return }
    $('#pc', s.el).innerHTML = search ? '' : `<a data-up="root">All</a>${stack.map((n, i) => `› <a data-up="${i}">${esc(n.name)}</a>`).join('')}`
    const selectable = parent && !search ? `<button class="row" data-pick="${parent.pk}"><div class="grow"><div class="t">Use “${esc(parent.name)}”</div><div class="s">${esc(parent.pathstring)}</div></div><span class="badge">Select</span></button>` : ''
    list.innerHTML = selectable + (rows.length ? rows.map((r) => {
      const kids = num(field === 'loc' ? r.sublocations : r.subcategories)
      return `<div class="row" style="padding:0"><button class="grow" style="all:unset;flex:1;padding:12px;min-width:0;cursor:pointer" data-pick="${r.pk}"><div class="t">${esc(r.name)}</div><div class="s">${esc(r.pathstring)}</div></button>
        ${kids ? `<button class="icon-btn" data-open="${r.pk}" aria-label="Open">›</button>` : ''}</div>`
    }).join('') : '<div class="empty">Nothing here.</div>')
    list._rows = rows
  }
  s.el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pick],[data-open],[data-up],[data-x]'); if (!b) return
    if (b.hasAttribute('data-x')) return s.close()
    if (b.dataset.up) { const i = b.dataset.up; stack = i === 'root' ? [] : stack.slice(0, Number(i) + 1); return load(stack[stack.length - 1]) }
    const id = Number((b.dataset.pick ?? b.dataset.open))
    const node = (list._rows || []).find((r) => r.pk === id) || stack[stack.length - 1]
    if (b.dataset.open) {
      if ($('#ps', s.el).value.trim()) stack = [] /* a search result is not below the folder you were in */
      stack.push(node); $('#ps', s.el).value = ''; return load(node)
    }
    s.close(); onPick(node)
  })
  $('#ps', s.el).addEventListener('input', (e) => { clearTimeout(timer); timer = setTimeout(() => load(null, e.target.value.trim()), 250) })
  load()
}
const pickLocation = (onPick, title = 'Choose a location') => picker({ title, base: '/api/stock/location/', onPick, field: 'loc' })
/* With exactly one stock location on the server, new stock goes there; otherwise it is left without one. */
let onlyLoc
const onlyLocation = () => (onlyLoc ||= api('/api/stock/location/?' + q({ limit: 2 })).then((j) => { const r = results(j); return r.length === 1 && (j.count ?? r.length) === 1 && !r[0].structural ? r[0].pk : null }).catch(() => { onlyLoc = null; return null }))
const pickCategory = (onPick) => picker({ title: 'Choose a category', base: '/api/part/category/', onPick, field: 'cat' })

function newStockSheet() {
  const part = partCache.part
  let created = null, sps = {}
  const s = sheet(`<h3>New stock entry</h3><div class="sub">${esc(part.name)}</div>
    <label>How many${part.units ? ' (' + esc(part.units) + ')' : ''}</label><input id="nq" type="number" inputmode="decimal" min="0" step="any" value="1">
    <label for="nsp">Supplier part (optional)</label><select id="nsp"><option value="">None</option></select>
    <div id="npack" hidden>
      <label for="npk">The number above is</label><select id="npk"><option value="items" selected>Individual items</option><option value="packs"></option></select>
    </div>
    <div id="nnew" hidden>
      <label for="nsu">Supplier</label><select id="nsu"></select>
      <div id="nsnw" hidden><label for="nsn">New supplier name</label><input id="nsn" type="text" autocomplete="off"></div>
      <label for="nsk">Supplier part number</label><input id="nsk" type="text" autocomplete="off" autocapitalize="none">
    </div>
    <label for="npr" id="nprl">Purchase price, each (optional)</label><input id="npr" type="number" inputmode="decimal" min="0" step="any" placeholder="0.00">
    <div class="sub" style="margin:8px 4px 0">This records a separate stock entry. To raise the count of an entry that already exists, close this and tap Add on it.</div>
    <div class="actions"><button class="btn" data-x type="button">Cancel</button><button class="btn primary" id="go" disabled>Create entry</button></div>`)
  const go = $('#go', s.el), qty = $('#nq', s.el), sp = $('#nsp', s.el), su = $('#nsu', s.el), sk = $('#nsk', s.el), sn = $('#nsn', s.el), pr = $('#npr', s.el), pk = $('#npk', s.el)
  const isNew = () => sp.value === 'new'
  const newSup = () => su.value === 'newsup'
  let suppliers = []
  const supplierByName = (n) => suppliers.find((x) => x.name.trim().toLowerCase() === n.trim().toLowerCase())
  /* A supplier part with a pack size makes InvenTree ask whether the number is packs or items (use_pack_size). */
  const packSize = () => { const n = Number(sps[sp.value]?.pack_quantity_native); return n > 0 ? n : 1 }
  const check = () => {
    $('#nnew', s.el).hidden = !isNew()
    $('#nsnw', s.el).hidden = !newSup()
    const n = packSize(), packed = n !== 1
    $('#npack', s.el).hidden = !packed
    if (packed) pk.options[1].textContent = `Packs (1 pack = ${fmt(n)}${unitOf(part)}${num(qty.value) > 0 ? `, so ${fmt(num(qty.value))} packs = ${fmt(num(qty.value) * n)}${unitOf(part)}` : ''})`
    $('#nprl', s.el).textContent = packed && pk.value === 'packs' ? 'Purchase price, each pack (optional)' : 'Purchase price, each (optional)'
    go.disabled = !(num(qty.value) > 0) || (isNew() && (!su.value || (newSup() && !sn.value.trim()) || !sk.value.trim())) || (pr.value !== '' && !(num(pr.value) >= 0))
  }
  ;[qty, sp, su, sn, sk, pr, pk].forEach((el) => el.addEventListener('input', check))
  ;(async () => {
    try {
      const [parts, sups] = await Promise.all([
        api('/api/company/part/?' + q({ part: part.pk, supplier_detail: true, limit: 100 })),
        api('/api/company/?' + q({ is_supplier: true, active: true, limit: 1000 })),
      ])
      results(parts).forEach((r) => { sps[r.pk] = r })
      sp.innerHTML = '<option value="">None</option>' + results(parts).map((r) => `<option value="${r.pk}">${esc(r.SKU)} · ${esc(r.supplier_detail?.name || '')}</option>`).join('') + (part.purchaseable ? '<option value="new">New supplier part…</option>' : '')
      suppliers = results(sups)
      su.innerHTML = '<option value="">Choose a supplier</option>' + results(sups).map((r) => `<option value="${r.pk}">${esc(r.name)}</option>`).join('') + '<option value="newsup">New supplier…</option>'
    } catch (e) { toast(e.message, true) }
  })()
  check()
  qty.addEventListener('focus', () => qty.select())
  s.el.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) s.close() })
  go.onclick = async () => {
    go.disabled = true
    try {
      const body = { part: part.pk, quantity: num(qty.value) }
      const loc = await onlyLocation(); if (loc) body.location = loc
      if (isNew()) {
        if (newSup()) { const c = supplierByName(sn.value) || await api('/api/company/', { method: 'POST', body: { name: sn.value.trim(), is_supplier: true } }); su.insertAdjacentHTML('beforeend', `<option value="${c.pk}">${esc(c.name)}</option>`); su.value = String(c.pk) }
        created = created || (await api('/api/company/part/', { method: 'POST', body: { part: part.pk, supplier: Number(su.value), SKU: sk.value.trim() } }))
        body.supplier_part = created.pk
      } else if (sp.value) body.supplier_part = Number(sp.value)
      if (!isNew() && sp.value && packSize() !== 1) body.use_pack_size = pk.value === 'packs'
      if (pr.value !== '') body.purchase_price = num(pr.value)
      await api('/api/stock/', { method: 'POST', body })
      s.close(); afterChange('Stock entry created')
    } catch (e) { toast(e.message, true); check() }
  }
}

/* ---------- new part ---------- */
function newView() {
  let cat = null
  app.innerHTML = shell('New part', `<form id="nf">
    <label for="nn">Name</label><input id="nn" type="text" required autocomplete="off">
    <label for="nd">Description</label><input id="nd" type="text" autocomplete="off">
    <label>Category</label><button class="row" id="nc" type="button"><div class="grow"><div class="t" id="nct">Choose a category</div></div><span class="chev">›</span></button>
    <label for="nu">Unit (leave empty for pieces)</label><input id="nu" type="text" placeholder="m, kg, l" autocomplete="off" autocapitalize="none">
    <h2>Starting stock (optional)</h2>
    <label for="nq">How many</label><input id="nq" type="number" inputmode="decimal" min="0" step="any" value="0">
    <button class="btn primary block" id="ns" style="margin-top:22px">Create part</button></form>`)
  $('#nq').addEventListener('focus', (e) => e.target.select())
  $('#nc').onclick = () => pickCategory((c) => { cat = c; $('#nct').textContent = c.pathstring })
  $('#nf').onsubmit = async (e) => {
    e.preventDefault()
    const n = num($('#nq').value)
    const btn = $('#ns'); btn.disabled = true
    try {
      const body = { name: $('#nn').value.trim(), description: $('#nd').value.trim() || $('#nn').value.trim(), units: $('#nu').value.trim(), active: true, component: true, purchaseable: true }
      if (cat) body.category = cat.pk
      if (n > 0) { const loc = await onlyLocation(); body.initial_stock = loc ? { quantity: n, location: loc } : { quantity: n } }
      const part = await api('/api/part/', { method: 'POST', body })
      toast('Part created')
      location.hash = '#/part/' + part.pk
    } catch (err) { toast(err.message, true); btn.disabled = false }
  }
}


/* sidebar (wide screens) */
const wide = () => matchMedia('(min-width:960px)').matches
function markActive() {
  const m = (location.hash || '').match(/^#\/part\/(\d+)/)
  $$('#side .row').forEach((a) => a.classList.toggle('on', !!m && a.getAttribute('href') === '#/part/' + m[1]))
}
let sideTimer, sideSeq = 0
async function refreshSide() {
  const side = $('#side'); if (!side) return
  if (!store.token || !wide()) { side.innerHTML = ''; return }
  if (!$('#sideq')) {
    side.innerHTML = `<div class="sidehead"><div class="brand">InvenTree</div><a class="btn primary" href="#/new">${icon('plus', 18)}New part</a></div>
      <div class="sidesearch"><input id="sideq" type="search" placeholder="Search parts" autocomplete="off"></div>
      <div class="sidenav"><a href="#/cat">Categories</a><button id="sideout" type="button">Sign out</button></div>
      <div class="sidelist" id="sidelist"><div class="spinner"></div></div>`
    $('#sideq').addEventListener('input', () => { clearTimeout(sideTimer); sideTimer = setTimeout(refreshSide, 250) })
    $('#sideout').onclick = () => { store.token = null; location.hash = '#/'; render() }
  }
  const term = $('#sideq').value.trim(), mine = ++sideSeq
  let parts
  try { parts = results(await api('/api/part/?' + q(term ? { search: term, limit: 40 } : { low_stock: true, active: true, limit: 100, ordering: 'name' }))) }
  catch (e) { if (mine === sideSeq && e.status !== 401) $('#sidelist').innerHTML = `<div class="err">${esc(e.message)}</div>`; return }
  if (mine !== sideSeq) return
  $('#sidelist').innerHTML = `<h2>${term ? `Results (${fmt(parts.total)})` : `Running low (${fmt(parts.total)})`}</h2>` +
    (parts.length ? `<div class="list">${parts.map(partRow).join('')}</div>${moreNote(parts)}` : `<div class="empty">${term ? 'No parts match.' : 'Nothing is running low.'}</div>`)
  loadImages($('#sidelist')); markActive()
}
window.addEventListener('hashchange', markActive)
window.addEventListener('resize', () => { if (!!$('#sideq') !== wide() && store.token) refreshSide() })

/* ---------- global actions and routing ---------- */
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#layer .sheet-bg:last-child')?.remove() })
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return
  const act = b.dataset.act
  if (act === 'back') { history.length > 1 ? history.back() : (location.hash = '#/') }
  if (act === 'retry') render()
  if (act === 'logout') { store.token = null; location.hash = '#/'; render() }
  if (act === 'newstock') newStockSheet()
  if (act === 'minlevel') minLevelSheet()
  if (act === 'maxlevel') maxLevelSheet()
  if (act === 'tab') { partTab = b.dataset.tab; $$('.seg button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b) }); $$('.panel').forEach((x) => { x.hidden = x.dataset.panel !== partTab }) }
  if (act === 'editpart') editPartSheet()
  if (act === 'addbreak') priceBreakSheet(b.dataset.sp)
  const item = b.dataset.item && findItem(b.dataset.item)
  if (item) ({ take: takeSheet, addq: addSheet, count: countSheet, move: moveSheet })[act]?.(item)
})

/* A bad id in the address makes the API answer 400 or 404 with a field message that means nothing to a person */
const missing = (msg) => (e) => { throw e.status === 400 || e.status === 404 ? new ApiError(404, msg) : e }
const safeDecode = (v) => { try { return decodeURIComponent(v) } catch { return v } }
/* Back and forward return to where you were in the list. Positions are kept per address; a link you tap opens a page at the top. */
const scrollAt = {}
let shownHash = null, linkNav = false
const scroller = () => (wide() ? $('.app') : null)
document.addEventListener('scroll', () => {
  if (location.hash === shownHash) scrollAt[shownHash] = scroller() ? scroller().scrollTop : window.scrollY
}, true)
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) linkNav = true }, true)
const setScroll = (y) => { const sc = scroller(); if (sc) sc.scrollTop = y; else window.scrollTo(0, y) }
async function render(keep) {
  $('#layer').innerHTML = ''
  const mine = ++current
  if (!store.token) { refreshSide(); return loginView() }
  if (!$('#sideq') && wide()) refreshSide(); else markActive()
  const [, route = '', a = '', b = ''] = (location.hash || '#/').split('?')[0].split('/')
  const qs = new URLSearchParams((location.hash.split('?')[1]) || '')
  try {
    if (route === 'search') await searchView(safeDecode(a))
    else if (route === 'part') await partView(a, keep ? null : qs.get('item')).catch(missing('That part was not found.'))
    else if (route === 'cat') await browseView(a).catch(missing('That category was not found.'))
    else if (route === 'new') newView()
    else await homeView()
  } catch (err) {
    if (err.status === 401 || mine !== current) return
    app.innerHTML = shell('Problem', `<div class="err">${esc(err.message)}</div><button class="btn block" data-act="retry">Try again</button>`)
  }
  if (!keep) {
    setScroll(!linkNav && scrollAt[location.hash] || 0); if (scroller()) window.scrollTo(0, 0)
    linkNav = false
  }
  shownHash = location.hash
}
window.addEventListener('hashchange', () => render())
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/m/sw.js').catch(() => {})
render()
