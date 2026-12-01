/* ==========================================================================
   WAGARZAM TISS — Application
   Catalogue, filtres, fiche article avec zoom, devis, envoi WhatsApp / e-mail.
   ⚠ Pour gérer les produits et les prix, modifiez js/catalogue.js (pas ce fichier).
   ========================================================================== */
(() => {
  'use strict';

  const CFG = window.WZ_CONFIG || {};
  const PHOTOS = window.WZ_PHOTOS || {};
  const CATS = window.WZ_CATEGORIES || [];
  const doc = document;
  const root = doc.documentElement;
  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => Array.from(r.querySelectorAll(s));

  /* ------------------------------------------------------------------ outils */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[×*/]/g, 'x').replace(/(\d)\s*x\s*(\d)/g, '$1x$2').replace(/'/g, ' ');
  const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const money = (n) => nf.format(n) + ' ' + (CFG.devise || 'DH');
  const HT = CFG.mentionPrix || 'HT';
  const num = (v) => {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const n = parseFloat(String(v).replace(/[\s  ]/g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
    return isFinite(n) ? n : null;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } },
  };
  const todayISO = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Casablanca' });
  const waLink = (text) => `https://wa.me/${CFG.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  const telHref = () => {
    const d = String(CFG.telephone || '').replace(/\D/g, '');
    return 'tel:' + (d.startsWith('0') ? '+212' + d.slice(1) : '+' + d);
  };

  const STATUTS = {
    'en-stock': 'En stock',
    'stock-limite': 'Stock limité',
    'sur-commande': 'Sur commande',
    'rupture': 'Rupture de stock',
  };
  const UNITES = { 'pièce': ['pièce', 'pièces'], 'mètre': ['mètre', 'mètres'], 'lot': ['lot', 'lots'] };
  const unitLabel = (u, q) => { const x = UNITES[u] || UNITES['pièce']; return q > 1 ? x[1] : x[0]; };
  const COLOR_HEX = { blanc: '#FFFFFF', ecru: '#F1E9D8', creme: '#F5EEDF', beige: '#E3D3BC', sable: '#D9C4A5', taupe: '#9C8B7A', gris: '#A7A39E', anthracite: '#3F3D3B', noir: '#1D1915', bleu: '#3F5E86', marine: '#22304A', canard: '#1F6F73', vert: '#3E6B4A', olive: '#7A7A45', rouge: '#A63A2E', bordeaux: '#6E2430', rose: '#E3B5B0', terracotta: '#B9653D', ocre: '#C9933E', jaune: '#E3C25A', moutarde: '#C79B2D', orange: '#D9773A', violet: '#6B4E7A' };
  const colorName = (c) => (typeof c === 'string' ? c : (c && c.nom) || '');
  const colorHex = (c) => (c && c.hex) || COLOR_HEX[norm(colorName(c)).split(' ')[0]] || '#D8CFC4';

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8v6M8 11h6"/></svg>',
  };
  // Dessins au trait des nuanciers, un par type d'article (choisis d'après l'id ou le champ « icone »)
  const LINE = (d) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const SKETCH = {
    'drap-housse': LINE('<path d="M7 21 24 13l17 8-17 8Z"/><path d="M7 21v6l17 8 17-8v-6"/><path d="M11 25.5c1.5.3 2.5 1.3 2.8 2.8M37 25.5c-1.5.3-2.5 1.3-2.8 2.8"/>'),
    'drap-plat': LINE('<rect x="9" y="14" width="30" height="21" rx="1.5"/><path d="M9 20h30M9 29.5h30M9 31.5h30"/><path d="M15 14v21" opacity=".5"/>'),
    'housse': LINE('<rect x="9" y="10" width="30" height="28" rx="2"/><path d="M9 31h30"/><circle cx="17" cy="34.5" r=".9"/><circle cx="24" cy="34.5" r=".9"/><circle cx="31" cy="34.5" r=".9"/><path d="M9 14h30" opacity=".4"/>'),
    'couette': LINE('<rect x="7" y="12" width="34" height="24" rx="6"/><path d="M7 24h34M18.5 12v24M29.5 12v24" opacity=".7"/>'),
    'taie': LINE('<path d="M9 16c5-2.4 25-2.4 30 0 2 5.3 2 10.7 0 16-5 2.4-25 2.4-30 0-2-5.3-2-10.7 0-16Z"/><path d="M13 19.5c4.5-1.6 17.5-1.6 22 0 1.3 3 1.3 6 0 9-4.5 1.6-17.5 1.6-22 0-1.3-3-1.3-6 0-9Z" opacity=".55"/>'),
    'serviette': LINE('<rect x="9" y="29" width="30" height="7" rx="2.5"/><rect x="11" y="22" width="26" height="7" rx="2.5"/><rect x="13" y="15" width="22" height="7" rx="2.5"/><path d="M32 15v7M34 22v7M36 29v7" opacity=".5"/>'),
    'piscine': LINE('<rect x="11" y="12" width="26" height="13" rx="6.5"/><circle cx="17.5" cy="18.5" r="3"/><path d="M7 33c3-2 5-2 8.5 0s5.5 2 8.5 0 5.5-2 8.5 0 5 2 8.5 0M7 38c3-2 5-2 8.5 0s5.5 2 8.5 0 5.5-2 8.5 0 5 2 8.5 0" opacity=".7"/>'),
    'tapis': LINE('<rect x="10" y="15" width="28" height="18" rx="2.5"/><rect x="13.5" y="18.5" width="21" height="11" rx="1.5" opacity=".55"/><path d="M12 33v3M17 33v3M22 33v3M27 33v3M32 33v3M36 33v3" opacity=".6"/>'),
    'tissu': LINE('<ellipse cx="14" cy="24" rx="6" ry="13"/><circle cx="14" cy="24" r="2"/><path d="M14 11h20c3.3 0 6 5.8 6 13s-2.7 13-6 13H14"/><path d="M40 30l-2 7h-5" opacity=".6"/>'),
    'tote': LINE('<path d="M11 19h26l-2.5 20h-21Z"/><path d="M18 19v-3a6 6 0 0 1 12 0v3"/><path d="M15 25h18" opacity=".5"/>'),
    'parasol': LINE('<path d="M24 9c-9.5 0-17 6.2-18 14h36c-1-7.8-8.5-14-18-14Z"/><path d="M24 9c-3.5 3-5 8-5 14M24 9c3.5 3 5 8 5 14" opacity=".55"/><path d="M24 23v17M19 40h10"/>'),
    'lit': LINE('<path d="M7 36V16M41 36V27a4 4 0 0 0-4-4H7M7 31h34"/><rect x="11" y="17" width="10" height="6" rx="3"/>'),
  };
  function sketchOf(p) {
    if (p.icone && SKETCH[p.icone]) return SKETCH[p.icone];
    const k = norm(p.id + ' ' + p.nom);
    if (k.includes('drap-housse') || k.includes('drap housse')) return SKETCH['drap-housse'];
    if (k.includes('drap')) return SKETCH['drap-plat'];
    if (k.includes('housse')) return SKETCH.housse;
    if (k.includes('couette')) return SKETCH.couette;
    if (k.includes('taie') || k.includes('oreiller')) return SKETCH.taie;
    if (k.includes('piscine')) return SKETCH.piscine;
    if (k.includes('serviette')) return SKETCH.serviette;
    if (k.includes('tapis')) return SKETCH.tapis;
    if (k.includes('tote') || k.includes('sac')) return SKETCH.tote;
    if (k.includes('parasol')) return SKETCH.parasol;
    if (p.categorie === 'tissus') return SKETCH.tissu;
    return SKETCH.lit;
  }

  /* ------------------------------------------------------ préparation données */
  let PRODUCTS = [];
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  function resolveImg(v) {
    if (!v) return null;
    const s = String(v).trim();
    return PHOTOS[s] || s;
  }
  function promoActive(p) {
    const pr = p.promo;
    if (!pr || !(num(pr.remise) > 0)) return false;
    const t = todayISO();
    if (pr.debut && t < pr.debut) return false;
    if (pr.jusqua && t > pr.jusqua) return false;
    return true;
  }
  function priceOf(p, t) {
    if (!t || t.prix == null) return { prix: null, ancien: null };
    if (t.prixPromo != null && t.prixPromo < t.prix) return { prix: t.prixPromo, ancien: t.prix };
    if (p._promo) return { prix: Math.round(t.prix * (1 - num(p.promo.remise) / 100)), ancien: t.prix };
    return { prix: t.prix, ancien: null };
  }
  function textureOf(p) {
    if (p.texture) return p.texture;
    const m = norm(p.matiere);
    if (p.categorie === 'bain') return 'eponge';
    if (m.includes('percale')) return 'percale';
    if (m.includes('soie')) return 'soie';
    if (m.includes('lin') && !m.includes('linge')) return 'lin';
    if (m.includes('exterieur')) return 'exterieur';
    if (m.includes('poly')) return 'polycoton';
    if (m.includes('coton')) return 'coton';
    return 'toile';
  }
  function prepare(list) {
    return list.filter((p) => p && p.id && p.nom && !p.masquer).map((p, i) => {
      const tailles = (Array.isArray(p.tailles) && p.tailles.length ? p.tailles : [{ taille: '', prix: null }])
        .map((t) => ({ taille: String(t.taille || '').trim(), prix: num(t.prix), prixPromo: num(t.prixPromo) }));
      const cat = CATS.find((c) => c.id === p.categorie);
      const o = Object.assign({}, p, {
        _i: i,
        tailles,
        images: (p.images || []).map(resolveImg).filter(Boolean),
        usages: (p.usages || []).filter(Boolean),
        couleurs: (p.couleurs || []).filter(Boolean),
        statut: STATUTS[p.statut] ? p.statut : 'en-stock',
        unite: UNITES[p.unite] ? p.unite : 'pièce',
        catNom: cat ? cat.nom : (p.categorie || ''),
        matiere: p.matiere || '',
      });
      o._promo = promoActive(o);
      o._prices = tailles.map((t) => priceOf(o, t));
      const priced = o._prices.filter((x) => x.prix != null).map((x) => x.prix);
      o._min = priced.length ? Math.min(...priced) : null;
      o._hasPromo = o._prices.some((x) => x.ancien != null);
      o._tex = textureOf(o);
      o._hay = norm([o.nom, o.gamme, o.matiere, o.catNom, o.usages.join(' '), tailles.map((t) => t.taille).join(' '), o.description, o.couleurs.map(colorName).join(' ')].join(' '));
      return o;
    });
  }

  /* ------------------------------------------------------------ état filtres */
  const state = { cat: 'all', q: '', matieres: new Set(), usages: new Set(), tailles: new Set(), couleurs: new Set(), dispo: false, promo: false, tri: 'pertinence' };
  const FACETS = [
    { key: 'matieres', label: 'Matière', values: (p) => (p.matiere ? [p.matiere] : []) },
    { key: 'usages', label: 'Usage', values: (p) => p.usages },
    { key: 'tailles', label: 'Dimensions', values: (p) => p.tailles.map((t) => t.taille).filter((t) => /\d/.test(t)), pills: true },
    { key: 'couleurs', label: 'Couleur', values: (p) => p.couleurs.map(colorName), colors: true },
  ];

  function matches(p, ignore) {
    if (state.cat !== 'all' && p.categorie !== state.cat) return false;
    if (state.q) {
      const toks = norm(state.q).split(/\s+/).filter(Boolean);
      if (!toks.every((t) => p._hay.includes(t))) return false;
    }
    for (const f of FACETS) {
      if (f.key === ignore) continue;
      const sel = state[f.key];
      if (sel.size && !f.values(p).some((v) => sel.has(v))) return false;
    }
    if (state.dispo && p.statut === 'rupture') return false;
    if (state.promo && !p._hasPromo) return false;
    return true;
  }
  function sorted(list) {
    const l = list.slice();
    const big = Number.MAX_SAFE_INTEGER;
    if (state.tri === 'prix-asc') l.sort((a, b) => (a._min ?? big) - (b._min ?? big) || a._i - b._i);
    else if (state.tri === 'prix-desc') l.sort((a, b) => (b._min ?? -1) - (a._min ?? -1) || a._i - b._i);
    else if (state.tri === 'nom') l.sort((a, b) => a.nom.localeCompare(b.nom, 'fr') || a._i - b._i);
    else l.sort((a, b) => a._i - b._i);
    return l;
  }

  /* ----------------------------------------------------------------- rendu */
  const els = {};

  function swatchHTML(p, withLabel = true) {
    return `<div class="swatch tx-${esc(p._tex)}"><div class="swatch__mark">${sketchOf(p)}${withLabel ? `<span>${esc(p.matiere || p.gamme || p.catNom)}</span>` : ''}</div></div>`;
  }
  function priceHTML(p, idx) {
    if (idx != null) {
      const x = p._prices[idx];
      if (!x || x.prix == null) return '<span class="price price--quote">Prix sur devis</span>';
      return `<span class="price">${money(x.prix)}<small>${HT}${p.unite === 'mètre' ? ' / m' : ''}</small>${x.ancien ? `<s>${money(x.ancien)}</s>` : ''}</span>`;
    }
    if (p._min == null) return '<span class="price price--quote">Prix sur devis</span>';
    const priced = p._prices.filter((x) => x.prix != null);
    const many = new Set(priced.map((x) => x.prix)).size > 1;
    const best = priced.find((x) => x.prix === p._min);
    return `<span class="price">${many ? '<span class="from">dès</span>' : ''}${money(p._min)}<small>${HT}${p.unite === 'mètre' ? ' / m' : ''}</small>${best && best.ancien ? `<s>${money(best.ancien)}</s>` : ''}</span>`;
  }
  function badgesHTML(p) {
    const b = [];
    if (p._hasPromo) b.push(`<span class="badge badge--promo">${esc((p.promo && p.promo.label) || 'Promo')}</span>`);
    if (p.nouveau) b.push('<span class="badge">Nouveau</span>');
    if (p.statut === 'rupture') b.push('<span class="badge badge--out">Rupture</span>');
    else if (p.statut === 'stock-limite') b.push('<span class="badge badge--low">Stock limité</span>');
    else if (p.statut === 'sur-commande') b.push('<span class="badge">Sur commande</span>');
    return b.length ? `<div class="card__badges">${b.join('')}</div>` : '';
  }
  function cardHTML(p) {
    const n = p.tailles.length;
    const media = p.images.length
      ? `<img src="${esc(p.images[0])}" alt="${esc(p.nom)} — ${esc(p.gamme || p.catNom)}" width="700" height="949" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
      : swatchHTML(p);
    const meta = n > 1 ? `${n} dimensions` : (p.tailles[0].taille || '');
    const quick = p.statut === 'rupture' ? '' :
      `<button type="button" class="card__quick" data-quick="${esc(p.id)}" aria-label="${n > 1 ? 'Choisir une dimension' : 'Ajouter au devis'} : ${esc(p.nom)} ${esc(p.gamme || '')}">${ICON.plus}</button>`;
    return `<article class="card">
      <div class="card__media">${media}${badgesHTML(p)}${quick}</div>
      <button type="button" class="card__hit" data-open="${esc(p.id)}" aria-label="Voir le détail : ${esc(p.nom)} ${esc(p.gamme || '')}"></button>
      <div class="card__body">
        <p class="card__eyebrow">${esc(p.catNom)}</p>
        <h3 class="card__title">${esc(p.nom)}</h3>
        <p class="card__meta">${esc([p.gamme && p.gamme !== p.catNom ? p.gamme : p.matiere, meta].filter((v, i, a) => v && a.indexOf(v) === i).join(' · '))}</p>
        ${priceHTML(p)}
      </div>
    </article>`;
  }

  function renderCats() {
    const counts = {};
    PRODUCTS.forEach((p) => { counts[p.categorie] = (counts[p.categorie] || 0) + 1; });
    const list = [{ id: 'all', nom: 'Tout' }].concat(CATS.filter((c) => counts[c.id]));
    els.cats.innerHTML = list.map((c) => `<button type="button" class="cat" data-cat="${esc(c.id)}" aria-pressed="${state.cat === c.id}">${esc(c.nom)}<span>${c.id === 'all' ? PRODUCTS.length : counts[c.id]}</span></button>`).join('');
  }

  function renderFacets() {
    let html = '';
    for (const f of FACETS) {
      const pool = PRODUCTS.filter((p) => matches(p, f.key));
      const base = PRODUCTS.filter((p) => state.cat === 'all' || p.categorie === state.cat);
      const values = [];
      const seen = new Set();
      base.forEach((p) => f.values(p).forEach((v) => { if (!seen.has(v)) { seen.add(v); values.push(v); } }));
      state[f.key].forEach((v) => { if (!seen.has(v)) { seen.add(v); values.push(v); } });
      if (values.length < 2 && !state[f.key].size) continue;
      const count = (v) => pool.filter((p) => f.values(p).includes(v)).length;
      if (f.pills) {
        html += `<fieldset class="facet"><legend>${f.label}</legend><div class="pills">${values.map((v) =>
          `<label class="pill-opt"><input type="checkbox" data-facet="${f.key}" value="${esc(v)}"${state[f.key].has(v) ? ' checked' : ''}><span>${esc(v.replace(/\s*cm$/, ''))}</span></label>`).join('')}</div></fieldset>`;
      } else {
        html += `<fieldset class="facet"><legend>${f.label}</legend>${values.map((v) => {
          const c = count(v);
          const dot = f.colors ? `<span class="color-dot" style="background:${esc(colorHex(PRODUCTS.flatMap((p) => p.couleurs).find((x) => colorName(x) === v)))}"></span>` : '';
          return `<label class="check${c ? '' : ' is-zero'}"><input type="checkbox" data-facet="${f.key}" value="${esc(v)}"${state[f.key].has(v) ? ' checked' : ''}>${dot}${esc(v)}<small>${c}</small></label>`;
        }).join('')}</fieldset>`;
      }
    }
    const anyOut = PRODUCTS.some((p) => p.statut === 'rupture');
    const anyPromo = PRODUCTS.some((p) => p._hasPromo);
    if (anyOut || anyPromo) {
      html += `<fieldset class="facet"><legend>Disponibilité</legend>
        ${anyOut ? `<label class="check"><input type="checkbox" data-flag="dispo"${state.dispo ? ' checked' : ''}>Masquer les ruptures</label>` : ''}
        ${anyPromo ? `<label class="check"><input type="checkbox" data-flag="promo"${state.promo ? ' checked' : ''}>En promotion</label>` : ''}
      </fieldset>`;
    }
    els.facets.innerHTML = html;
  }

  function activeCount() {
    return state.matieres.size + state.usages.size + state.tailles.size + state.couleurs.size + (state.dispo ? 1 : 0) + (state.promo ? 1 : 0);
  }
  function renderActive() {
    const chips = [];
    for (const f of FACETS) state[f.key].forEach((v) => chips.push(`<button type="button" class="chip-x" data-remove="${f.key}" data-value="${esc(v)}" aria-label="Retirer le filtre ${esc(v)}">${esc(v)}</button>`));
    if (state.dispo) chips.push('<button type="button" class="chip-x" data-remove-flag="dispo">Sans ruptures</button>');
    if (state.promo) chips.push('<button type="button" class="chip-x" data-remove-flag="promo">En promotion</button>');
    if (state.q) chips.push(`<button type="button" class="chip-x" data-remove-q>« ${esc(state.q)} »</button>`);
    if (chips.length > 1) chips.push('<button type="button" class="chip-x chip-x--reset" data-reset>Tout effacer</button>');
    els.active.innerHTML = chips.join('');
    const n = activeCount();
    els.filtersN.textContent = n ? String(n) : '';
  }

  function renderGrid() {
    const list = sorted(PRODUCTS.filter((p) => matches(p)));
    els.grid.innerHTML = list.length ? list.map(cardHTML).join('') :
      '<div class="empty-state"><p>Aucun article ne correspond à votre recherche.</p><button type="button" class="btn btn--ghost" data-reset>Effacer les filtres</button></div>';
    els.results.textContent = `${list.length} article${list.length > 1 ? 's' : ''}`;
    if (els.apply) els.apply.textContent = `Voir ${list.length} article${list.length > 1 ? 's' : ''}`;
  }

  function update(opts = {}) {
    if (opts.cats) renderCats();
    renderFacets();
    renderActive();
    renderGrid();
  }

  function setCategory(id) {
    state.cat = id;
    state.tailles.clear();
    $$('.cat', els.cats).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === id)));
    const active = $(`.cat[data-cat="${CSS.escape(id)}"]`, els.cats);
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    update();
  }
  function resetFilters() {
    FACETS.forEach((f) => state[f.key].clear());
    state.dispo = false; state.promo = false; state.q = '';
    els.q.value = '';
    update();
  }

  /* -------------------------------------------------------- dialogues (base) */
  function openDialog(d) {
    if (d.open) return;
    d.showModal();
    root.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
  }
  function closeDialog(d, after) {
    if (!d.open || d._closing) return;
    d._closing = true;
    d.classList.remove('is-open');
    let finished = false;
    const done = () => {
      if (finished) return; finished = true;
      d._closing = false;
      d.close();
      if (!$$('dialog[open]').length) root.classList.remove('is-locked');
      if (after) after();
    };
    d.addEventListener('transitionend', (e) => { if (e.target === d) done(); }, { once: true });
    setTimeout(done, 450);
  }
  function wireDialog(d, onClose) {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d, onClose); });
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) closeDialog(d, onClose);
    });
  }

  /* -------------------------------------------------------- fiche article */
  let cur = null; // { p, idx, qty, img }

  function specsHTML(p) {
    const rows = [];
    if (p.matiere) rows.push(['Composition', p.matiere]);
    const dims = p.tailles.map((t) => t.taille).filter((t) => /\d/.test(t));
    if (dims.length) rows.push(['Dimensions', dims.join(' · ')]);
    if (p.laize) rows.push(['Laize', `${esc(p.laize)} cm`]);
    if (p.usages.length) rows.push(['Usage', p.usages.join(', ')]);
    if (p.couleurs.length) rows.push(['Coloris', p.couleurs.map(colorName).join(', ')]);
    rows.push(['Vente', p.unite === 'mètre' ? 'Au mètre' : p.unite === 'lot' ? 'Au lot' : 'À la pièce']);
    rows.push(['Référence', 'WZ-' + p.id.toUpperCase()]);
    return `<dl class="specs">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  }
  function modalHTML(p) {
    const hasImg = p.images.length > 0;
    const touch = matchMedia('(hover: none)').matches;
    const media = hasImg
      ? `<div class="zoom" data-zoom><img src="${esc(p.images[0])}" alt="${esc(p.nom)} — ${esc(p.gamme || p.catNom)}" width="700" height="949" decoding="async" referrerpolicy="no-referrer"><span class="zoom__hint">${ICON.zoom}${touch ? 'Touchez pour zoomer' : 'Survolez pour zoomer'}</span></div>`
      : `<div class="zoom zoom--swatch">${swatchHTML(p)}</div>`;
    const thumbs = p.images.length > 1 ? p.images.map((src, i) =>
      `<button type="button" data-thumb="${i}" aria-label="Photo ${i + 1}" aria-current="${i === 0}"><img src="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></button>`).join('') : '';
    const sizes = p.tailles.length > 1 || p.tailles[0].taille
      ? `<fieldset class="sizes"><legend class="pm__label">${p.tailles.length > 1 ? 'Dimension' : 'Format'}</legend><div class="pills">${p.tailles.map((t, i) =>
        `<label class="pill-opt"><input type="radio" name="pm-size" value="${i}"${i === cur.idx ? ' checked' : ''}><span>${esc(t.taille || 'Standard')}</span></label>`).join('')}</div></fieldset>` : '';
    const out = p.statut === 'rupture';
    return `<div class="pm">
      <button type="button" class="icon-btn pm__close" data-close aria-label="Fermer"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><use href="#i-close"/></svg></button>
      <div class="pm__media">${media}<div class="pm__thumbs">${thumbs}</div></div>
      <div class="pm__info">
        <p class="eyebrow">${esc(p.catNom)}</p>
        <h2 id="pm-title">${esc(p.nom)}</h2>
        ${p.gamme ? `<p class="pm__gamme">${esc(p.gamme)}</p>` : ''}
        <div class="pm__price" id="pm-price">${priceHTML(p, cur.idx)}</div>
        <p class="pm__stock pm__stock--${esc(p.statut)}">${STATUTS[p.statut]}</p>
        ${sizes}
        ${out ? '' : `<div class="qty-row"><div class="stepper"><button type="button" data-step="-1" aria-label="Diminuer">−</button><input type="number" id="pm-qty" min="1" max="999" value="1" inputmode="numeric" aria-label="Quantité"><button type="button" data-step="1" aria-label="Augmenter">+</button></div><span class="qty-row__unit" id="pm-unit">${unitLabel(p.unite, 1)}</span></div>
        <label class="field"><span>Couleur ou précision (facultatif)</span><input id="pm-note" maxlength="140" placeholder="Ex. blanc, bordure brodée verte…"></label>`}
        <div class="pm__actions">
          ${out
            ? `<a class="btn btn--wa btn--block" id="pm-wa" target="_blank" rel="noopener">${'<svg class="ico-wa" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>'} Me prévenir sur WhatsApp</a>`
            : `<button type="button" class="btn btn--dark btn--block" id="pm-add">Ajouter au devis</button>
               <a class="btn btn--wa btn--block" id="pm-wa" target="_blank" rel="noopener"><svg class="ico-wa" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg> Commander sur WhatsApp</a>`}
        </div>
        <div class="pm__details">
          ${p.description ? `<p class="pm__desc">${esc(p.description)}</p>` : ''}
          ${specsHTML(p)}
          <button type="button" class="link-btn pm__share" id="pm-share">Partager cet article</button>
        </div>
      </div>
    </div>`;
  }
  function itemLine(p, idx, qty, note) {
    const t = p.tailles[idx] || p.tailles[0];
    const pr = p._prices[idx] || {};
    const unit = p.unite === 'mètre' ? ' m' : '';
    const label = [p.nom, p.gamme, t.taille].filter((x, i, a) => x && a.indexOf(x) === i).join(' — ');
    let s = `• ${label} × ${qty}${unit}`;
    s += pr.prix != null ? ` = ${money(pr.prix * qty)} ${HT}` : ' (sur devis)';
    if (note) s += `\n   Précision : ${note}`;
    return s;
  }
  function refreshModal() {
    const { p, idx } = cur;
    const qty = cur.qty;
    $('#pm-price', els.modal).innerHTML = priceHTML(p, idx);
    const unit = $('#pm-unit', els.modal);
    if (unit) unit.textContent = unitLabel(p.unite, qty);
    const note = ($('#pm-note', els.modal) || {}).value || '';
    const wa = $('#pm-wa', els.modal);
    if (p.statut === 'rupture') {
      const t = p.tailles[idx];
      wa.href = waLink(`Bonjour ${CFG.nom}, l'article « ${p.nom}${p.gamme ? ' — ' + p.gamme : ''}${t && t.taille ? ' — ' + t.taille : ''} » est indiqué en rupture. Pouvez-vous me prévenir dès qu'il est disponible ? Merci.`);
    } else {
      wa.href = waLink(`Bonjour ${CFG.nom}, je souhaite commander :\n\n${itemLine(p, idx, qty, note)}\n\nMerci de me confirmer la disponibilité.`);
    }
  }
  function openProduct(id, focusSizes) {
    const p = byId(id);
    if (!p) return;
    const firstPriced = 0;
    cur = { p, idx: firstPriced, qty: 1 };
    els.modal.innerHTML = modalHTML(p);
    refreshModal();
    openDialog(els.modal);
    try { history.replaceState(null, '', '#produit=' + encodeURIComponent(p.id)); } catch (e) { /* file:// */ }
    if (focusSizes) { const r = $('input[name="pm-size"]', els.modal); if (r) r.focus(); }
  }
  function onModalClosed() {
    cur = null;
    if (location.hash.startsWith('#produit=')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// */ }
    }
  }

  function bindModal() {
    const m = els.modal;
    wireDialog(m, onModalClosed);
    m.addEventListener('change', (e) => {
      if (!cur) return;
      if (e.target.name === 'pm-size') { cur.idx = +e.target.value; refreshModal(); }
      if (e.target.id === 'pm-qty') { cur.qty = Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1)); e.target.value = cur.qty; refreshModal(); }
    });
    m.addEventListener('input', (e) => { if (cur && e.target.id === 'pm-note') refreshModal(); });
    m.addEventListener('click', (e) => {
      if (!cur) return;
      const step = e.target.closest('[data-step]');
      if (step) {
        const input = $('#pm-qty', m);
        cur.qty = Math.max(1, Math.min(999, cur.qty + +step.dataset.step));
        input.value = cur.qty; refreshModal(); return;
      }
      const th = e.target.closest('[data-thumb]');
      if (th) {
        const i = +th.dataset.thumb;
        const img = $('.zoom img', m);
        img.src = cur.p.images[i];
        $('.zoom', m).classList.remove('is-zoomed');
        $$('[data-thumb]', m).forEach((b) => b.setAttribute('aria-current', String(b === th)));
        return;
      }
      if (e.target.closest('#pm-add')) {
        const note = ($('#pm-note', m) || {}).value || '';
        addToQuote(cur.p.id, cur.idx, cur.qty, note.trim());
        closeDialog(m, onModalClosed);
        return;
      }
      if (e.target.closest('#pm-share')) { shareProduct(cur.p); }
    });

    // Zoom : survol (souris) ou toucher + glisser (mobile) — transform GPU uniquement
    let raf = 0;
    const setOrigin = (zoom, ev) => {
      const r = zoom.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
      const y = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { zoom.style.setProperty('--zx', x + '%'); zoom.style.setProperty('--zy', y + '%'); });
    };
    m.addEventListener('pointerover', (e) => {
      const z = e.target.closest('[data-zoom]');
      if (z && e.pointerType === 'mouse') { setOrigin(z, e); z.classList.add('is-zoomed'); }
    });
    m.addEventListener('pointerout', (e) => {
      const z = e.target.closest('[data-zoom]');
      if (z && e.pointerType === 'mouse' && !z.contains(e.relatedTarget)) z.classList.remove('is-zoomed');
    });
    m.addEventListener('pointermove', (e) => {
      const z = e.target.closest('[data-zoom]');
      if (z && z.classList.contains('is-zoomed')) setOrigin(z, e);
    });
    m.addEventListener('pointerup', (e) => {
      const z = e.target.closest('[data-zoom]');
      if (z && e.pointerType !== 'mouse') { setOrigin(z, e); z.classList.toggle('is-zoomed'); }
    });
  }

  async function shareProduct(p) {
    const url = location.origin + location.pathname + '#produit=' + encodeURIComponent(p.id);
    const title = `${p.nom}${p.gamme ? ' — ' + p.gamme : ''} · ${CFG.nom}`;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      toast('Lien de l\'article copié');
    } catch (e) { /* partage annulé */ }
  }

  /* -------------------------------------------------------------- devis */
  const KEY = 'wz-devis-v1';
  const KEY_CLIENT = 'wz-devis-client-v1';
  let quote = store.get(KEY, []);

  function quoteLines() {
    return quote.map((l) => {
      const p = byId(l.id);
      if (!p) return null;
      let idx = p.tailles.findIndex((t) => t.taille === l.taille);
      if (idx < 0) idx = 0;
      const pr = p._prices[idx];
      return { l, p, idx, t: p.tailles[idx], unit: pr.prix, ancien: pr.ancien, total: pr.prix != null ? pr.prix * l.qty : null };
    }).filter(Boolean);
  }
  function addToQuote(id, idx, qty, note) {
    const p = byId(id);
    if (!p) return;
    const taille = (p.tailles[idx] || p.tailles[0]).taille;
    const k = `${id}|${taille}|${note || ''}`;
    const line = quote.find((l) => l.k === k);
    if (line) line.qty = Math.min(999, line.qty + qty);
    else quote.push({ k, id, taille, qty, note: note || '' });
    store.set(KEY, quote);
    renderQuote();
    const badge = els.count;
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 300);
    toast(`${p.nom} ajouté au devis`, 'Voir', openQuote);
  }
  function renderQuote() {
    const lines = quoteLines();
    quote = lines.map((x) => x.l);
    store.set(KEY, quote);
    const count = lines.reduce((s, x) => s + x.l.qty, 0);
    els.count.textContent = String(count);
    els.count.toggleAttribute('data-empty', count === 0);
    els.lines.innerHTML = lines.map((x, i) => {
      const thumb = x.p.images.length ? `<img src="${esc(x.p.images[0])}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : swatchHTML(x.p, false);
      return `<li class="line">
        <div class="line__thumb">${thumb}</div>
        <div>
          <p class="line__title">${esc(x.p.nom)}</p>
          <p class="line__meta">${esc([x.p.gamme, x.t.taille].filter((v, j, a) => v && a.indexOf(v) === j).join(' · '))}${x.unit != null ? ' · ' + money(x.unit) + ' ' + HT : ''}</p>
          ${x.l.note ? `<p class="line__note">${esc(x.l.note)}</p>` : ''}
          <div class="line__row">
            <div class="stepper stepper--sm"><button type="button" data-qstep="-1" data-i="${i}" aria-label="Diminuer">−</button><input type="number" min="1" max="999" value="${x.l.qty}" data-qinput="${i}" inputmode="numeric" aria-label="Quantité"><button type="button" data-qstep="1" data-i="${i}" aria-label="Augmenter">+</button></div>
            <span class="line__total">${x.total != null ? money(x.total) : 'Sur devis'}</span>
          </div>
          <button type="button" class="link-btn line__remove" data-qremove="${i}">Retirer</button>
        </div>
      </li>`;
    }).join('');
    const empty = lines.length === 0;
    els.qEmpty.hidden = !empty;
    els.qForm.hidden = empty;
    els.qFoot.hidden = empty;
    const total = lines.reduce((s, x) => s + (x.total || 0), 0);
    const onQuote = lines.some((x) => x.total == null);
    els.qTotal.textContent = `${money(total)} ${HT}`;
    els.qNote.textContent = onQuote ? 'Hors articles sur devis. Prix confirmés par Wagarzam Tiss.' : 'Total indicatif, confirmé par Wagarzam Tiss.';
  }
  function clientData() {
    const f = els.qForm;
    return { nom: f.nom.value.trim(), tel: f.tel.value.trim(), societe: f.societe.value.trim(), ville: f.ville.value.trim(), message: f.message.value.trim() };
  }
  function buildMessage() {
    const lines = quoteLines();
    const c = clientData();
    const total = lines.reduce((s, x) => s + (x.total || 0), 0);
    const onQuote = lines.some((x) => x.total == null);
    const L = [`Bonjour ${CFG.nom}, je souhaite ${total ? 'commander ou recevoir un devis' : 'recevoir un devis'} pour :`, ''];
    lines.forEach((x) => L.push(itemLine(x.p, x.idx, x.l.qty, x.l.note)));
    L.push('');
    if (total) L.push(`Total indicatif : ${money(total)} ${HT}${onQuote ? ' (hors articles sur devis)' : ''}`, '');
    if (c.nom) L.push(`Nom : ${c.nom}`);
    if (c.tel) L.push(`Téléphone : ${c.tel}`);
    if (c.societe) L.push(`Établissement : ${c.societe}`);
    if (c.ville) L.push(`Ville : ${c.ville}`);
    if (c.message) L.push('', c.message);
    return L.join('\n');
  }
  function validate() {
    const field = els.qForm.nom.closest('.field');
    const ok = !!els.qForm.nom.value.trim();
    field.classList.toggle('is-invalid', !ok);
    if (!ok) { els.qForm.nom.focus(); }
    return ok;
  }
  function openQuote() { renderQuote(); openDialog(els.drawer); }

  function bindQuote() {
    wireDialog(els.drawer);
    const saved = store.get(KEY_CLIENT, {});
    Object.keys(saved).forEach((k) => { if (els.qForm[k]) els.qForm[k].value = saved[k]; });
    els.qForm.addEventListener('input', (e) => {
      store.set(KEY_CLIENT, clientData());
      if (e.target.name === 'nom' && e.target.value.trim()) e.target.closest('.field').classList.remove('is-invalid');
    });
    els.qForm.addEventListener('submit', (e) => e.preventDefault());

    $$('#open-quote, [data-open-quote]').forEach((b) => b.addEventListener('click', openQuote));
    els.drawer.addEventListener('click', (e) => {
      const step = e.target.closest('[data-qstep]');
      if (step) { const l = quote[+step.dataset.i]; l.qty = Math.max(1, Math.min(999, l.qty + +step.dataset.qstep)); renderQuote(); return; }
      const rm = e.target.closest('[data-qremove]');
      if (rm) { quote.splice(+rm.dataset.qremove, 1); renderQuote(); return; }
      if (e.target.closest('[data-go-collection]')) { closeDialog(els.drawer, () => $('#collection').scrollIntoView({ behavior: 'smooth' })); }
    });
    els.drawer.addEventListener('change', (e) => {
      const inp = e.target.closest('[data-qinput]');
      if (inp) { quote[+inp.dataset.qinput].qty = Math.max(1, Math.min(999, parseInt(inp.value, 10) || 1)); renderQuote(); }
    });
    $('#send-wa').addEventListener('click', () => {
      if (!validate()) return;
      window.open(waLink(buildMessage()), '_blank', 'noopener');
      toast('Votre demande est prête dans WhatsApp');
    });
    $('#send-mail').addEventListener('click', () => {
      if (!validate()) return;
      const c = clientData();
      const subject = `Demande de devis — ${c.societe || c.nom}`;
      location.href = `mailto:${CFG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    });
    $('#copy-quote').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(buildMessage()); toast('Récapitulatif copié'); } catch (e) { toast('Copie impossible sur ce navigateur'); }
    });
    $('#clear-quote').addEventListener('click', () => {
      if (!confirm('Vider votre devis ?')) return;
      quote = []; renderQuote();
    });
  }

  /* -------------------------------------------------------------- toast */
  let toastTimer = 0;
  function toast(msg, action, fn) {
    const t = els.toast;
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
    if (action) $('button', t).addEventListener('click', () => { t.classList.remove('is-on'); fn(); }, { once: true });
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  /* ---------------------------------------------- liaison catalogue/filtres */
  function openFilters() {
    els.scrim.hidden = false;
    requestAnimationFrame(() => { els.filters.classList.add('is-open'); els.scrim.classList.add('is-on'); });
    root.classList.add('is-locked');
  }
  function closeFilters() {
    els.filters.classList.remove('is-open');
    els.scrim.classList.remove('is-on');
    if (!$$('dialog[open]').length) root.classList.remove('is-locked');
    setTimeout(() => { if (!els.filters.classList.contains('is-open')) els.scrim.hidden = true; }, 320);
  }

  function bindCatalog() {
    els.cats.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) setCategory(b.dataset.cat); });

    let qt = 0;
    els.q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = els.q.value.trim(); update(); }, 140); });
    els.sort.addEventListener('change', () => { state.tri = els.sort.value; renderGrid(); });

    els.facets.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.facet) { const s = state[t.dataset.facet]; t.checked ? s.add(t.value) : s.delete(t.value); }
      if (t.dataset.flag) state[t.dataset.flag] = t.checked;
      update();
    });

    doc.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-remove]');
      if (rm) { state[rm.dataset.remove].delete(rm.dataset.value); update(); return; }
      const rf = e.target.closest('[data-remove-flag]');
      if (rf) { state[rf.dataset.removeFlag] = false; update(); return; }
      if (e.target.closest('[data-remove-q]')) { state.q = ''; els.q.value = ''; update(); return; }
      if (e.target.closest('[data-reset]')) { resetFilters(); return; }
      const open = e.target.closest('[data-open]');
      if (open) { openProduct(open.dataset.open); return; }
      const quick = e.target.closest('[data-quick]');
      if (quick) {
        const p = byId(quick.dataset.quick);
        if (p.tailles.length > 1) openProduct(p.id, true); else addToQuote(p.id, 0, 1, '');
        return;
      }
      const catLink = e.target.closest('[data-cat-link]');
      if (catLink) { setCategory(catLink.dataset.catLink); return; }
      const mat = e.target.closest('[data-filter-matiere]');
      if (mat) {
        const v = mat.dataset.filterMatiere;
        FACETS.forEach((f) => state[f.key].clear());
        state.cat = 'all'; state.q = ''; els.q.value = '';
        $$('.cat', els.cats).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
        state.matieres.add(v);
        update();
        $('#collection').scrollIntoView({ behavior: 'smooth' });
      }
    });

    $('#open-filters').addEventListener('click', openFilters);
    els.scrim.addEventListener('click', closeFilters);
    $$('[data-close-filters]').forEach((b) => b.addEventListener('click', closeFilters));
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && els.filters.classList.contains('is-open')) closeFilters(); });
  }

  /* ------------------------------------------------ en-tête, menu, révélations */
  function bindChrome() {
    const header = $('#site-header');
    const sentinel = $('#top-sentinel');
    if ('IntersectionObserver' in window && sentinel) {
      new IntersectionObserver(([e]) => header.classList.toggle('is-scrolled', !e.isIntersecting)).observe(sentinel);
    }

    const burger = $('#burger');
    const menu = $('#mobile-menu');
    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => root.classList.add('menu-open'));
        root.classList.add('is-locked');
      } else {
        root.classList.remove('menu-open');
        if (!$$('dialog[open]').length) root.classList.remove('is-locked');
        setTimeout(() => { if (!root.classList.contains('menu-open')) menu.hidden = true; }, 320);
      }
    };
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });

    const items = $$('[data-reveal]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach((el) => io.observe(el));
    } else items.forEach((el) => el.classList.add('is-in'));
  }

  function bindConfig() {
    $$('[data-wa]').forEach((a) => {
      a.href = waLink(a.dataset.wa || `Bonjour ${CFG.nom}, `);
      a.target = '_blank'; a.rel = 'noopener';
    });
    $$('[data-tel]').forEach((a) => { a.href = telHref(); a.textContent = CFG.telephone; });
    $$('[data-email]').forEach((a) => { a.href = 'mailto:' + CFG.email; a.textContent = CFG.email; });
    $$('[data-address]').forEach((el) => { el.textContent = CFG.adresse; });
    $$('[data-hours]').forEach((el) => { el.textContent = CFG.horaires && CFG.horaires.texte; });
    $$('[data-maps]').forEach((a) => { a.href = CFG.googleMaps; });
    $$('[data-social]').forEach((a) => {
      const url = CFG.reseaux && CFG.reseaux[a.dataset.social];
      if (url) { a.href = url; a.hidden = false; } else a.hidden = true;
    });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  // Ouvert / fermé, à l'heure de Marrakech
  function renderStatus() {
    const h = CFG.horaires;
    const el = $('[data-status]');
    if (!h || !el) return;
    const parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Casablanca', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach((x) => { parts[x.type] = x.value; });
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    const mins = (+parts.hour % 24) * 60 + +parts.minute;
    const toM = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
    const fmt = (s) => { const [a, b] = s.split(':'); return `${+a}h${b === '00' ? '' : b}`; };
    const o = toM(h.ouverture), f = toM(h.fermeture);
    const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    let open = false, text = '';
    if (h.jours.includes(day) && mins >= o && mins < f) { open = true; text = `Ouvert maintenant · ferme à ${fmt(h.fermeture)}`; }
    else if (h.jours.includes(day) && mins < o) text = `Fermé · ouvre aujourd'hui à ${fmt(h.ouverture)}`;
    else {
      for (let i = 1; i <= 7; i++) {
        const nd = (day + i) % 7;
        if (h.jours.includes(nd)) { text = `Fermé · ouvre ${i === 1 ? 'demain' : JOURS[nd]} à ${fmt(h.ouverture)}`; break; }
      }
    }
    el.textContent = text;
    el.classList.toggle('is-open', open);
    el.hidden = !text;
  }

  /* ------------------------------------------------- Google Sheets (option) */
  function parseCSV(text) {
    text = String(text).replace(/^﻿/, '');
    const first = text.split(/\r?\n/, 1)[0] || '';
    const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = []; let field = ''; let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c;
      } else if (c === '"') q = true;
      else if (c === sep) { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows.filter((r) => r.some((v) => v.trim() !== ''));
  }
  const truthy = (v) => /^(oui|yes|true|1|x|vrai)$/i.test(String(v || '').trim());
  const splitList = (v) => String(v || '').split(/\s*[|;]\s*/).map((s) => s.trim()).filter(Boolean);
  function rowsToProducts(rows) {
    const head = rows[0].map((h) => norm(h).trim().replace(/[\s-]+/g, '_'));
    const col = (r, name) => { const i = head.indexOf(name); return i < 0 ? '' : String(r[i] || '').trim(); };
    const map = new Map();
    rows.slice(1).forEach((r) => {
      const id = col(r, 'id');
      if (!id) return;
      let p = map.get(id);
      if (!p) {
        const remise = num(col(r, 'remise'));
        p = {
          id,
          categorie: col(r, 'categorie'),
          nom: col(r, 'nom'),
          gamme: col(r, 'gamme'),
          matiere: col(r, 'matiere'),
          usages: splitList(col(r, 'usages')),
          couleurs: splitList(col(r, 'couleurs')),
          unite: col(r, 'unite') || 'pièce',
          laize: num(col(r, 'laize')),
          statut: col(r, 'statut') || 'en-stock',
          nouveau: truthy(col(r, 'nouveau')),
          masquer: truthy(col(r, 'masquer')),
          promo: remise ? { remise, label: col(r, 'promo_label') || `-${remise} %`, jusqua: col(r, 'promo_jusqua') || null } : null,
          images: splitList(col(r, 'images')),
          texture: col(r, 'texture') || undefined,
          description: col(r, 'description'),
          tailles: [],
        };
        map.set(id, p);
      }
      p.tailles.push({ taille: col(r, 'taille'), prix: num(col(r, 'prix')), prixPromo: num(col(r, 'prix_promo')) });
    });
    return Array.from(map.values());
  }
  async function loadSheet(url) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const list = rowsToProducts(parseCSV(await res.text()));
      if (!list.length) throw new Error('feuille vide');
      return list;
    } finally { clearTimeout(timer); }
  }

  // Export CSV du catalogue actuel (pour démarrer une feuille Google Sheets) :
  // dans la console du navigateur, tapez  WZ_ADMIN.exportCSV()
  function toCSV(list = window.WZ_CATALOGUE || []) {
    const rev = {};
    Object.keys(PHOTOS).forEach((k) => { rev[PHOTOS[k]] = k; });
    const cols = ['id', 'categorie', 'nom', 'gamme', 'matiere', 'usages', 'couleurs', 'unite', 'laize', 'statut', 'nouveau', 'masquer', 'remise', 'promo_label', 'promo_jusqua', 'taille', 'prix', 'prix_promo', 'images', 'texture', 'description'];
    const q = (v) => { const s = v == null ? '' : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const out = [cols.join(',')];
    list.forEach((p) => (p.tailles && p.tailles.length ? p.tailles : [{}]).forEach((t, i) => {
      const first = i === 0;
      const row = {
        id: p.id, categorie: p.categorie, nom: p.nom, gamme: first ? p.gamme : '', matiere: first ? p.matiere : '',
        usages: first ? (p.usages || []).join(' | ') : '', couleurs: first ? (p.couleurs || []).map(colorName).join(' | ') : '',
        unite: first ? (p.unite || 'pièce') : '', laize: first ? (p.laize || '') : '', statut: first ? (p.statut || 'en-stock') : '',
        nouveau: first && p.nouveau ? 'oui' : '', masquer: first && p.masquer ? 'oui' : '',
        remise: first && p.promo ? p.promo.remise : '', promo_label: first && p.promo ? (p.promo.label || '') : '', promo_jusqua: first && p.promo ? (p.promo.jusqua || '') : '',
        taille: t.taille || '', prix: t.prix == null ? '' : t.prix, prix_promo: t.prixPromo == null ? '' : t.prixPromo,
        images: first ? (p.images || []).map((src) => rev[src] || src).join(' | ') : '', texture: first ? (p.texture || '') : '',
        description: first ? (p.description || '') : '',
      };
      out.push(cols.map((c) => q(row[c])).join(','));
    }));
    return out.join('\n');
  }
  window.WZ_ADMIN = {
    toCSV,
    exportCSV() {
      const blob = new Blob(['﻿' + toCSV()], { type: 'text/csv;charset=utf-8' });
      const a = doc.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'catalogue-wagarzam.csv';
      doc.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    _parse: (text) => rowsToProducts(parseCSV(text)),
  };

  /* ----------------------------------------------------------------- init */
  function handleHash() {
    const m = location.hash.match(/^#produit=(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      const go = () => { if (byId(id)) openProduct(id); };
      const introRunning = doc.getElementById('intro') && !root.classList.contains('is-ready');
      if (introRunning) doc.addEventListener('wz:intro-done', () => setTimeout(go, 500), { once: true }); else go();
    }
  }

  async function init() {
    Object.assign(els, {
      cats: $('#cats'), facets: $('#facets'), grid: $('#grid'), results: $('#results'), active: $('#active-filters'),
      filtersN: $('#filters-n'), apply: $('#apply-filters'), q: $('#q'), sort: $('#sort'), filters: $('#filters'), scrim: $('#scrim'),
      modal: $('#product-modal'), drawer: $('#quote-drawer'), lines: $('#quote-lines'), qEmpty: $('#quote-empty'),
      qForm: $('#quote-form'), qFoot: $('#quote-foot'), qTotal: $('#quote-total'), qNote: $('#quote-note'),
      count: $('#quote-count'), toast: $('#toast'),
    });
    root.classList.add('is-ready-js');
    bindConfig();
    renderStatus();
    setInterval(renderStatus, 60000);
    bindChrome();

    let list = window.WZ_CATALOGUE || [];
    if (CFG.googleSheetCsv) {
      els.grid.innerHTML = '<div class="skeleton"></div>'.repeat(6);
      try { list = await loadSheet(CFG.googleSheetCsv); }
      catch (e) { console.warn('[Wagarzam] Google Sheets indisponible — catalogue local utilisé.', e); }
    }
    PRODUCTS = prepare(list);

    update({ cats: true });
    bindCatalog();
    bindModal();
    bindQuote();
    renderQuote();
    handleHash();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
