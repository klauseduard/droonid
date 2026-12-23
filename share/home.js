// The picture of the overview's entry on the landing page https://klauseduard.duckdns.org/: the map of Estonia filling
// the frame and the drone of «Drooni sees» on its way to Ust-Luga, as in the link preview (share/card.js). Run in the page
// at 1120 × 700 CSS pixels with a device pixel ratio of 2, then scale 2240 × 1400 down to 1120 × 700 and save as
// droonid.webp (see DEPLOYMENT-server.md).
async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const d = window.__droonid;
  document.getElementById('intro-ok')?.click();
  d.go('teema', 'sees');
  await wait(1500);
  const wide = [...document.querySelectorAll('#topic svg')].map((s) => ({ s, b: s.getBoundingClientRect() })).filter((x) => x.b.width > x.b.height * 1.4);
  const drone = wide.sort((a, b) => b.b.width - a.b.width)[0].s.cloneNode(true);
  drone.querySelectorAll('.num,.lead,.sat,.sig,.sigf,.jamw,.fake,.lbl').forEach((e) => e.remove());
  d.go('kaart', 'eesti');
  await wait(600);
  const st = document.createElement('style');
  st.textContent = `.head,.panel,.bar,#intro,.legend,#clock,#notice,.float,.maplibregl-ctrl-bottom-left,.maplibregl-ctrl-top-right,.maplibregl-popup{display:none!important}
    html,body{width:1120px;height:700px;overflow:hidden}.app{display:block!important}
    .stage{position:fixed!important;inset:0;width:1120px!important;height:700px!important}#map{width:100%!important;height:100%!important}
    .credit{font-size:10px!important}
    #sharedrone{position:fixed;z-index:6;width:350px;transform:translate(-50%,-50%) rotate(-110deg);filter:drop-shadow(0 12px 12px rgba(0,0,0,.26))}
    #sharedrone svg{display:block;width:100%;height:auto;overflow:visible}`;
  document.head.append(st);
  const box = document.createElement('div'); box.id = 'sharedrone'; box.append(drone); document.body.append(box);
  d.map().resize();
  d.go('kaart', 'eesti');
  await document.fonts.ready;
  await wait(900);
  d.map().jumpTo({ center: [25.95, 58.7], zoom: d.map().getZoom() - 0.1 });
  // the middle of the drone stands on the line from Ust-Luga to Ukraine, level with Tartu
  const at = d.map().project([29.41, 58.2]);
  box.style.left = at.x + 'px'; box.style.top = at.y + 'px';
  await wait(2300);
  const c = document.querySelector('#map canvas');
  return [c.width, c.height, Math.round(at.x), Math.round(at.y)];
}
