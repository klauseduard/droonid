// The picture of the model's entry on the landing page https://klauseduard.duckdns.org/: the Estonia map filling the
// frame, with the drone blueprint of «Drooni sees» as a card over the Gulf of Finland (the author's choice F2,
// 6.12.2026). Run in the page at 1120 × 700 CSS pixels with a device pixel ratio of 2, then scale 2240 × 1400 down to
// 1120 × 700 and save as droonid.webp (see DEPLOYMENT-server.md).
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
  const st = document.createElement('style');
  st.textContent = `.head,.panel,.bar,#intro,.legend,#clock,#notice,.float,.maplibregl-ctrl-bottom-left,.maplibregl-ctrl-top-right,.maplibregl-popup{display:none!important}
    html,body{width:1120px;height:700px;overflow:hidden}.app{display:block!important}
    .stage{position:fixed!important;inset:0;width:1120px!important;height:700px!important}#map{width:100%!important;height:100%!important}
    .credit{font-size:10px!important}
    #blueprint{position:fixed;z-index:6;left:24px;top:22px;width:400px;padding:8px 10px 4px;background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.18)}
    #blueprint svg{display:block;width:100%;height:auto}`;
  document.head.appendChild(st);
  const card = document.createElement('div');
  card.id = 'blueprint';
  card.append(blueprint);
  document.body.append(card);
  d.map().resize();
  d.go('kaart', 'eesti');
  await document.fonts.ready;
  await wait(3200);
  const c = document.querySelector('#map canvas');
  return [c.width, c.height];
}
