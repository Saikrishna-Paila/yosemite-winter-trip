/* ===== Yosemite Winter Run — app logic ===== */
(function () {
  "use strict";

  /* ---------- Crew ---------- */
  var CREW = [
    { name: "Praneeth", av: "P" },
    { name: "Gandhi", av: "G" },
    { name: "Sreshta", av: "Sr" },
    { name: "Saikrishna", av: "Sa" }
  ];
  var crewEl = document.getElementById("crew");
  if (crewEl) {
    crewEl.innerHTML = CREW.map(function (p) {
      return '<span class="person"><span class="av">' + p.av + "</span>" + p.name + "</span>";
    }).join("");
  }

  /* ---------- Stops ---------- */
  // days: which day filters a stop belongs to. img: file in /images.
  var STOPS = [
    { id: "oakhurst", wp: true, name: "Hampton Inn, Oakhurst", time: "hotel", days: ["drive"], lat: 37.3344, lng: -119.6460, img: "valley-winter.jpg",
      blurb: "Your Oakhurst hotel. Drive down here after sunset each day.", walk: "Fuel up here — no gas in the Valley." },
    { id: "south-entrance", wp: true, name: "South Entrance (Hwy 41)", time: "Sunday route", days: ["drive"], lat: 37.5109, lng: -119.6333, img: "valley-winter.jpg",
      blurb: "Used Sunday, driving up from the Oakhurst hotel. (Saturday you enter via Big Oak Flat.)", walk: "Chinquapin climb." },
    { id: "tunnel-view", name: "Tunnel View", time: "~6:45–7:00 AM Sat ★", days: ["sat", "sun"], lat: 37.7155, lng: -119.6773, img: "tunnel-view.jpg",
      blurb: "The iconic first-light shot — El Capitan, Half Dome and Bridalveil Fall all in one frame. Be parked before the glow.", walk: "No hiking. Small lot — arrive early." },
    { id: "bridalveil", name: "Bridalveil Fall", time: "~7:45–8:30 AM Sat", days: ["sat"], lat: 37.7166, lng: -119.6509, img: "bridalveil.jpg",
      blurb: "Nearly always flowing. Quick walk to the base, right after you drop into the Valley.", walk: "0.5 mi round trip. 'Icy and very slick' — wear traction." },
    { id: "el-capitan", name: "El Capitan Meadow", time: "~8:30–9:15 AM Sat", days: ["sat"], lat: 37.7225, lng: -119.6200, img: "el-capitan.jpg",
      blurb: "Roadside pullouts with morning light on El Cap's 3,000-foot face.", walk: "Roadside on Northside Dr. No walk needed." },
    { id: "valley-view", name: "Valley View", time: "~12:00 PM Sat", days: ["sat"], lat: 37.7166, lng: -119.6667, img: "tunnel-view.jpg",
      blurb: "Roadside classic on Northside Dr — El Capitan, Bridalveil Fall and the Merced River in one frame, with reflections when the water is still.", walk: "Drive-up pullout. No walk." },
    { id: "yosemite-village", name: "Yosemite Village", time: "~2:40 PM Sat", days: ["sat"], lat: 37.7484, lng: -119.5873, img: "valley-winter.jpg",
      blurb: "Visitor Center, Yosemite Museum and the Ansel Adams Gallery — indoor history and photography, a good warm-up if it's cold or snowing.", walk: "Indoor. Short walk between buildings." },
    { id: "ahwahnee", name: "The Ahwahnee Hotel", time: "~3:10 PM Sat", days: ["sat"], lat: 37.7460, lng: -119.5730, img: "valley-winter.jpg",
      blurb: "The grand 1927 lodge — soaring Great Lounge, huge fireplaces and Half Dome views. A warm refuge for coffee or lunch; wander the lobby even if you don't dine.", walk: "Indoor. Park and walk in." },
    { id: "chapel", name: "Chapel & Swinging Bridge", time: "~9:15–10:00 AM Sat", days: ["sat"], lat: 37.7389, lng: -119.5936, img: "chapel.jpg",
      blurb: "The little 1879 chapel under the granite walls, plus the quiet Merced River views at Swinging Bridge.", walk: "Drive-up / very short walk on Southside Dr." },
    { id: "cooks-meadow", name: "Cook's Meadow Loop", time: "~10:00–11:00 AM Sat", days: ["sat"], lat: 37.7462, lng: -119.5905, img: "yosemite-falls.jpg",
      blurb: "Flat boardwalk loop with wide views of Yosemite Falls and Half Dome.", walk: "1 mi flat loop." },
    { id: "lower-yosemite", name: "Lower Yosemite Fall", time: "~11:00–12:00 Sat", days: ["sat"], lat: 37.7566, lng: -119.5967, img: "lower-yosemite-fall.jpg",
      blurb: "Easy loop to the base of the falls — often framed in ice in winter.", walk: "1 mi loop. Flow is modest in late Dec." },
    { id: "lodge", name: "Lunch — Valley Lodge", time: "~12:00–1:00 PM Sat", days: ["sat"], lat: 37.7441, lng: -119.5987, img: "valley-winter.jpg",
      blurb: "Base Camp Eatery and the Mountain Room — reliable, open year-round. Warm up and refuel.", walk: "Indoor. Starbucks bar inside." },
    { id: "mirror-lake", name: "Mirror Lake", time: "~1:00–3:00 PM Sat", days: ["sat"], lat: 37.7497, lng: -119.5560, img: "mirror-lake.jpg",
      blurb: "Paved walk to the lake below Half Dome. Reflection is hit-or-miss in late Dec, but the walk is lovely.", walk: "~2 mi round trip, paved. Pick this OR Vernal." },
    { id: "vernal", name: "Vernal Fall Footbridge", time: "~1:00–3:00 PM Sat (alt)", days: ["sat"], lat: 37.7276, lng: -119.5490, img: "vernal-fall.jpg",
      blurb: "The only real hike — a moderate climb to the footbridge view. Steps above it close in winter.", walk: "1.6 mi RT, 400 ft. Microspikes advised. Park at Curry Village." },
    { id: "sentinel", name: "Sentinel Bridge (sunset)", time: "~3:30–4:55 PM Sat ★", days: ["sat"], lat: 37.7449, lng: -119.5869, img: "half-dome.jpg",
      blurb: "The classic Half Dome reflection in the Merced — best in winter when the water is low and still, lit by sunset.", walk: "Drive-up. Small lot on Sentinel Dr." },
    { id: "ice-rink", name: "Curry Village Ice Rink", time: "Sat evening (optional)", days: ["sat"], lat: 37.7380, lng: -119.5728, img: "valley-winter.jpg",
      blurb: "Outdoor skating with a Half Dome view and a fire pit. A fun way to close the day before driving back to Oakhurst.", walk: "Sessions incl. 7:00–9:30 PM. Call (209) 372-8210." },
    { id: "mariposa", name: "Mariposa Grove (Giant Sequoias)", time: "Sun option", days: ["sun"], lat: 37.5145, lng: -119.6005, img: "valley-winter.jpg",
      blurb: "The giant sequoias — Fallen Monarch, Bachelor & Three Graces, and the Grizzly Giant (the biggest tree here). At the South Entrance on Hwy 41. In winter the grove road + shuttle are closed, so you snowshoe/hike in.", walk: "~4 mi round trip, ~500 ft. Snowshoe/hike — grove road closed in winter." }
  ];

  // Winter photos (Wikimedia Commons, CC / public domain) bundled locally in /images.
  var gmaps = function (s) { return "https://www.google.com/maps/dir/?api=1&destination=" + s.lat + "," + s.lng; };
  var amaps = function (s) { return "https://maps.apple.com/?daddr=" + s.lat + "," + s.lng + "&dirflg=d"; };
  var imgPath = function (s) { return "images/" + s.img; };

  /* ---------- Map ---------- */
  var map, markers = {};
  if (window.L && document.getElementById("map")) {
    map = L.map("map", { scrollWheelZoom: false }).setView([37.735, -119.62], 11);
    // Single-host tile URL (no {s}) so cached tiles match for offline use.
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 17,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    var BLUE = "#2f6fe0", RED = "#e23b3b";  // Saturday = blue, Sunday = red
    function byId(id) { return STOPS.filter(function (x) { return x.id === id; })[0]; }
    function ll(id) { var s = byId(id); return [s.lat, s.lng]; }
    var bounds = [];

    // Waypoint LOGOS (home, pitstop, entrance, hotel) — icons, not numbered
    var W = { home: [37.5205, -121.9340], oakdale: [37.7666, -120.8470], bigoakflat: [37.8017, -119.8730], hotel: [37.3344, -119.6460] };
    [
      { ll: W.home, em: "🏠", name: "Home — Fremont (leave 6 AM)" },
      { ll: W.oakdale, em: "⛽", name: "Pitstop — Oakdale (fuel + breakfast)" },
      { ll: W.bigoakflat, em: "🚪", name: "Big Oak Flat entrance ($35)" },
      { ll: W.hotel, em: "🏨", name: "Hampton Inn, Oakhurst (sleep)" }
    ].forEach(function (w) {
      L.marker(w.ll, { icon: L.divIcon({ className: "", html: '<div class="emj">' + w.em + "</div>", iconSize: [28, 28], iconAnchor: [14, 14] }) })
        .addTo(map).bindTooltip(w.name, { direction: "top", className: "maplbl" });
      bounds.push(w.ll);
    });

    // Numbered Yosemite stops — BLUE = Saturday, RED = Sunday
    var VALLEY = [
      { id: "tunnel-view", n: 1, day: "sat", star: true },
      { id: "bridalveil", n: 2, day: "sat", walk: true },
      { id: "valley-view", n: 3, day: "sat" },
      { id: "el-capitan", n: 4, day: "sat" },
      { id: "lodge", n: 5, day: "sat" },
      { id: "cooks-meadow", n: 6, day: "sat", walk: true },
      { id: "lower-yosemite", n: 7, day: "sat", walk: true },
      { id: "yosemite-village", n: 8, day: "sat" },
      { id: "ahwahnee", n: 9, day: "sat" },
      { id: "chapel", n: 10, day: "sat" },
      { id: "sentinel", n: 11, day: "sat", star: true },
      { id: "ice-rink", n: 12, day: "sat" },
      { id: "vernal", n: 13, day: "sun", walk: true }
    ];
    function numIcon(n, color, star) {
      return L.divIcon({ className: "", html: '<div class="np" style="background:' + color + ';border-color:#fff;' + (star ? "box-shadow:0 0 0 3px " + color + "66,0 1px 4px rgba(0,0,0,.5);width:32px;height:32px;" : "") + '">' + n + "</div>", iconSize: star ? [32, 32] : [28, 28], iconAnchor: star ? [16, 16] : [14, 14] });
    }
    VALLEY.forEach(function (v) {
      var s = byId(v.id); if (!s) return;
      s.num = v.n;
      var color = v.day === "sun" ? RED : BLUE;
      var m = L.marker([s.lat, s.lng], { icon: numIcon(v.n, color, v.star) }).addTo(map);
      m.bindTooltip(v.n + ". " + s.name + (v.walk ? " 🥾" : ""), { direction: "top", offset: [0, -14], className: "maplbl" });
      m.bindPopup('<div class="pop"><img src="' + imgPath(s) + '" alt="' + s.name + '" loading="lazy"><div class="pb"><span class="pt">' + s.time + '</span><h4>' + v.n + ". " + s.name + '</h4><p>' + s.blurb + '</p><div class="plinks"><a href="' + gmaps(s) + '" target="_blank" rel="noopener">Google Maps</a><a href="' + amaps(s) + '" target="_blank" rel="noopener">Apple Maps</a></div></div></div>');
      m._day = v.day;
      markers[s.id] = m;
      bounds.push([s.lat, s.lng]);
      if (v.walk) { L.polyline([[s.lat, s.lng], [s.lat + 0.004, s.lng + 0.004]], { color: color, weight: 2, opacity: .85, dashArray: "2 5" }).addTo(map); }
    });

    // Optional Sunday choices (instead of the Vernal Fall trek) — not numbered
    [["mirror-lake", "🥾", "Easier · flat"], ["mariposa", "🌲", "Giant sequoias · ~4 mi snowshoe"]].forEach(function (o) {
      var s = byId(o[0]);
      var m = L.marker([s.lat, s.lng], { icon: L.divIcon({ className: "", html: '<div class="emj opt">' + o[1] + "</div>", iconSize: [26, 26], iconAnchor: [13, 13] }) }).addTo(map);
      m.bindTooltip("Optional Sunday · " + s.name, { direction: "top", className: "maplbl" });
      m.bindPopup('<div class="pop"><img src="' + imgPath(s) + '" alt="' + s.name + '" loading="lazy"><div class="pb"><span class="pt">Optional Sunday choice · ' + o[2] + '</span><h4>' + o[1] + " " + s.name + '</h4><p>' + s.blurb + '</p></div></div>');
      markers[o[0]] = m; bounds.push([s.lat, s.lng]);
    });

    // Legend — numbered, blue = Sat / red = Sun, 🥾 = walk
    var legEl = document.getElementById("maplegend");
    if (legEl) {
      legEl.innerHTML = VALLEY.map(function (v) {
        var s = byId(v.id), color = v.day === "sun" ? RED : BLUE;
        return '<li><span class="lnum" style="background:' + color + '">' + v.n + "</span>" +
          '<a href="#" data-jump="' + v.id + '">' + s.name + (v.walk ? " 🥾" : "") + (v.day === "sun" ? " · Sun" : "") + "</a></li>";
      }).join("") +
        '<li><span class="lnum opt">🥾</span><a href="#" data-jump="mirror-lake">Mirror Lake · easier Sun option</a></li>' +
        '<li><span class="lnum opt">🌲</span><a href="#" data-jump="mariposa">Mariposa Grove · sequoias Sun option</a></li>';
    }

    // Saturday route (BLUE) — home → pitstop → entrance → valley stops → hotel
    var satLine = L.polyline([W.home, W.oakdale, W.bigoakflat, ll("tunnel-view"), ll("bridalveil"), ll("valley-view"), ll("el-capitan"), ll("lodge"), ll("cooks-meadow"), ll("lower-yosemite"), ll("yosemite-village"), ll("ahwahnee"), ll("chapel"), ll("sentinel"), ll("ice-rink"), W.hotel], { color: BLUE, weight: 4, opacity: .9 }).addTo(map);

    // Distance + time label on each blue segment (4th field = valley leg, shown only when zoomed in)
    var SAT_LEGS = [
      [W.home, W.oakdale, "~88 mi · 1h30"],
      [W.oakdale, W.bigoakflat, "~45 mi · 1h15"],
      [W.bigoakflat, ll("tunnel-view"), "~24 mi · 50 min"],
      [ll("tunnel-view"), ll("bridalveil"), "~2 mi · 6 min", 1],
      [ll("bridalveil"), ll("valley-view"), "~1 mi · 4 min", 1],
      [ll("valley-view"), ll("el-capitan"), "~2.5 mi · 7 min", 1],
      [ll("el-capitan"), ll("lodge"), "~3 mi · 8 min", 1],
      [ll("lodge"), ll("cooks-meadow"), "~0.7 mi · 3 min", 1],
      [ll("cooks-meadow"), ll("lower-yosemite"), "~0.6 mi · 3 min", 1],
      [ll("lower-yosemite"), ll("yosemite-village"), "~0.8 mi · 3 min", 1],
      [ll("yosemite-village"), ll("ahwahnee"), "~0.9 mi · 4 min", 1],
      [ll("ahwahnee"), ll("chapel"), "~1.3 mi · 5 min", 1],
      [ll("chapel"), ll("sentinel"), "~0.8 mi · 3 min", 1],
      [ll("sentinel"), ll("ice-rink"), "~1.5 mi · 6 min", 1],
      [ll("ice-rink"), W.hotel, "~45 mi · 1h20"]
    ];
    var satLblMajor = L.layerGroup(), satLblValley = L.layerGroup();
    SAT_LEGS.forEach(function (lg) {
      var mid = [(lg[0][0] + lg[1][0]) / 2, (lg[0][1] + lg[1][1]) / 2];
      var mk = L.marker(mid, { icon: L.divIcon({ className: "", html: '<div class="seglbl">' + lg[2] + "</div>", iconSize: [1, 1] }), interactive: false, keyboard: false });
      (lg[3] ? satLblValley : satLblMajor).addLayer(mk);
    });
    satLblMajor.addTo(map);
    function updSegZoom() { if (map.getZoom() >= 12) { if (!map.hasLayer(satLblValley)) satLblValley.addTo(map); } else if (map.hasLayer(satLblValley)) { map.removeLayer(satLblValley); } }
    map.on("zoomend", updSegZoom); setTimeout(updSegZoom, 120);

    // Sunday route (RED) — hotel → Valley → Vernal Fall footbridge → home
    var sunLine = L.polyline([W.hotel, ll("tunnel-view"), ll("vernal"), W.home], { color: RED, weight: 4, opacity: .9 }).addTo(map);

    if (L.polylineDecorator && L.Symbol && L.Symbol.arrowHead) {
      L.polylineDecorator(satLine, { patterns: [{ offset: 18, repeat: 60, symbol: L.Symbol.arrowHead({ pixelSize: 11, polygon: true, pathOptions: { stroke: false, fillColor: BLUE, fillOpacity: 1 } }) }] }).addTo(map);
      L.polylineDecorator(sunLine, { patterns: [{ offset: 18, repeat: 60, symbol: L.Symbol.arrowHead({ pixelSize: 11, polygon: true, pathOptions: { stroke: false, fillColor: RED, fillOpacity: 1 } }) }] }).addTo(map);
    }

    map.fitBounds(L.latLngBounds(bounds).pad(0.12));

    // Filters (All / Sat / Sun)
    var filterEl = document.getElementById("mapFilters");
    if (filterEl) {
      filterEl.addEventListener("click", function (e) {
        var btn = e.target.closest("button"); if (!btn) return;
        var day = btn.getAttribute("data-day");
        filterEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        VALLEY.forEach(function (v) {
          var m = markers[v.id]; if (!m) return;
          var show = (day === "all" || day === "drive" || v.day === day);
          if (show) { m.addTo(map); } else { map.removeLayer(m); }
        });
        var showSat = (day === "all" || day === "drive" || day === "sat"), showSun = (day === "all" || day === "sun");
        satLine.setStyle({ opacity: showSat ? .9 : 0 });
        sunLine.setStyle({ opacity: showSun ? .9 : 0 });
        if (showSat) { satLblMajor.addTo(map); updSegZoom(); } else { map.removeLayer(satLblMajor); map.removeLayer(satLblValley); }
      });
    }
  }

  function flyTo(id) {
    if (!map || !markers[id]) return;
    document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "center" });
    map.setView(markers[id].getLatLng(), 14, { animate: true });
    markers[id].openPopup();
  }

  /* ---------- Timeline ---------- */
  var DAYS = {
    sat: {
      title: "Saturday Dec 26", tag: "Drive in · Tunnel View first · sunset",
      note: "Leave Fremont at 6 AM via Hwy 120, enter at Big Oak Flat, drive straight up to Tunnel View, then work down the Valley floor and finish at Sentinel Bridge for sunset.",
      items: [
        { t: "6:00 AM", d: "<b>Depart Fremont</b>", s: "I-580 → I-205 → Hwy 120 E (Manteca → Oakdale → Groveland) to Big Oak Flat — the fastest way in. Carry chains (Priest Grade can be chain-controlled).", dist: "~165 mi · ~3h10 drive" },
        { t: "~7:45–8:30 AM", d: "<b>Pitstop — coffee + breakfast + fuel</b>", s: "Oakdale on Hwy 120 — last easy food/gas town (Groveland too, closer to the park). Fill the tank: there's no gas in the Valley.", dist: "fuel stop" },
        { t: "~9:50 AM", d: "<b>Big Oak Flat entrance ($35)</b>", s: "Enter from the NW, descend into the Valley, then head up Wawona Rd to Tunnel View. Carry chains — they can be required any time.", dist: "arrive the park" },
        { t: "~11:00–11:30 AM", d: "<b>① Tunnel View ☀️</b>", s: "Park and walk 2 min to the stone wall — the iconic wide frame of El Capitan, Half Dome & Bridalveil. Midday winter light is still gorgeous and crowds are light.", jump: "tunnel-view", walk: "no walk · viewpoint" },
        { t: "~11:30 AM–12:00", d: "<b>② Bridalveil Fall</b>", s: "Right below Tunnel View. Paved path to the base viewpoint; slick/icy in winter — wear microspikes.", jump: "bridalveil", walk: "0.5 mi round trip · ~20 min · 80 ft", dist: "~2 mi drive" },
        { t: "~12:00–12:15 PM", d: "<b>③ Valley View</b>", s: "Quick roadside pull-over on Northside Dr — El Capitan, Bridalveil Fall and the Merced River in one frame, with reflections when the water is still.", jump: "valley-view", walk: "roadside · no walk", dist: "~1 mi drive" },
        { t: "~12:15–12:45 PM", d: "<b>④ El Capitan Meadow</b>", s: "Roadside pullout — look straight up El Cap's 3,000 ft granite face (climbers sometimes visible). No walk needed.", jump: "el-capitan", walk: "roadside · no walk", dist: "~2.5 mi drive" },
        { t: "~12:45–1:30 PM", d: "<b>⑤ Lunch — Valley Lodge</b>", s: "Base Camp Eatery food court + Starbucks, or the Mountain Room. Warm up and refuel — open year-round.", jump: "lodge", dist: "~3 mi drive" },
        { t: "~1:30–2:00 PM", d: "<b>⑥ Cook's Meadow Loop</b>", s: "Flat boardwalk loop with wide views of Yosemite Falls, Half Dome and Sentinel Rock.", jump: "cooks-meadow", walk: "1 mi loop · ~30 min · flat" },
        { t: "~2:00–2:40 PM", d: "<b>⑦ Lower Yosemite Fall</b>", s: "Easy paved loop to the base of the falls — often framed in ice in winter. Flow is modest in late Dec.", jump: "lower-yosemite", walk: "1 mi loop · ~30 min · flat", dist: "~1 mi drive" },
        { t: "~2:40–3:10 PM", d: "<b>⑧ Yosemite Village (if time)</b>", s: "Visitor Center, Yosemite Museum & the Ansel Adams Gallery — indoor history & photography, and a good warm-up if it's cold or snowing.", jump: "yosemite-village", walk: "indoor · short walk", dist: "~1 mi drive" },
        { t: "~3:10–3:40 PM", d: "<b>⑨ The Ahwahnee Hotel</b>", s: "Warm up in the grand 1927 lodge — the Great Lounge, big fireplaces and Half Dome views. Coffee/snack or just wander the lobby, even if you don't dine.", jump: "ahwahnee", walk: "indoor · park & walk in", dist: "~1 mi drive" },
        { t: "~3:40–4:00 PM", d: "<b>⑩ Chapel + Swinging Bridge</b>", s: "The little 1879 chapel under the cliffs, plus quiet Merced River views at Swinging Bridge.", jump: "chapel", walk: "short · ~5 min each", dist: "~1 mi drive" },
        { t: "~4:00–4:55 PM", d: "<b>⑪ Sentinel Bridge — sunset 📸</b>", s: "Drive-up; 2-min walk onto the bridge. Half Dome reflected in the Merced — best at sunset with low, still winter water.", jump: "sentinel", walk: "drive-up · 2 min", dist: "~1 mi drive" },
        { t: "~5:00–6:20 PM", d: "<b>Drive to Hampton Inn, Oakhurst</b>", s: "Up Wawona Rd past Tunnel View, over Chinquapin, down Hwy 41 to Oakhurst (dark — drive slow). Check in + dinner. Optional first: ⑫ Curry Village ice rink, but it means a later dark drive.", jump: "ice-rink", dist: "~1h20 to hotel" }
      ]
    },
    sun: {
      title: "Sunday Dec 27", tag: "Hotel breakfast → Vernal Fall trek → home",
      note: "Free breakfast at the hotel, then pick your Sunday adventure — the Vernal Fall footbridge is the plan, but you can swap for easy Mirror Lake or the Mariposa Grove giant sequoias — then an easy drive home.",
      items: [
        { t: "~7:30–8:15 AM", d: "<b>Breakfast at hotel + check out</b>", s: "Free hot breakfast at the Hampton Inn. Load the car, check out, and top off the gas tank in Oakhurst.", dist: "Oakhurst" },
        { t: "~8:15–9:45 AM", d: "<b>Drive back into the Valley</b>", s: "Up Hwy 41 over Chinquapin — ~1h to Tunnel View, ~1h20 to the Valley floor. Carry chains.", jump: "tunnel-view", dist: "~1h–1h20" },
        { t: "~10:00 AM–12:00 PM", d: "<b>⑬ Vernal Fall Footbridge 🥾</b>", s: "The one real hike of the trip — a moderate climb from Happy Isles to the footbridge view of Vernal Fall. The Mist Trail steps above close in winter, so the footbridge is the turnaround. Park at Curry Village.", jump: "vernal", walk: "1.6 mi round trip · ~1.5–2 hr · 400 ft · microspikes" },
        { t: "~12:00–12:45 PM", d: "<b>Lunch + leave the park</b>", s: "Fuel + a quick lunch in Oakhurst on the way out (no gas in the Valley).", dist: "~170 mi home" },
        { t: "~5:00–5:30 PM", d: "<b>Home in Fremont</b>", s: "Home with buffer for Monday's meeting.", dist: "~4–4.5 hr drive" },
        { t: "Or — easier", d: "<b>Swap A: Mirror Lake 🥾</b>", s: "Prefer something flatter than Vernal? Mirror Lake is a gentle 2 mi walk to the lake below Half Dome.", jump: "mirror-lake", walk: "2 mi RT · flat, easy" },
        { t: "Or — big trees", d: "<b>Swap B: Mariposa Grove sequoias 🌲</b>", s: "Want giant sequoias instead? Mariposa Grove is at the South Entrance on Hwy 41 (~30 min from the hotel, on the way out). Winter: grove road + shuttle closed, so it's a ~4 mi snowshoe. Pick just one Sunday activity — there's no time for more than one.", jump: "mariposa", walk: "~4 mi RT · ~2.5–3 hr · 500 ft · snowshoe" }
      ]
    }
  };
  var STOP_BY_ID = {};
  STOPS.forEach(function (s) { STOP_BY_ID[s.id] = s; });

  var tlEl = document.getElementById("timeline");
  function renderDay(day) {
    var D = DAYS[day]; if (!D || !tlEl) return;
    var html = '<div class="day-head"><h3>' + D.title + '</h3><span class="tag">' + D.tag + "</span></div>" +
      '<p class="day-note">' + D.note + "</p><ol class=\"tl\">" +
      D.items.map(function (it) {
        var star = /★|☀|📸/.test(it.d) ? " star" : "";
        var st = it.jump ? STOP_BY_ID[it.jump] : null;
        var walk = it.walk ? '<span class="dist walk">🥾 ' + it.walk + "</span>" : "";
        var dist = it.dist ? '<span class="dist">📏 ' + it.dist + "</span>" : "";
        var jump = it.jump ? '<a class="jump" href="#" data-jump="' + it.jump + '">📍 Show on map</a>' : "";
        var thumb = st ? '<img class="thumb" src="' + imgPath(st) + '" alt="' + st.name + '" loading="lazy" data-img="' + imgPath(st) + '" data-cap="' + st.name + '">' : "";
        return '<li class="' + star + '"><span class="t">' + it.t + "</span>" +
          '<div class="row"><div class="d">' + it.d + (it.s ? "<small>" + it.s + "</small>" : "") + walk + dist + jump + "</div>" + thumb + "</div></li>";
      }).join("") + "</ol>";
    tlEl.innerHTML = html;
  }
  var tabsEl = document.querySelector(".tabs");
  function setDay(day) {
    if (tabsEl) tabsEl.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-day") === day ? "true" : "false");
    });
    renderDay(day);
  }
  if (tabsEl) {
    tabsEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button"); if (!btn) return;
      setDay(btn.getAttribute("data-day"));
    });
    setDay("sat");
  }

  // Jump links (timeline -> map) — delegated on document
  document.addEventListener("click", function (e) {
    var j = e.target.closest("[data-jump]");
    if (j) { e.preventDefault(); flyTo(j.getAttribute("data-jump")); }
  });

  /* ---------- Gallery + lightbox ---------- */
  var galEl = document.getElementById("gallery");
  var galleryStops = STOPS.filter(function (s) { return ["tunnel-view", "sentinel", "bridalveil", "lower-yosemite", "mirror-lake", "vernal", "el-capitan", "chapel", "cooks-meadow"].indexOf(s.id) > -1; });
  if (galEl) {
    galEl.innerHTML = galleryStops.map(function (s) {
      return '<figure class="card" data-img="' + imgPath(s) + '" data-cap="' + s.name + '">' +
        '<img src="' + imgPath(s) + '" alt="' + s.name + '" loading="lazy">' +
        '<figcaption class="cap"><b>' + s.name + "</b><small>" + s.time.replace(/ ★| ☀️| 📸/g, "") + "</small></figcaption></figure>";
    }).join("");
  }
  var lb = document.getElementById("lightbox"), lbImg = document.getElementById("lbImg"), lbCap = document.getElementById("lbCap");
  if (lb) {
    document.addEventListener("click", function (e) {
      var el = e.target.closest(".card, .thumb"); if (!el) return;
      lbImg.src = el.getAttribute("data-img");
      lbImg.alt = el.getAttribute("data-cap") || "";
      lbCap.textContent = el.getAttribute("data-cap") || "";
      lb.hidden = false;
    });
    function closeLb() { lb.hidden = true; lbImg.src = ""; }
    document.getElementById("lbClose").addEventListener("click", closeLb);
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  }

  /* ---------- Live conditions ---------- */
  var LIVE = [
    { ic: "📞", t: "Yosemite roads + chains", s: "Recorded line — press 1, then 1", href: "tel:+12093720200", go: "(209) 372-0200", call: true },
    { ic: "🛣️", t: "NPS live park conditions", s: "Closures, alerts, webcams", href: "https://www.nps.gov/yose/planyourvisit/conditions.htm" },
    { ic: "🗺️", t: "Caltrans QuickMap", s: "Live Hwy 41 / 140 / 120 status + chain controls", href: "https://quickmap.dot.ca.gov" },
    { ic: "⚠️", t: "NPS Yosemite alerts", s: "Current warnings in the park", href: "https://www.nps.gov/yose/learn/news/newsreleases.htm" },
    { ic: "📷", t: "Yosemite webcams", s: "See the Valley + weather right now", href: "https://www.nps.gov/yose/learn/photosmultimedia/webcams.htm" },
    { ic: "⛷️", t: "Badger Pass snow phone", s: "If skiing — opening not yet confirmed", href: "tel:+12093721000", go: "(209) 372-1000", call: true }
  ];
  var liveEl = document.getElementById("liveGrid");
  if (liveEl) {
    liveEl.innerHTML = LIVE.map(function (x) {
      return '<a class="live' + (x.call ? " call" : "") + '" href="' + x.href + '"' + (x.call ? "" : ' target="_blank" rel="noopener"') + ">" +
        '<span class="ic">' + x.ic + "</span><span class=\"lt\"><b>" + x.t + "</b><small>" + x.s + "</small></span>" +
        '<span class="go">' + (x.go || "→") + "</span></a>";
    }).join("");
  }
  var upd = document.getElementById("updated");
  if (upd) upd.textContent = "This page is a planning guide — it does not pull live data. Always confirm through the official links above the morning you drive.";

  /* ---------- Clean up the old offline service worker (feature removed) ---------- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
    }).catch(function () {});
    if (window.caches && caches.keys) {
      caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {});
    }
  }

  /* ---------- Journey overview map (Fremont → Oakhurst → Yosemite) ---------- */
  if (window.L && document.getElementById("journeymap")) {
    var jm = L.map("journeymap", { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 14, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(jm);
    var teal2 = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#0f6e8c";
    var J = { fremont: [37.5205, -121.9340], oakdale: [37.7666, -120.8470], groveland: [37.8375, -120.2335], bigoakflat: [37.8017, -119.8730], archrock: [37.6830, -119.7320], south: [37.5109, -119.6333], oakhurst: [37.3277, -119.6457], tunnel: [37.7155, -119.6773] };
    function jmark(ll, emoji, label, dir) {
      L.marker(ll, { icon: L.divIcon({ className: "", html: '<div class="emj">' + emoji + "</div>", iconSize: [26, 26], iconAnchor: [13, 13] }) })
        .addTo(jm).bindTooltip(label, { permanent: true, direction: dir || "right", className: "maplbl" });
    }
    jmark(J.fremont, "🏠", "Fremont — start (6 AM)", "left");
    jmark(J.oakdale, "⛽", "Oakdale — fuel + breakfast (Hwy 120)", "top");
    jmark(J.groveland, "🍴", "Groveland — last food/gas before park", "top");
    jmark(J.bigoakflat, "🚪", "★ Big Oak Flat · Hwy 120 — ~3 hr (OUR way, fastest)", "right");
    jmark(J.archrock, "🚪", "Arch Rock · Hwy 140 — ~4 hr (snow backup)", "right");
    jmark(J.south, "🚪", "South · Hwy 41 (hotel side / night)", "right");
    jmark(J.tunnel, "📷", "Tunnel View → then the Valley", "top");
    jmark(J.oakhurst, "🏨", "Oakhurst — our hotel (sleep)", "bottom");
    // Day-1 route: Fremont → Hwy 140 → Arch Rock → up to Tunnel View → down to Oakhurst
    var jline = L.polyline([J.fremont, J.oakdale, J.groveland, J.bigoakflat, J.tunnel, J.oakhurst], { color: teal2, weight: 4, opacity: .85, dashArray: "6 9" }).addTo(jm);
    if (L.polylineDecorator && L.Symbol && L.Symbol.arrowHead) {
      L.polylineDecorator(jline, { patterns: [{ offset: 18, repeat: 55, symbol: L.Symbol.arrowHead({ pixelSize: 11, polygon: true, pathOptions: { stroke: false, fillColor: teal2, fillOpacity: 1 } }) }] }).addTo(jm);
    }
    jm.fitBounds(jline.getBounds().pad(0.15));
  }
  var flowEl = document.getElementById("flow");
  if (flowEl) {
    var steps = [
      { t: "🏠 Fremont 6 AM", c: "home" }, { t: "⛽ Oakdale (food)", c: "hotel" }, { t: "🚪 Big Oak Flat · Hwy 120", c: "park" }, { t: "📷 Tunnel View → Valley (Sat)", c: "park" },
      { t: "🏨 Oakhurst (sleep)", c: "hotel" }, { t: "Valley (Sun)", c: "park" }, { t: "🏠 Home Sun PM", c: "home" }
    ];
    flowEl.innerHTML = steps.map(function (s, i) { return '<span class="step ' + s.c + '">' + s.t + "</span>" + (i < steps.length - 1 ? '<span class="arrow">→</span>' : ""); }).join("");
  }


  /* ---------- Theme toggle ---------- */
  var root = document.documentElement, tb = document.getElementById("themeBtn");
  try { var saved = localStorage.getItem("yose-theme"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  if (tb) tb.addEventListener("click", function () {
    var cur = root.getAttribute("data-theme");
    var isDark = cur ? cur === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    var next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("yose-theme", next); } catch (e) {}
  });
})();
