// The link preview image (the author's choice F2, 6.12.2026): a title column on the left, the live Estonia map on the
// right, and the drone blueprint of «Drooni sees» as a card over it, in the page's own fonts and colours. Run in the page
// at 1200 × 630 CSS pixels with a device pixel ratio of 2, which gives 2400 × 1260 px (see DEPLOYMENT-server.md). The
// map credit stays visible, because the boundary of Estonia comes from OpenStreetMap.
async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const d = window.__droonid;
  document.getElementById('intro-ok')?.click();
  d.go('teema', 'sees');
  await wait(1500);
  const wide = [...document.querySelectorAll('#topic svg')].map((s) => ({ s, b: s.getBoundingClientRect() })).filter((x) => x.b.width > x.b.height * 1.4);
  const blueprint = wide.sort((a, b) => b.b.width - a.b.width)[0].s.cloneNode(true);
  d.go('kaart', 'eesti');
  await wait(600);
  const css = `
    .head,.panel,.bar,#intro,.legend,#clock,#notice,.float,.maplibregl-ctrl-bottom-left,.maplibregl-ctrl-top-right,.maplibregl-popup{display:none!important}
    html,body{width:1200px;height:630px;overflow:hidden;background:var(--paper)!important}
    .app{display:block!important}
    .stage{position:fixed!important;left:400px;top:0;width:800px!important;height:630px!important}
    #map{width:100%!important;height:100%!important}
    .credit{font-size:10px!important}
    #sharecard{position:fixed;z-index:5;left:0;top:0;width:520px;height:630px;padding:74px 0 0 64px;box-sizing:border-box;color:var(--ink);font-family:var(--font-display)}
    #sharecard .e{font:600 17px var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--violet);margin:0 0 18px}
    #sharecard h1{font:800 74px/.98 var(--font-display);letter-spacing:-.03em;margin:0 0 24px}
    #sharecard h1 em{font-style:normal;color:var(--violet)}
    #sharecard .s{font:600 28px/1.22 var(--font-display);margin:0}
    #sharecard .d{position:absolute;left:64px;bottom:64px;font:600 17px var(--font-mono);color:var(--muted);margin:0}
    #sharefade{position:fixed;z-index:4;left:400px;top:0;width:170px;height:630px;background:linear-gradient(90deg,var(--paper),transparent);pointer-events:none}
    #blueprint{position:fixed;z-index:6;right:24px;top:22px;width:380px;padding:8px 10px 4px;background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.18)}
    #blueprint svg{display:block;width:100%;height:auto}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const el = (tag, cls, lines) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    lines.forEach((l, i) => { if (i) e.append(document.createElement('br')); e.append(l); });
    return e;
  };
  const em = document.createElement('em'); em.textContent = 'õhuruumis';
  const card = document.createElement('div'); card.id = 'sharecard';
  card.append(el('p', 'e', ['interaktiivne ülevaade']), el('h1', '', ['Droonid', 'Eesti', em]),
    el('p', 's', ['kaardid, lennud ja', 'selgitused allikatega']), el('p', 'd', ['seisuga 6.12.2026']));
  document.body.append(card);
  const fade = document.createElement('div'); fade.id = 'sharefade'; document.body.append(fade);
  const bp = document.createElement('div'); bp.id = 'blueprint'; bp.append(blueprint); document.body.append(bp);
  d.map().resize();
  d.go('kaart', 'eesti');
  await document.fonts.ready;
  await wait(3200);
  const c = document.querySelector('#map canvas');
  return { canvas: c && [c.width, c.height] };
}
