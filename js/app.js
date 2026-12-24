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

    var ICONS = { "tunnel-view": "📷", "bridalveil": "💧", "el-capitan": "🏔️", "chapel": "⛪", "cooks-meadow": "🌲", "lower-yosemite": "💦", "lodge": "🍴", "mirror-lake": "🪞", "vernal": "🥾", "sentinel": "📸", "ice-rink": "⛸️" };
    function pin(em, star) {
      return L.divIcon({
        className: "",
        html: '<div class="emj' + (star ? " star" : "") + '">' + em + "</div>",
        iconSize: [28, 28], iconAnchor: [14, 14]
      });
    }

    var nCount = 0;
    STOPS.forEach(function (s) {
      if (s.wp) { s.num = null; return; }  // skip waypoints (hotel / south entrance) on the valley map
      nCount++;
      s.num = nCount;
      var star = /★/.test(s.time);
      var em = ICONS[s.id] || "📍";
      var m = L.marker([s.lat, s.lng], { icon: pin(em, star) }).addTo(map);
      m.bindTooltip(nCount + ". " + em + " " + s.name, { direction: "top", offset: [0, -14], className: "maplbl" });
      var html =
        '<div class="pop"><img src="' + imgPath(s) + '" alt="' + s.name + '" loading="lazy">' +
        '<div class="pb"><span class="pt">' + s.time + "</span>" +
        "<h4>" + nCount + ". " + em + " " + s.name + "</h4><p>" + s.blurb + "</p>" +
        '<div class="plinks"><a href="' + gmaps(s) + '" target="_blank" rel="noopener">Google Maps</a>' +
        '<a href="' + amaps(s) + '" target="_blank" rel="noopener">Apple Maps</a></div></div></div>';
      m.bindPopup(html);
      m._days = s.days;
      markers[s.id] = m;
    });

    var teal = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#0f6e8c";
    function byId(id) { return STOPS.filter(function (x) { return x.id === id; })[0]; }

    // Numbered legend below the map (number ↔ name, always readable)
    var legEl = document.getElementById("maplegend");
    if (legEl) {
      legEl.innerHTML = STOPS.filter(function (s) { return !s.wp; }).map(function (s) {
        return '<li><span class="lnum' + (/★/.test(s.time) ? " star" : "") + '">' + s.num + "</span>" +
          '<a href="#" data-jump="' + s.id + '">' + (ICONS[s.id] || "") + " " + s.name + "</a></li>";
      }).join("");
    }

    // Saturday Valley loop (solid line, in visiting order 3 -> 13)
    var order = ["tunnel-view", "bridalveil", "el-capitan", "chapel", "cooks-meadow", "lower-yosemite", "lodge", "mirror-lake", "sentinel", "ice-rink"];
    var pts = order.map(function (id) { var s = byId(id); return [s.lat, s.lng]; });
    var satLine = L.polyline(pts, { color: teal, weight: 4, opacity: .85 }).addTo(map);

    // Approach from home: west via Hwy 140 / Arch Rock → Tunnel View
    var bigOakFlat = [37.8017, -119.8730];
    var tvS = byId("tunnel-view");
    var driveLine = L.polyline([bigOakFlat, [tvS.lat, tvS.lng]], { color: teal, weight: 3, opacity: .6, dashArray: "4 9" }).addTo(map);
    driveLine.bindTooltip("← from home · Big Oak Flat (Hwy 120)", { permanent: true, direction: "center", className: "maplbl" });

    // Direction arrows along each route (needs the polylineDecorator plugin)
    var decSat = null, decDrive = null;
    if (L.polylineDecorator && L.Symbol && L.Symbol.arrowHead) {
      decSat = L.polylineDecorator(satLine, { patterns: [{ offset: 22, repeat: 70, symbol: L.Symbol.arrowHead({ pixelSize: 12, polygon: true, pathOptions: { stroke: false, fillColor: teal, fillOpacity: 1 } }) }] }).addTo(map);
      decDrive = L.polylineDecorator(driveLine, { patterns: [{ offset: 16, repeat: 60, symbol: L.Symbol.arrowHead({ pixelSize: 10, polygon: true, pathOptions: { stroke: false, fillColor: teal, fillOpacity: .85 } }) }] }).addTo(map);
    }

    map.fitBounds(L.latLngBounds(satLine.getLatLngs().concat([bigOakFlat])).pad(0.2));

    // Filters
    var filterEl = document.getElementById("mapFilters");
    if (filterEl) {
      filterEl.addEventListener("click", function (e) {
        var btn = e.target.closest("button"); if (!btn) return;
        var day = btn.getAttribute("data-day");
        filterEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        STOPS.forEach(function (s) {
          var m = markers[s.id];
          if (!m) return;
          var show = day === "all" || s.days.indexOf(day) > -1;
          if (show) { m.addTo(map); } else { map.removeLayer(m); }
        });
        var showDrive = (day === "all" || day === "drive"), showSat = (day === "all" || day === "sat");
        driveLine.setStyle({ opacity: showDrive ? .55 : 0 });
        satLine.setStyle({ opacity: showSat ? .85 : 0 });
        if (decSat) { showSat ? map.addLayer(decSat) : map.removeLayer(decSat); }
        if (decDrive) { showDrive ? map.addLayer(decDrive) : map.removeLayer(decDrive); }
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
      note: "Leave Fremont at 6 AM. Drive straight to Tunnel View as your first stop (the iconic welcome), then work down the Valley floor and finish at Sentinel Bridge for sunset.",
      items: [
        { t: "6:00 AM", d: "<b>Depart Fremont</b>", s: "I-580 → I-205 → Hwy 120 E (Manteca → Oakdale → Groveland) to Big Oak Flat — the fastest way in. Carry chains (Priest Grade can be chain-controlled).", dist: "~165 mi · ~3h10" },
        { t: "~7:45–8:30 AM", d: "<b>Coffee + breakfast + fuel</b>", s: "Oakdale on Hwy 120 — last easy food/gas town (also Groveland, closer to the park). No gas in the Valley.", dist: "fuel here" },
        { t: "~9:50–10:15 AM", d: "<b>Big Oak Flat entrance ($35) → down to the Valley, up to Tunnel View</b>", s: "Enter from the NW. Carry chains — they can be required any time.", dist: "arrive ~9:50" },
        { t: "~11:00–11:45 AM", d: "<b>① FIRST STOP — Tunnel View ☀️</b>", s: "The iconic welcome: El Capitan, Half Dome & Bridalveil in one frame. Midday light is still gorgeous and winter crowds are light.", jump: "tunnel-view", dist: "first stop" },
        { t: "~11:45 AM–12:15", d: "<b>Bridalveil Fall</b>", s: "Right below Tunnel View. 0.5 mi walk RT, icy — wear traction.", jump: "bridalveil", dist: "~2 mi · 6 min" },
        { t: "~12:15–1:15 PM", d: "<b>Lunch — Valley Lodge</b>", s: "Base Camp Eatery / Mountain Room, open year-round.", jump: "lodge", dist: "~5 mi · 12 min" },
        { t: "~1:15–2:00 PM", d: "<b>El Capitan Meadow</b>", s: "Roadside — the 3,000 ft face of El Cap.", jump: "el-capitan", dist: "~3 mi · 8 min" },
        { t: "~2:00–3:00 PM", d: "<b>Cook's Meadow + Lower Yosemite Fall</b>", s: "Two flat easy loops — Yosemite Falls + Half Dome.", jump: "cooks-meadow", dist: "~2 mi · 6 min" },
        { t: "~3:00–3:45 PM", d: "<b>Chapel + Swinging Bridge</b>", s: "Short walk on Southside Dr.", jump: "chapel", dist: "~1 mi · 4 min" },
        { t: "~3:45–4:55 PM", d: "<b>Sentinel Bridge at sunset 📸</b>", s: "Half Dome reflection in the Merced — best in winter.", jump: "sentinel", dist: "~1.5 mi · 5 min" },
        { t: "~5:00–6:20 PM", d: "<b>Drive to Hampton Inn, Oakhurst — check in</b>", s: "Up Wawona Rd past Tunnel View, over Chinquapin, down Hwy 41 to Oakhurst (~1h20, dark — drive slow). Dinner in Oakhurst. Optional: Curry Village ice rink first, but that means a later dark drive.", jump: "ice-rink", dist: "~1h20 to hotel" }
      ]
    },
    sun: {
      title: "Sunday Dec 27", tag: "Hotel breakfast → rest of Yosemite → home",
      note: "Free breakfast at the Hampton Inn, then back up into the Valley for the stops you didn't finish Saturday, and an easy drive home.",
      items: [
        { t: "~7:30–8:30 AM", d: "<b>Free breakfast at Hampton Inn</b>", s: "Hot breakfast included — fuel up for the day. Top off the gas tank in Oakhurst.", dist: "Oakhurst" },
        { t: "~8:30–9:45 AM", d: "<b>Drive back into Yosemite</b>", s: "Hwy 41 over Chinquapin — ~1h to Tunnel View, ~1h20 to the Valley floor.", jump: "tunnel-view", dist: "~1h–1h20" },
        { t: "~9:45–10:15 AM", d: "<b>Second Tunnel View (optional)</b>", s: "Morning light, different look from Saturday — quick stop on the way in.", jump: "tunnel-view", dist: "on the way in" },
        { t: "~10:15 AM–12:30 PM", d: "<b>Finish the Valley</b>", s: "Mirror Lake walk, Vernal Fall footbridge, or re-shoot anything you missed Saturday.", jump: "mirror-lake", dist: "pick your stops" },
        { t: "~12:30–1:30 PM", d: "<b>Leave the park</b>", s: "Fuel in Oakhurst on the way out (no gas in the Valley).", dist: "~170 mi home" },
        { t: "~5:00–6:00 PM", d: "<b>Home in Fremont</b>", s: "Easy evening, ready for Monday's meeting.", dist: "~4–4.5 hr" }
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
        var dist = it.dist ? '<span class="dist">📏 ' + it.dist + "</span>" : "";
        var jump = it.jump ? '<a class="jump" href="#" data-jump="' + it.jump + '">📍 Show on map</a>' : "";
        var thumb = st ? '<img class="thumb" src="' + imgPath(st) + '" alt="' + st.name + '" loading="lazy" data-img="' + imgPath(st) + '" data-cap="' + st.name + '">' : "";
        return '<li class="' + star + '"><span class="t">' + it.t + "</span>" +
          '<div class="row"><div class="d">' + it.d + (it.s ? "<small>" + it.s + "</small>" : "") + dist + jump + "</div>" + thumb + "</div></li>";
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

  /* ---------- Full flow list (below the first map) ---------- */
  var ffEl = document.getElementById("fullflow");
  if (ffEl) {
    var FLOW = [
      { day: "sat", n: "1", icon: "🏠", t: "Leave home — Fremont, 6:00 AM" },
      { icon: "⛽", t: "Pitstop — fuel + breakfast at Oakdale (Hwy 120, ~7:45 AM)" },
      { n: "2", icon: "🚪", t: "Big Oak Flat entrance — $35 (Hwy 120, NW)" },
      { n: "3", icon: "📷", t: "Tunnel View — first park stop (~11 AM)" },
      { n: "4", icon: "💧", t: "Bridalveil Fall — 0.5 mi walk" },
      { n: "5", icon: "🏔️", t: "El Capitan Meadow" },
      { n: "6", icon: "🍴", t: "Lunch — Yosemite Valley Lodge" },
      { n: "7", icon: "🌲", t: "Cook's Meadow + Lower Yosemite Fall — 1 mi loops" },
      { n: "8", icon: "⛪", t: "Chapel + Swinging Bridge" },
      { n: "9", icon: "📸", t: "Sentinel Bridge — SUNSET (~4:55 PM)" },
      { n: "10", icon: "🏨", t: "Hampton Inn, Oakhurst (~1h20) — check in, dinner" },
      { day: "sun", n: "11", icon: "🥞", t: "Breakfast at hotel + check out (~8:15 AM)" },
      { n: "12", icon: "🚪", t: "Back up Hwy 41 → into the Valley" },
      { n: "13", icon: "🥾", t: "TREK — Vernal Fall footbridge (1.6 mi) or Mirror Lake (2 mi)", trek: true },
      { n: "14", icon: "🏠", t: "Drive home — Fremont by ~5–6 PM" }
    ];
    var curDay = "", out = "";
    FLOW.forEach(function (f) {
      if (f.day && f.day !== curDay) { curDay = f.day; out += '<li class="daydiv">' + (f.day === "sat" ? "Saturday Dec 26" : "Sunday Dec 27") + "</li>"; }
      var cls = (curDay === "sun" ? "sun " : "") + (f.trek ? "trek" : "");
      var dot = f.n ? '<span class="fi num">' + f.n + "</span>" : '<span class="fi">•</span>';
      out += '<li class="' + cls.trim() + '">' + dot + '<span class="ft">' + f.icon + " " + f.t + "</span></li>";
    });
    ffEl.innerHTML = out;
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
