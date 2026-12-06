// The picture of the model's entry on the landing page https://klauseduard.duckdns.org/: the Estonia map filling the
// frame. Run in the page at 1120 × 700 CSS pixels with a device pixel ratio of 2, then scale 2240 × 1400 down to
// 1120 × 700 and save as droonid.webp (see DEPLOYMENT-server.md).
async () => {
  const st = document.createElement('style');
  st.textContent = `.head,.panel,.bar,#intro,.legend,#clock,#notice,.float,.maplibregl-ctrl-bottom-left,.maplibregl-ctrl-top-right{display:none!important}
    html,body{width:1120px;height:700px;overflow:hidden}.app{display:block!important}
    .stage{position:fixed!important;inset:0;width:1120px!important;height:700px!important}#map{width:100%!important;height:100%!important}
    .credit{font-size:10px!important}`;
  document.head.appendChild(st);
  window.__droonid.map().resize();
  window.__droonid.go('kaart', 'eesti');
  await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 3500));
  const c = document.querySelector('#map canvas');
  return [c.width, c.height];
}
