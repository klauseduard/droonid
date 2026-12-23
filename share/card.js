// The link preview image (the author's choice C, 23.12.2026): the title on the left, the live map of Estonia, and the
// drone of «Drooni sees» on its way to Ust-Luga, clear of the marks of the incidents. Run in the page at 1200 × 630 CSS
// pixels with a device pixel ratio of 2, which gives 2400 × 1260 px (see DEPLOYMENT-server.md). There is no date on the
// image, because a shared link keeps its picture for months. The map credit stays visible, because the boundary of
// Estonia comes from OpenStreetMap.
async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const d = window.__droonid;
  document.getElementById('intro-ok')?.click();
  d.go('teema', 'sees');
  await wait(1500);
  const wide = [...document.querySelectorAll('#topic svg')].map((s) => ({ s, b: s.getBoundingClientRect() })).filter((x) => x.b.width > x.b.height * 1.4);
  const drone = wide.sort((a, b) => b.b.width - a.b.width)[0].s.cloneNode(true);
  // without the list beside them the numbers, their lines and the satellites mean nothing
  drone.querySelectorAll('.num,.lead,.sat,.sig,.sigf,.jamw,.fake,.lbl').forEach((e) => e.remove());
  d.go('kaart', 'eesti');
  await wait(600);
  const css = `
    .head,.panel,.bar,#intro,.legend,#clock,#notice,.float,.maplibregl-ctrl-bottom-left,.maplibregl-ctrl-top-right,.maplibregl-popup{display:none!important}
    html,body{width:1200px;height:630px;overflow:hidden;background:var(--paper)!important}
    .app{display:block!important}
    .stage{position:fixed!important;left:330px;top:0;width:870px!important;height:630px!important}
    #map{width:100%!important;height:100%!important}
    .credit{font-size:10px!important}
    #sharecard{position:fixed;z-index:5;left:0;top:0;width:520px;height:630px;padding:84px 0 0 60px;box-sizing:border-box;color:var(--ink);font-family:var(--font-display)}
    #sharecard .e{font:600 17px var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--violet);margin:0 0 18px}
    #sharecard h1{font:800 80px/.98 var(--font-display);letter-spacing:-.03em;margin:0 0 26px}
    #sharecard h1 em{font-style:normal;color:var(--violet)}
    #sharecard .s{font:600 29px/1.22 var(--font-display);margin:0}
    #sharefade{position:fixed;z-index:4;left:330px;top:0;width:200px;height:630px;background:linear-gradient(90deg,var(--paper),transparent);pointer-events:none}
    #sharedrone{position:fixed;z-index:6;left:876px;top:297px;width:350px;transform:rotate(-110deg);filter:drop-shadow(0 12px 12px rgba(0,0,0,.26))}
    #sharedrone svg{display:block;width:100%;height:auto;overflow:visible}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const el = (tag, cls, lines) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    lines.forEach((l, i) => { if (i) e.append(document.createElement('br')); e.append(l); });
    return e;
  };
  const em = document.createElement('em'); em.textContent = 'õhuruumis';
  const card = document.createElement('div'); card.id = 'sharecard';
  card.append(el('p', 'e', ['interaktiivne ülevaade']), el('h1', '', ['Droonid', 'Eesti', em]), el('p', 's', ['miks need siia eksivad', 'ja mida siis tehakse']));
  const fade = document.createElement('div'); fade.id = 'sharefade';
  const box = document.createElement('div'); box.id = 'sharedrone'; box.append(drone);
  document.body.append(card, fade, box);
  d.map().resize();
  d.go('kaart', 'eesti');
  await document.fonts.ready;
  await wait(900);
  d.map().jumpTo({ center: [26.35, 58.75], zoom: d.map().getZoom() - 0.1 });
  await wait(2300);
  const c = document.querySelector('#map canvas');
  return { canvas: c && [c.width, c.height] };
}
