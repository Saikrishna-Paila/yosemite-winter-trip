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
    { id: "oakhurst", wp: true, name: "Hampton Inn Oakhurst-Yosemite", time: "hotel · booked", days: ["drive"], lat: 37.3395, lng: -119.6446, img: "valley-winter.jpg",
      blurb: "40740 Highway 41, Oakhurst, CA 93644. Booked: Sat Dec 26 → Sun Dec 27 (1 night), 2-Queen room, 4 adults, $162.35. Free hot breakfast. Drive down here after sunset.", walk: "Fuel up here — no gas in the Valley." },
    { id: "south-entrance", wp: true, name: "South Entrance (Hwy 41)", time: "Sunday route", days: ["drive"], lat: 37.5109, lng: -119.6333, img: "valley-winter.jpg",
      blurb: "Used Sunday, driving up from the Oakhurst hotel. (Saturday you enter via Big Oak Flat.)", walk: "Chinquapin climb." },
    { id: "tunnel-view", name: "Tunnel View", time: "~6:45–7:00 AM Sat ★", days: ["sat", "sun"], lat: 37.7155, lng: -119.6773, img: "tunnel-view.jpg",
      blurb: "The iconic first-light shot — El Capitan, Half Dome and Bridalveil Fall all in one frame. Be parked before the glow.", walk: "No hiking. Small lot — arrive early." },
    { id: "bridalveil", name: "Bridalveil Fall", time: "~7:45–8:30 AM Sat", days: ["sat"], lat: 37.7166, lng: -119.6509, img: "bridalveil.jpg",
      blurb: "Nearly always flowing. Quick walk to the base, right after you drop into the Valley.", walk: "0.5 mi round trip. 'Icy and very slick' — wear traction." },
    { id: "el-capitan", name: "El Capitan Meadow", time: "~8:30–9:15 AM Sat", days: ["sat"], lat: 37.7225, lng: -119.6200, img: "el-capitan.jpg",
      blurb: "Roadside pullouts with morning light on El Cap's 3,000-foot face.", walk: "Roadside on Northside Dr. No walk needed." },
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
      blurb: "Outdoor skating with a Half Dome view and a fire pit. A fun way to close the day before driving back to Oakhurst.", walk: "Sessions incl. 7:00–9:30 PM. Call (209) 372-8210." }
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
    var W = { home: [37.5205, -121.9340], oakdale: [37.7666, -120.8470], bigoakflat: [37.8017, -119.8730], hotel: [37.3395, -119.6446] };
    [
      { ll: W.home, em: "🏠", name: "Home — Fremont (leave 6 AM)" },
      { ll: W.oakdale, em: "⛽", name: "Pitstop — Oakdale (fuel + breakfast)" },
      { ll: W.bigoakflat, em: "🚪", name: "Big Oak Flat entrance ($35)" },
      { ll: W.hotel, em: "🏨", name: "Hampton Inn Oakhurst-Yosemite · 40740 Hwy 41 (sleep)" }
    ].forEach(function (w) {
      L.marker(w.ll, { icon: L.divIcon({ className: "", html: '<div class="emj">' + w.em + "</div>", iconSize: [28, 28], iconAnchor: [14, 14] }) })
        .addTo(map).bindTooltip(w.name, { direction: "top", className: "maplbl" });
      bounds.push(w.ll);
    });

    // Numbered Yosemite stops — BLUE = Saturday, RED = Sunday
    var VALLEY = [
      { id: "tunnel-view", n: 1, day: "sat", star: true },
      { id: "bridalveil", n: 2, day: "sat", walk: true },
      { id: "el-capitan", n: 3, day: "sat" },
      { id: "lodge", n: 4, day: "sat" },
      { id: "cooks-meadow", n: 5, day: "sat", walk: true },
      { id: "lower-yosemite", n: 6, day: "sat", walk: true },
      { id: "chapel", n: 7, day: "sat" },
      { id: "sentinel", n: 8, day: "sat", star: true },
      { id: "ice-rink", n: 9, day: "sat" },
      { id: "mirror-lake", n: 10, day: "sun", walk: true },
      { id: "vernal", n: 11, day: "sun", walk: true }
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

    // Mariposa Grove — OPTIONAL winter snowshoe (grove road + shuttle closed; ~4 mi round trip on foot)
    var mgLL = [37.5145, -119.6005];
    var mgM = L.marker(mgLL, { icon: L.divIcon({ className: "", html: '<div class="emj opt">🌲</div>', iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(map);
    mgM.bindTooltip("🌲 Mariposa Grove (optional · ~4 mi snowshoe)", { direction: "top", className: "maplbl" });
    mgM.bindPopup('<div class="pop"><div class="pb"><span class="pt">Optional · Sunday swap</span><h4>🌲 Mariposa Grove of Giant Sequoias</h4><p>Right at the South Entrance on Hwy 41. In winter the grove road &amp; shuttle are closed, so it\'s reachable on foot only: ~2 mi each way to the Grizzly Giant (~4 mi round trip, ~500 ft); the famous California Tunnel Tree (the walk-through sequoia) sits a bit deeper in — roughly 6–7 mi round trip in winter with the road closed. Do this <b>instead of</b> the Valley trek if weather &amp; energy allow. Glacier Point &amp; Sentinel Dome are closed all winter.</p></div></div>');
    markers["mariposa"] = mgM;
    bounds.push(mgLL);
    L.polyline([mgLL, [mgLL[0] + 0.004, mgLL[1] + 0.004]], { color: RED, weight: 2, opacity: .85, dashArray: "2 5" }).addTo(map);

    // Bonus winter photo spots (OPTIONAL) — not numbered, so the main 1–11 plan stays clean
    var EXTRAS = [
      { id: "cathedral-beach", day: "sat", ll: [37.7190, -119.6365], name: "Cathedral Beach", time: "Optional · Sat — El Capitan reflection",
        blurb: "Quiet Merced River beach off Southside Dr with El Capitan mirrored in the water — a classic winter shot. Short walk from the picnic-area pullout.", walk: true },
      { id: "heritage-center", day: "sat", ll: [37.7405, -119.5790], name: "Conservation Heritage Center", time: "Optional · Sat — likely CLOSED in winter",
        blurb: "The historic 1903 stone LeConte Memorial Lodge near Housekeeping Camp. Photogenic from outside, but it's a seasonal building — normally <b>closed in late December</b>, so expect exterior views only.", walk: false },
      { id: "happy-isles", day: "sun", ll: [37.7320, -119.5585], name: "Happy Isles", time: "Optional · Sun — on the Mirror/Vernal walk",
        blurb: "The bridge and river islands at the head of the Valley. You pass this on the way to Mirror Lake or the Vernal Fall footbridge, so it's a free bonus. ~1 mi in from the Valley parking.", walk: true }
    ];
    EXTRAS.forEach(function (x) {
      var color = x.day === "sun" ? RED : BLUE;
      var m = L.marker(x.ll, { icon: L.divIcon({ className: "", html: '<div class="emj opt">📷</div>', iconSize: [26, 26], iconAnchor: [13, 13] }) }).addTo(map);
      m.bindTooltip("📷 " + x.name + " (optional)" + (x.walk ? " 🥾" : ""), { direction: "top", className: "maplbl" });
      m.bindPopup('<div class="pop"><div class="pb"><span class="pt">' + x.time + '</span><h4>📷 ' + x.name + '</h4><p>' + x.blurb + '</p><div class="plinks"><a href="https://www.google.com/maps/dir/?api=1&destination=' + x.ll[0] + ',' + x.ll[1] + '" target="_blank" rel="noopener">Google Maps</a><a href="https://maps.apple.com/?daddr=' + x.ll[0] + ',' + x.ll[1] + '&dirflg=d" target="_blank" rel="noopener">Apple Maps</a></div></div></div>');
      m._day = x.day;
      markers[x.id] = m;
      bounds.push(x.ll);
      if (x.walk) { L.polyline([x.ll, [x.ll[0] + 0.004, x.ll[1] + 0.004]], { color: color, weight: 2, opacity: .7, dashArray: "1 5" }).addTo(map); }
    });

    // Legend — numbered, blue = Sat / red = Sun, 🥾 = walk
    var legEl = document.getElementById("maplegend");
    if (legEl) {
      legEl.innerHTML = VALLEY.map(function (v) {
        var s = byId(v.id), color = v.day === "sun" ? RED : BLUE;
        return '<li><span class="lnum" style="background:' + color + '">' + v.n + "</span>" +
          '<a href="#" data-jump="' + v.id + '">' + s.name + (v.walk ? " 🥾" : "") + (v.day === "sun" ? " · Sun" : "") + "</a></li>";
      }).join("") +
        '<li><span class="lnum opt">🌲</span><a href="#" data-jump="mariposa">Mariposa Grove · optional snowshoe (Sun)</a></li>' +
        EXTRAS.map(function (x) {
          return '<li><span class="lnum opt">📷</span><a href="#" data-jump="' + x.id + '">' + x.name + ' · optional' + (x.day === "sun" ? " (Sun)" : "") + (x.walk ? " 🥾" : "") + "</a></li>";
        }).join("");
    }

    // Saturday route (BLUE) — home → pitstop → entrance → valley stops → hotel
    var satLine = L.polyline([W.home, W.oakdale, W.bigoakflat, ll("tunnel-view"), ll("bridalveil"), ll("el-capitan"), ll("lodge"), ll("cooks-meadow"), ll("lower-yosemite"), ll("chapel"), ll("sentinel"), ll("ice-rink"), W.hotel], { color: BLUE, weight: 4, opacity: .9 }).addTo(map);

    // Distance + time label on each blue segment (4th field = valley leg, shown only when zoomed in)
    var SAT_LEGS = [
      [W.home, W.oakdale, "~88 mi · 1h30"],
      [W.oakdale, W.bigoakflat, "~45 mi · 1h15"],
      [W.bigoakflat, ll("tunnel-view"), "~24 mi · 50 min"],
      [ll("tunnel-view"), ll("bridalveil"), "~2 mi · 6 min", 1],
      [ll("bridalveil"), ll("el-capitan"), "~3 mi · 7 min", 1],
      [ll("el-capitan"), ll("lodge"), "~3 mi · 8 min", 1],
      [ll("lodge"), ll("cooks-meadow"), "~1 mi · 4 min", 1],
      [ll("cooks-meadow"), ll("lower-yosemite"), "~0.5 mi · 3 min", 1],
      [ll("lower-yosemite"), ll("chapel"), "~1.5 mi · 5 min", 1],
      [ll("chapel"), ll("sentinel"), "~1 mi · 4 min", 1],
      [ll("sentinel"), ll("ice-rink"), "~2 mi · 7 min", 1],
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

    // Sunday route (RED) — hotel → straight to the trek → home (drives past Tunnel View, no stop)
    var sunLine = L.polyline([W.hotel, ll("vernal"), ll("mirror-lake"), W.home], { color: RED, weight: 4, opacity: .9 }).addTo(map);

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
        EXTRAS.forEach(function (x) {
          var m = markers[x.id]; if (!m) return;
          var show = (day === "all" || day === "drive" || x.day === day);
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
        { t: "~11:00–11:45 AM", d: "<b>① Tunnel View ☀️</b>", s: "Park and walk 2 min to the stone wall — the iconic wide frame of El Capitan, Half Dome & Bridalveil. Midday winter light is still gorgeous and crowds are light.", jump: "tunnel-view", walk: "no walk · viewpoint" },
        { t: "~11:45 AM–12:15", d: "<b>② Bridalveil Fall</b>", s: "Right below Tunnel View. Paved path to the base viewpoint; slick/icy in winter — wear microspikes.", jump: "bridalveil", walk: "0.5 mi round trip · ~20 min · 80 ft", dist: "~2 mi drive" },
        { t: "~12:15–1:00 PM", d: "<b>③ El Capitan Meadow</b>", s: "Roadside pullout — look straight up El Cap's 3,000 ft granite face (climbers sometimes visible). No walk needed.", jump: "el-capitan", walk: "roadside · no walk", dist: "~3 mi drive" },
        { t: "optional", d: "<b>📷 Cathedral Beach (optional)</b>", s: "Quick detour off Southside Dr — a quiet Merced beach with El Capitan reflected in the water. One of the best easy winter shots in the Valley.", jump: "cathedral-beach", walk: "~0.5 mi round trip · easy" },
        { t: "~1:00–1:45 PM", d: "<b>④ Lunch — Valley Lodge</b>", s: "Base Camp Eatery food court + Starbucks, or the Mountain Room. Warm up and refuel — open year-round.", jump: "lodge", dist: "~3 mi drive" },
        { t: "optional", d: "<b>📷 Conservation Heritage Center (optional)</b>", s: "The historic 1903 stone LeConte Memorial Lodge near Housekeeping Camp. Nice exterior shot — but it's a seasonal building, normally <b>closed in late December</b>, so don't count on getting inside.", jump: "heritage-center", walk: "drive-up / short walk" },
        { t: "~1:45–2:30 PM", d: "<b>⑤ Cook's Meadow Loop</b>", s: "Flat boardwalk loop with wide views of Yosemite Falls, Half Dome and Sentinel Rock.", jump: "cooks-meadow", walk: "1 mi loop · ~30 min · flat" },
        { t: "~2:30–3:15 PM", d: "<b>⑥ Lower Yosemite Fall</b>", s: "Easy paved loop to the base of the falls — often framed in ice in winter. Flow is modest in late Dec.", jump: "lower-yosemite", walk: "1 mi loop · ~30 min · flat", dist: "~1 mi drive" },
        { t: "~3:15–3:45 PM", d: "<b>⑦ Chapel + Swinging Bridge</b>", s: "The little 1879 chapel under the cliffs, plus quiet Merced River views at Swinging Bridge.", jump: "chapel", walk: "short · ~5 min each", dist: "~1 mi drive" },
        { t: "~3:45–4:55 PM", d: "<b>⑧ Sentinel Bridge — sunset 📸</b>", s: "Drive-up; 2-min walk onto the bridge. Half Dome reflected in the Merced — best at sunset with low, still winter water.", jump: "sentinel", walk: "drive-up · 2 min", dist: "~1.5 mi drive" },
        { t: "~5:00–6:20 PM", d: "<b>Drive to Hampton Inn, Oakhurst</b>", s: "Up Wawona Rd past Tunnel View, over Chinquapin, down Hwy 41 to Oakhurst (dark — drive slow). Check in + dinner. Optional first: ⑨ Curry Village ice rink, but it means a later dark drive.", jump: "ice-rink", dist: "~1h20 to hotel" }
      ]
    },
    sun: {
      title: "Sunday Dec 27", tag: "Hotel breakfast → trek → home",
      note: "Free breakfast at the hotel, back up into the Valley for the trek, then an easy drive home with buffer for Monday.",
      items: [
        { t: "~7:30–8:15 AM", d: "<b>Breakfast at hotel + check out</b>", s: "Free hot breakfast at the Hampton Inn. Load the car, check out, and top off the gas tank in Oakhurst.", dist: "Oakhurst" },
        { t: "~8:15–9:45 AM", d: "<b>Drive straight to the trailhead</b>", s: "Up Hwy 41 over Chinquapin into the Valley (~1h20). You pass Tunnel View on the way in — no need to stop again, head straight to the trek. Carry chains.", jump: "vernal", dist: "~1h20" },
        { t: "~10:15 AM–12:30 PM", d: "<b>⑩ / ⑪ TREK — pick one</b>", s: "Mirror Lake (easy) or the Vernal Fall footbridge (the real hike). Be off the trail by ~12:30 so you can drive home.", jump: "mirror-lake", walk: "⑩ Mirror Lake 2 mi RT · flat, easy  —or—  ⑪ Vernal footbridge 1.6 mi RT · 400 ft · moderate · microspikes" },
        { t: "on the walk", d: "<b>📷 Happy Isles (optional)</b>", s: "The bridge and river islands at the head of the Valley — you pass it on the way to Mirror Lake or the Vernal footbridge, so it's a free bonus view. No extra detour.", jump: "happy-isles", walk: "~1 mi in · passed en route" },
        { t: "Optional swap", d: "<b>🌲 Mariposa Grove — instead of the Valley trek</b>", s: "Giant sequoias right at the South Entrance on Hwy 41 (~25 min from the hotel, on the way in). Winter: grove road + shuttle closed, so it's a snowshoe/hike to the Grizzly Giant (~4 mi RT); the walk-through California Tunnel Tree is deeper in (~6–7 mi RT). Do this OR the Valley trek — not both. (Glacier Point &amp; Sentinel Dome stay closed all winter.)", jump: "mariposa", walk: "~4 mi round trip · ~2.5–3 hr · 500 ft · snowshoe" },
        { t: "~12:30–1:30 PM", d: "<b>Leave the park</b>", s: "Fuel in Oakhurst / Oakdale on the way out (no gas in the Valley).", dist: "~170 mi home" },
        { t: "~5:00–6:00 PM", d: "<b>Home in Fremont</b>", s: "Easy evening, ready for Monday's meeting.", dist: "~4–4.5 hr drive" }
      ]
    }
  };
  // "About this place" — what's unique / why it matters / something interesting
  var FACTS = {
    "tunnel-view": "The single most famous view in Yosemite — the one that stunned Ansel Adams and fills the posters. It's the <b>only</b> spot where El Capitan, Bridalveil Fall and Half Dome all line up in one frame. It sits just east of the 1933 Wawona Tunnel, the longest road tunnel in California when it was built.",
    "bridalveil": "At <b>620 ft</b> it's often the first waterfall you see entering the Valley, and unlike the seasonal falls it flows <b>year-round</b>. The Ahwahneechee called it <i>Pohono</i> — 'spirit of the puffing wind' — because afternoon breezes blow the water sideways into a drifting veil.",
    "el-capitan": "The <b>largest exposed granite monolith on Earth</b> — about 3,000 ft of sheer vertical rock, roughly twice the height of the Empire State Building. It's the world's most famous big-wall climb; Alex Honnold's 2017 ropeless free solo of it became the Oscar-winning film <i>Free Solo</i>.",
    "cathedral-beach": "A quiet sandy bend of the Merced River that gives a near-perfect <b>mirror reflection of El Capitan</b> in still winter water. Photographers love it — and it's far calmer than the roadside pullouts.",
    "lodge": "Yosemite Valley Lodge sits right at the base of <b>Yosemite Falls — the tallest waterfall in North America at 2,425 ft</b>. It's the Valley's main year-round hub for a warm meal in winter.",
    "heritage-center": "The <b>LeConte Memorial Lodge (1903)</b> was Yosemite's first public visitor center, built by the Sierra Club to honor geologist Joseph LeConte. Its Tudor-granite design is now a National Historic Landmark — but it's seasonal, so in winter you'll admire it from outside.",
    "cooks-meadow": "The classic open-meadow view: from the boardwalk you get <b>Yosemite Falls on one side and Half Dome on the other</b>. The lone 'Cook's Meadow Elm' standing here is one of the most-photographed trees in the entire park.",
    "lower-yosemite": "The short loop reaches the base of the <b>320-ft lower drop of Yosemite Falls</b>. In deep winter spray builds a growing <b>cone of ice</b> at the base, and on cold, clear full-moon nights a rare <i>moonbow</i> (lunar rainbow) can appear.",
    "chapel": "The <b>Yosemite Valley Chapel (1879) is the oldest building still in use in the park</b> — a tiny wooden church under the granite walls. Beside it, Swinging Bridge offers a quiet, classic reflection of the Valley in the Merced.",
    "sentinel": "The postcard spot for <b>Half Dome reflected in the Merced River</b>, and a prime sunset perch — last light turns Half Dome's face gold. In winter the low, still water gives the clearest reflections of the whole year.",
    "ice-rink": "Curry Village's outdoor rink has run since <b>1928</b> — you skate directly beneath Half Dome and Glacier Point, one of the only places in the U.S. where you glide under a 3,000-ft cliff.",
    "mirror-lake": "A seasonal pool at the foot of Half Dome famous for <b>flawless reflections</b> when still. It's slowly filling with sediment and turning back into a meadow — a living, textbook example of how glacial lakes vanish over time.",
    "vernal": "The footbridge is the reward of the <b>Mist Trail</b>, with a view straight up to 317-ft Vernal Fall. The granite Mist Trail steps just above it <b>close in winter</b> because of ice, so the bridge is the safe cold-season turnaround.",
    "happy-isles": "Where the Merced River braids around small wooded islands at the head of the Valley — the <b>launch point of the John Muir Trail</b>. A massive 1996 rockfall reshaped this spot and the scar is still visible.",
    "mariposa": "Yosemite's largest sequoia grove — about <b>500 giant sequoias</b>, including the ~1,800-year-old Grizzly Giant and the walk-through <b>California Tunnel Tree</b> (cut in 1895). Giant sequoias are the <b>largest living things on Earth by volume</b>."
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
        var fact = (it.jump && FACTS[it.jump]) ? FACTS[it.jump] : "";
        var aboutId = day + "-" + it.jump;
        var about = fact ? '<button type="button" class="aboutbtn" data-about="' + aboutId + '" aria-expanded="false">ℹ️ About this place</button><div class="about" id="about-' + aboutId + '" hidden>' + fact + "</div>" : "";
        var thumb = st ? '<img class="thumb" src="' + imgPath(st) + '" alt="' + st.name + '" loading="lazy" data-img="' + imgPath(st) + '" data-cap="' + st.name + '">' : "";
        return '<li class="' + star + '"><span class="t">' + it.t + "</span>" +
          '<div class="row"><div class="d">' + it.d + (it.s ? "<small>" + it.s + "</small>" : "") + walk + dist + jump + about + "</div>" + thumb + "</div></li>";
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

  // "About this place" toggles — delegated on document
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-about]");
    if (!b) return;
    e.preventDefault();
    var panel = document.getElementById("about-" + b.getAttribute("data-about"));
    if (!panel) return;
    if (panel.hasAttribute("hidden")) {
      panel.removeAttribute("hidden"); b.textContent = "✕ Hide details"; b.setAttribute("aria-expanded", "true");
    } else {
      panel.setAttribute("hidden", ""); b.textContent = "ℹ️ About this place"; b.setAttribute("aria-expanded", "false");
    }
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
    var J = { fremont: [37.5205, -121.9340], oakdale: [37.7666, -120.8470], groveland: [37.8375, -120.2335], bigoakflat: [37.8017, -119.8730], archrock: [37.6830, -119.7320], south: [37.5109, -119.6333], oakhurst: [37.3395, -119.6446], tunnel: [37.7155, -119.6773] };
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
    jmark(J.oakhurst, "🏨", "Hampton Inn Oakhurst-Yosemite — 40740 Hwy 41 (sleep)", "bottom");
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
