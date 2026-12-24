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
    { id: "oakhurst", name: "Yosemite Southgate Hotel", time: "Fri night base", days: ["drive"], lat: 37.3344, lng: -119.6460, img: "valley-winter.jpg",
      blurb: "Your Oakhurst base. Sleep here Friday so Saturday is just a short dawn drive in.", walk: "Fuel up here — no gas in the Valley." },
    { id: "south-entrance", name: "South Entrance (Hwy 41)", time: "~6:30 AM Sat", days: ["drive"], lat: 37.5109, lng: -119.6333, img: "valley-winter.jpg",
      blurb: "Pay the $35 entrance fee here. Chain controls are most likely on this stretch.", walk: "Drive-through. Chinquapin climb is the icy high point." },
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

    var teal = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#0f6e8c";
    function dot(star) {
      return L.divIcon({
        className: "",
        html: '<div style="width:' + (star ? 20 : 15) + "px;height:" + (star ? 20 : 15) +
          'px;border-radius:50%;background:' + teal + ';border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)' +
          (star ? ";outline:3px solid " + teal + "33" : "") + '"></div>',
        iconSize: [star ? 20 : 15, star ? 20 : 15], iconAnchor: [star ? 10 : 7, star ? 10 : 7]
      });
    }

    STOPS.forEach(function (s) {
      var star = /★/.test(s.time);
      var m = L.marker([s.lat, s.lng], { icon: dot(star) }).addTo(map);
      var html =
        '<div class="pop"><img src="' + imgPath(s) + '" alt="' + s.name + '" loading="lazy">' +
        '<div class="pb"><span class="pt">' + s.time + "</span>" +
        "<h4>" + s.name + "</h4><p>" + s.blurb + "</p>" +
        '<div class="plinks"><a href="' + gmaps(s) + '" target="_blank" rel="noopener">Google Maps</a>' +
        '<a href="' + amaps(s) + '" target="_blank" rel="noopener">Apple Maps</a></div></div></div>';
      m.bindPopup(html);
      m._days = s.days;
      markers[s.id] = m;
    });

    // Saturday driving/walking route through the Valley, in order
    var order = ["tunnel-view", "bridalveil", "el-capitan", "chapel", "cooks-meadow", "lower-yosemite", "lodge", "mirror-lake", "sentinel", "ice-rink"];
    var pts = order.map(function (id) { var s = STOPS.filter(function (x) { return x.id === id; })[0]; return [s.lat, s.lng]; });
    var satLine = L.polyline(pts, { color: teal, weight: 3, opacity: .7 }).addTo(map);

    // Approach drive (dashed): South Entrance -> Tunnel View
    var se = STOPS.filter(function (x) { return x.id === "south-entrance"; })[0];
    var tv = STOPS.filter(function (x) { return x.id === "tunnel-view"; })[0];
    var driveLine = L.polyline([[se.lat, se.lng], [tv.lat, tv.lng]], { color: teal, weight: 2.5, opacity: .6, dashArray: "6 8" }).addTo(map);

    map.fitBounds(satLine.getBounds().pad(0.35));

    // Filters
    var filterEl = document.getElementById("mapFilters");
    if (filterEl) {
      filterEl.addEventListener("click", function (e) {
        var btn = e.target.closest("button"); if (!btn) return;
        var day = btn.getAttribute("data-day");
        filterEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        STOPS.forEach(function (s) {
          var show = day === "all" || s.days.indexOf(day) > -1;
          var m = markers[s.id];
          if (show) { m.addTo(map); } else { map.removeLayer(m); }
        });
        driveLine.setStyle({ opacity: (day === "all" || day === "drive") ? .6 : 0 });
        satLine.setStyle({ opacity: (day === "all" || day === "sat") ? .7 : 0 });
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
    fri: {
      title: "Friday Dec 25", tag: "Christmas · drive up",
      note: "Many Oakhurst spots close on Christmas Day — eat and fuel up in Fremont before you roll.",
      items: [
        { t: "Before leaving", d: "<b>Fuel + eat in Fremont</b>", s: "Christmas closures likely in Oakhurst." },
        { t: "~5:00–6:00 PM", d: "<b>Depart Fremont</b>", s: "I-580 → I-205 → CA-99 S → CA-41 N. Watch for tule fog on CA-99.", dist: "~167 mi to Oakhurst" },
        { t: "~9:00–10:30 PM", d: "<b>Arrive Oakhurst — Southgate Hotel</b>", s: "Budget 4–4.5 hrs. Top off gas if open, then sleep.", jump: "oakhurst", dist: "4–4.5 hr drive" }
      ]
    },
    sat: {
      title: "Saturday Dec 26", tag: "The big day",
      note: "Dawn at Tunnel View, then a slow loop through the Valley floor chasing light.",
      items: [
        { t: "~5:30 AM", d: "<b>Roll out of Oakhurst</b>", s: "Tank already full — no gas in the Valley.", jump: "oakhurst" },
        { t: "~5:45–7:00 AM", d: "<b>Drive Hwy 41 → South Entrance ($35) → Tunnel View</b>", s: "Slow on the dark, icy climb.", jump: "south-entrance", dist: "~41 mi · 1h15–1h30" },
        { t: "~6:45–7:00 AM", d: "<b>Tunnel View — first light ☀️</b>", s: "Cameras out before the glow.", jump: "tunnel-view", dist: "arrive — start of the loop" },
        { t: "~7:45–8:30 AM", d: "<b>Bridalveil Fall</b>", s: "0.5 mi walk RT. Icy — wear traction.", jump: "bridalveil", dist: "~3 mi from Tunnel View" },
        { t: "~8:30–9:15 AM", d: "<b>El Capitan Meadow</b>", s: "Roadside. Morning light on El Cap.", jump: "el-capitan", dist: "~2 mi · 5 min" },
        { t: "~9:15–10:00 AM", d: "<b>Chapel + Swinging Bridge</b>", s: "Short walk on Southside Dr.", jump: "chapel", dist: "~2.5 mi · 7 min" },
        { t: "~10:00–11:00 AM", d: "<b>Cook's Meadow Loop</b>", s: "Flat 1-mi loop — Yosemite Falls + Half Dome.", jump: "cooks-meadow", dist: "~1 mi · 4 min" },
        { t: "~11:00–12:00", d: "<b>Lower Yosemite Fall</b>", s: "Easy 1-mi loop walk.", jump: "lower-yosemite", dist: "~1 mi · 4 min" },
        { t: "~12:00–1:00 PM", d: "<b>Lunch — Valley Lodge</b>", s: "Base Camp Eatery / Mountain Room.", jump: "lodge", dist: "~0.5 mi · 2 min" },
        { t: "~1:00–3:00 PM", d: "<b>Pick one: Mirror Lake or Vernal Fall footbridge</b>", s: "Mirror: easy 2-mi walk. Vernal: 1.6-mi climb, microspikes.", jump: "mirror-lake", dist: "~3 mi · 8 min" },
        { t: "~3:30–4:55 PM", d: "<b>Sentinel Bridge at sunset 📸</b>", s: "Half Dome reflection in the Merced.", jump: "sentinel", dist: "~2 mi · 6 min" },
        { t: "Evening", d: "<b>Curry Village ice rink (optional)</b>", s: "Then drive back to Oakhurst — careful on the dark descent.", jump: "ice-rink", dist: "~1.5 mi · 5 min" }
      ]
    },
    sun: {
      title: "Sunday Dec 27", tag: "Short morning → home",
      note: "One firm rule: be off the mountain section before dark.",
      items: [
        { t: "~7:00 AM", d: "<b>Sunrise re-shoot</b>", s: "Anything cloudy Saturday, or a second Tunnel View.", jump: "tunnel-view" },
        { t: "~9:00–12:00", d: "<b>Final Valley stops / breakfast</b>", s: "Pack up; you'll fuel in Oakhurst on the way out." },
        { t: "~1:30–2:00 PM", d: "<b>Leave Yosemite Valley</b>", s: "Clears the Chinquapin descent in daylight — your biggest safety margin.", dist: "~41 mi to Oakhurst" },
        { t: "~3:00 PM", d: "<b>Oakhurst — fuel up</b>", s: "Last chance before the valley highways.", jump: "oakhurst", dist: "~1h15 down Hwy 41" },
        { t: "~7:00–7:30 PM", d: "<b>Home in Fremont</b>", s: "Ahead of Monday's meeting.", dist: "~167 mi · 4.5–5 hr" }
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

  /* ---------- Offline (service worker + tile prefetch) ---------- */
  var saveBtn = document.getElementById("saveOffline");
  var saveSub = document.getElementById("saveSub");
  var prog = document.getElementById("offlineProg");
  var progBar = document.getElementById("progBar");
  var progTxt = document.getElementById("progTxt");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
    try {
      if (localStorage.getItem("yose-offline") === "done" && saveBtn) {
        saveBtn.innerHTML = "✅ Saved for offline<small>Tap to refresh the saved copy</small>";
      }
    } catch (e) {}
  } else if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = "Offline saving not supported<small>Use the Google Maps / NPS downloads below</small>";
  }

  if (saveBtn && "serviceWorker" in navigator) {
    saveBtn.addEventListener("click", function () {
      saveBtn.disabled = true;
      saveBtn.innerHTML = "⏳ Saving… keep this page open<small>Downloading map tiles — stay on wifi</small>";
      if (prog) prog.hidden = false;
      navigator.serviceWorker.register("sw.js").then(function () {
        return navigator.serviceWorker.ready;
      }).then(function (reg) {
        var target = reg.active || navigator.serviceWorker.controller;
        if (!target) { throw new Error("no active worker"); }
        var ch = new MessageChannel();
        ch.port1.onmessage = function (ev) {
          var d = ev.data || {};
          if (d.type === "PREFETCH_PROGRESS") {
            var pct = Math.round(d.done / d.total * 100);
            if (progBar) progBar.style.width = pct + "%";
            if (progTxt) progTxt.textContent = pct + "% (" + d.done + "/" + d.total + ")";
          } else if (d.type === "PREFETCH_DONE") {
            if (progBar) progBar.style.width = "100%";
            if (progTxt) progTxt.textContent = "Done — " + d.total + " tiles saved";
            saveBtn.disabled = false;
            saveBtn.innerHTML = "✅ Saved for offline<small>You can open this with no signal now</small>";
            try { localStorage.setItem("yose-offline", "done"); } catch (e) {}
          }
        };
        target.postMessage({ type: "PREFETCH" }, [ch.port2]);
      }).catch(function () {
        saveBtn.disabled = false;
        saveBtn.innerHTML = "⚠️ Couldn't save — try again on wifi<small>Or use the Google Maps / NPS downloads below</small>";
        if (prog) prog.hidden = true;
      });
    });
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
