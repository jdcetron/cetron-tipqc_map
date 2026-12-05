const categories = [
  { id: "all",      label: "All",        color: "#FFFFFF" },
  { id: "academic", label: "Academic",   color: "#F2B705" },
  { id: "facility", label: "Facility",   color: "#F2784B" },
  { id: "pe",       label: "PE Center",  color: "#4FA3F7" },
  { id: "open",     label: "Open Areas", color: "#6FCF73" }
];

const buildings = [
  { id: "B1",   name: "Building 1", category: "academic", x: 28, y: 228, w: 32, h: 72, z: 24, desc: "Academic building.", offices: [], rooms: [] },
  { id: "SR-A", name: "Seminar Room A", category: "academic", x: 60, y: 228, w: 45, h: 36, z: 12, desc: "Seminar room.", offices: [], rooms: [] },
  { id: "SR-B", name: "Seminar Room B", category: "academic", x: 60, y: 264, w: 45, h: 36, z: 12, desc: "Seminar room.", offices: [], rooms: [] },
  { id: "SA",   name: "Study Area", category: "open", x: 105, y: 228, w: 27, h: 72, z: 4, desc: "Space for students to study.", offices: [], rooms: [] },
  { id: "PEC2", name: "P.E. Center 2", category: "pe", x: 28, y: 88, w: 62, h: 48, z: 18, desc: "Physical education center.", offices: [], rooms: [] },
  { id: "B9E",  name: "Building 9 Extension", category: "academic", x: 92, y: 88, w: 40, h: 48, z: 22, desc: "Extension of Building 9.", offices: [], rooms: [] },
  { id: "PEC1", name: "P.E. Center 1", category: "pe", x: 92, y: 140, w: 40, h: 80, z: 20, desc: "Physical education center.", offices: [], rooms: [] },
  { id: "B6",   name: "Building 6", category: "academic", x: 140, y: 22, w: 24, h: 72, z: 30, desc: "Academic building.", offices: [], rooms: [] },
  { id: "B9",   name: "Building 9", category: "academic", x: 168, y: 70, w: 42, h: 24, z: 26, desc: "Academic building.", offices: [
      "College of Arts (1st floor)", "Senior High School (1st floor)", "College of Education (2nd floor)"], rooms: [] },
  { id: "SR9",  name: "Seminar Room 9", category: "academic", x: 210, y: 70, w: 26, h: 24, z: 14, desc: "Seminar room beside Building 9.", offices: [], rooms: [] },
  { id: "B5",   name: "Building 5", category: "academic", x: 242, y: 40, w: 24, h: 135, z: 40, desc: "Academic building.", offices: [
      "College of Computer Studies (2nd floor)", "Electrical Engineering (3rd floor)", "Electronics Engineering (3rd floor)",
      "Environmental and Sanitary Engineering (4th floor)", "Industrial Engineering (4th floor)", "Computer Engineering (4th floor)"], rooms: [] },
  { id: "AH",   name: "Anniversary Hall", category: "facility", x: 172, y: 120, w: 62, h: 40, z: 18, desc: "Hall for events and programs.", offices: [], rooms: [] },
  { id: "G",    name: "Garden", category: "open", x: 172, y: 162, w: 62, h: 54, z: 2, desc: "Open green space.", offices: [], rooms: [] },
  { id: "TC",   name: "Technocore", category: "facility", x: 242, y: 179, w: 24, h: 115, z: 34, desc: "Technocore building.", offices: [], rooms: [] },
  { id: "CA",   name: "Congregating Area", category: "open", x: 165, y: 226, w: 73, h: 62, z: 3, desc: "Open area where students gather.", offices: [], rooms: [] },
  { id: "B2",   name: "Building 2", category: "academic", x: 170, y: 290, w: 44, h: 18, z: 26, desc: "Academic building.", offices: [
      "Mechanical Engineering (1st floor)", "College of Business Education (2nd floor)", "Civil Engineering (2nd floor)", "Architecture (3rd floor)"], rooms: [] },
  { id: "B2E",  name: "Building 2 Extension", category: "academic", x: 170, y: 310, w: 22, h: 22, z: 18, desc: "Extension of Building 2.", offices: [], rooms: [] },
  { id: "B4",   name: "Building 4", category: "academic", x: 194, y: 310, w: 22, h: 26, z: 22, desc: "Academic building.", offices: [], rooms: [] },
  { id: "B8",   name: "Building 8", category: "academic", x: 143, y: 312, w: 22, h: 30, z: 20, desc: "Academic building.", offices: [], rooms: [] },
  { id: "B3",   name: "Building 3", category: "academic", x: 170, y: 336, w: 24, h: 26, z: 22, desc: "Academic building.", offices: [], rooms: [] }
];

const TAGGED = ["B2", "B2E", "B3", "B4", "B8", "SR9"];

const GATE = [135, 8];
const WALKWAYS = [
  [[135, 8], [135, 22], [135, 98], [135, 140], [135, 180], [135, 222], [135, 260], [135, 302], [100, 302], [60, 302], [28, 302]],
  [[135, 222], [160, 222], [160, 260], [160, 302]],
  [[165, 98], [200, 98], [238, 98], [238, 160], [238, 220], [200, 220], [165, 220], [165, 160], [165, 98]],
  [[135, 98], [165, 98]],
  [[160, 222], [165, 220]]
];

const svg = document.getElementById("map");
const layers = {
  grid: document.getElementById("grid"),
  ground: document.getElementById("ground"),
  shadows: document.getElementById("shadows"),
  route: document.getElementById("route"),
  buildings: document.getElementById("buildings"),
  tags: document.getElementById("tags")
};
const nav = document.getElementById("categoryNav");
const tooltip = document.getElementById("tooltip");
const drawer = document.getElementById("drawer");
const message = document.getElementById("message");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("search");
const suggestionBox = document.getElementById("suggestions");

const defaultView = { x: -335, y: -10, w: 588, h: 345 };
let view = { ...defaultView };
let activeCategory = "all";
let selectedId = null;
let heightScale = 1;
let suggestions = [];
let activeSuggestion = -1;
let messageTimer = null;

const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);
function iso(x, y, z = 0) {
  return [(x - y) * COS, (x + y) * SIN - z];
}

function pts(list) {
  return list.map(p => iso(...p).map(n => n.toFixed(2)).join(",")).join(" ");
}

function svgEl(tag, attrs, parent) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}

function flatRect(x, y, w, h, cls, parent) {
  return svgEl("polygon", { class: cls, points: pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) }, parent);
}

function groundLabel(x, y, text, angle, cls, parent) {
  const [px, py] = iso(x, y);
  const t = svgEl("text", { class: cls, x: px, y: py, transform: `rotate(${angle} ${px} ${py})` }, parent);
  t.textContent = text;
}

function renderDefs() {
  const defs = svgEl("defs", {}, svg);
  const filter = svgEl("filter", { id: "soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  svgEl("feGaussianBlur", { stdDeviation: "2.5" }, filter);
}

function renderGrid() {
  for (let i = -400; i <= 700; i += 25) {
    svgEl("polyline", { class: "grid-line", points: pts([[i, -400], [i, 800]]) }, layers.grid);
    svgEl("polyline", { class: "grid-line", points: pts([[-400, i], [700, i]]) }, layers.grid);
  }
}

function renderGround() {
  const g = layers.ground;
  flatRect(-40, -30, 360, 440, "road", g);
  flatRect(0, 0, 280, 375, "ground", g);
  flatRect(0, -30, 280, 30, "road", g);
  flatRect(-40, 0, 40, 375, "road", g);
  svgEl("polyline", { class: "lane", points: pts([[-40, -15], [320, -15]]) }, g);
  svgEl("polyline", { class: "lane", points: pts([[-20, -30], [-20, 410]]) }, g);

  [[28, 22, 60, 62], [92, 22, 40, 62], [168, 22, 68, 44], [28, 312, 112, 58]]
    .forEach(([x, y, w, h]) => flatRect(x, y, w, h, "lot", g));
  flatRect(28, 140, 62, 80, "lot parking", g);

  WALKWAYS.forEach(line => svgEl("polyline", { class: "walk", points: pts(line) }, g));

  groundLabel(200, -22, "AURORA BOULEVARD", 30, "road-label", g);
  groundLabel(-30, 220, "20TH AVENUE", -30, "road-label", g);
  groundLabel(59, 180, "PARKING", 30, "lot-label", g);

  const gate = svgEl("g", { class: "gate" }, layers.tags);
  const [gx, gy] = iso(...GATE);
  svgEl("circle", { cx: gx, cy: gy, r: 3 }, gate);
  svgEl("text", { x: gx - 6, y: gy + 2, "text-anchor": "end" }, gate).textContent = "AURORA GATE";
}

function renderBuildings() {
  const order = [...buildings].sort((a, b) => (a.x + a.w + a.y + a.h) - (b.x + b.w + b.y + b.h));

  order.forEach(b => {
    const color = getCategoryColor(b.category);

    const shadow = svgEl("polygon", { class: "shadow" }, layers.shadows);

    const g = svgEl("g", { class: "building", "data-id": b.id }, layers.buildings);
    g.style.setProperty("--c", color);
    const left = svgEl("polygon", { class: "left" }, g);
    const right = svgEl("polygon", { class: "right" }, g);
    const ao = svgEl("polyline", { class: "ao" }, g);
    const top = svgEl("polygon", { class: "top" }, g);
    const label = svgEl("text", {}, g);
    label.textContent = b.id;

    let tag = null;
    if (TAGGED.includes(b.id)) {
      tag = svgEl("g", { class: "tag", "data-id": b.id }, layers.tags);
      tag.style.setProperty("--c", color);
      svgEl("line", {}, tag);
      svgEl("rect", { rx: 3 }, tag);
      svgEl("text", {}, tag).textContent = b.id;
      label.style.display = "none";
    }

    b.parts = { g, shadow, left, right, ao, top, label, tag };
    drawBuilding(b);

    g.addEventListener("click", () => { if (!moved) showBuildingInfo(b.id, true); });
    g.addEventListener("mouseover", e => highlightBuilding(b.id, true, e));
    g.addEventListener("mousemove", moveTooltip);
    g.addEventListener("mouseout", () => highlightBuilding(b.id, false));
  });
}

function drawBuilding(b) {
  const { x, y, w, h } = b;
  const z = b.z * heightScale;
  const p = b.parts;

  p.left.setAttribute("points", pts([[x, y + h, 0], [x + w, y + h, 0], [x + w, y + h, z], [x, y + h, z]]));
  p.right.setAttribute("points", pts([[x + w, y, 0], [x + w, y + h, 0], [x + w, y + h, z], [x + w, y, z]]));
  p.top.setAttribute("points", pts([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]]));
  p.ao.setAttribute("points", pts([[x, y + h, 0], [x + w, y + h, 0], [x + w, y, 0]]));

  const s = z * 0.6;
  p.shadow.setAttribute("points", pts([
    [x, y + h], [x + w, y + h], [x + w, y], [x + w - s, y - s], [x - s, y - s], [x - s, y + h - s]
  ]));

  const [cx, cy] = iso(x + w / 2, y + h / 2, z);
  p.label.setAttribute("x", cx);
  p.label.setAttribute("y", cy);

  if (p.tag) {
    const lift = 22;
    const [line, rect, text] = p.tag.children;
    const width = b.id.length * 4.4 + 8;
    line.setAttribute("x1", cx); line.setAttribute("y1", cy);
    line.setAttribute("x2", cx); line.setAttribute("y2", cy - lift + 5);
    rect.setAttribute("x", cx - width / 2); rect.setAttribute("y", cy - lift - 5);
    rect.setAttribute("width", width); rect.setAttribute("height", 10);
    text.setAttribute("x", cx); text.setAttribute("y", cy - lift);
  }
}

function drawAllBuildings() {
  buildings.forEach(drawBuilding);
}

function renderCategories() {
  categories.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "pill" + (c.id === "all" ? " active" : "");
    btn.textContent = c.label;
    btn.dataset.id = c.id;
    btn.style.setProperty("--c", c.color);
    btn.addEventListener("click", () => selectCategory(c.id));
    nav.appendChild(btn);
  });
}

function getBuilding(id) {
  return buildings.find(b => b.id.toLowerCase() === id.toLowerCase());
}
function getCategoryColor(id) {
  const c = categories.find(c => c.id === id);
  return c ? c.color : "#F2B705";
}
function getCategoryLabel(id) {
  const c = categories.find(c => c.id === id);
  return c ? c.label : id;
}

function splitOffice(text) {
  const m = text.match(/^(.*?)\s*\((\d+)(?:st|nd|rd|th) floor\)$/i);
  return m ? { name: m[1], floor: Number(m[2]) } : { name: text, floor: null };
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function decodeRoomCode(text) {
  const m = text.replace(/\s/g, "").match(/^q-?(\d)(\d)(\d{2})$/i);
  if (!m) return null;
  return { code: `Q-${m[1]}${m[2]}${m[3]}`, building: "B" + m[1], floor: Number(m[2]), room: m[3] };
}

function selectCategory(id) {
  activeCategory = id;
  nav.querySelectorAll(".pill").forEach(p => {
    p.classList.toggle("active", p.dataset.id === id);
    p.classList.remove("pop");
  });
  applyFilters();

  if (id === "all") {
    showMessage("");
    animateView({ ...defaultView });
    return;
  }

  const btn = nav.querySelector(`[data-id="${id}"]`);
  void btn.offsetWidth;
  btn.classList.add("pop");

  const matches = buildings.filter(b => b.category === id);
  showMessage(`${matches.length} place(s) under ${getCategoryLabel(id)} · others are dimmed`);
  closeDrawer();
  zoomToGroup(matches);
  matches.forEach(b => pulseBuilding(b.id));
}

function applyFilters() {
  buildings.forEach(b => {
    const show = activeCategory === "all" || b.category === activeCategory;
    b.parts.g.classList.toggle("dim", !show);
    b.parts.g.classList.toggle("match", activeCategory !== "all" && show);
    if (b.parts.tag) b.parts.tag.classList.toggle("dim", !show);
  });
}

function showBuildingInfo(id, zoom = false) {
  const b = getBuilding(id);
  selectedId = b.id;
  clearRoute();

  drawer.style.setProperty("--c", getCategoryColor(b.category));
  document.getElementById("drawerTag").textContent = getCategoryLabel(b.category);
  document.getElementById("drawerId").textContent = b.id;
  document.getElementById("drawerName").textContent = b.name;
  document.getElementById("drawerDesc").textContent = b.desc;
  document.getElementById("drawerFloors").innerHTML = buildFloorDirectory(b);
  drawer.classList.add("open");
  svg.parentElement.classList.add("drawer-open");

  buildings.forEach(o => o.parts.g.classList.toggle("selected", o.id === b.id));
  if (zoom) focusOn(b);
}

function buildFloorDirectory(b) {
  const items = [...b.offices, ...b.rooms];
  if (!items.length) return `<p class="no-data">No offices listed yet.</p>`;

  const floors = {};
  items.forEach(text => {
    const { name, floor } = splitOffice(text);
    const key = floor ? `${ordinal(floor)} floor` : "Other";
    (floors[key] = floors[key] || []).push(name);
  });

  return Object.keys(floors).sort().map(key => `
    <div class="floor">
      <div class="floor-name">${key.toUpperCase()}</div>
      <ul>${floors[key].map(n => `<li>${n}</li>`).join("")}</ul>
    </div>`).join("");
}

function closeDrawer() {
  drawer.classList.remove("open");
  svg.parentElement.classList.remove("drawer-open");
  selectedId = null;
  clearRoute();
  buildings.forEach(b => b.parts.g.classList.remove("selected"));
}

function highlightBuilding(id, on, event) {
  const b = getBuilding(id);
  b.parts.g.classList.toggle("hover", on);
  if (on && event) {
    tooltip.textContent = b.name;
    tooltip.style.opacity = 1;
    moveTooltip(event);
  } else {
    tooltip.style.opacity = 0;
  }
}

function moveTooltip(e) {
  const box = svg.parentElement.getBoundingClientRect();
  tooltip.style.left = e.clientX - box.left + 14 + "px";
  tooltip.style.top = e.clientY - box.top + 14 + "px";
}

function blinkBuilding(id) {
  const shape = getBuilding(id).parts.g;
  shape.classList.remove("blink");
  void shape.getBBox();
  shape.classList.add("blink");
}

function pulseBuilding(id) {
  const shape = getBuilding(id).parts.g;
  shape.classList.remove("pulse");
  void shape.getBBox();
  shape.classList.add("pulse");
}

function showMessage(text, seconds = 4) {
  clearTimeout(messageTimer);
  message.textContent = text;
  message.classList.toggle("show", !!text);
  if (text) messageTimer = setTimeout(() => message.classList.remove("show"), seconds * 1000);
}

function getSuggestions(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results = [];

  const code = decodeRoomCode(q);
  if (code) {
    const b = getBuilding(code.building);
    results.push(b
      ? { label: code.code, sub: `${b.id} · ${ordinal(code.floor)} floor · Room ${code.room}`, id: b.id, code }
      : { label: code.code, sub: `No Building ${code.building.slice(1)} on the map`, id: null });
  }

  buildings.forEach(b => {
    if (b.id.toLowerCase().includes(q) || b.name.toLowerCase().includes(q)) {
      results.push({ label: b.name, sub: b.id, id: b.id });
    }
  });

  buildings.forEach(b => {
    [...b.offices, ...b.rooms].forEach(text => {
      const { name, floor } = splitOffice(text);
      if (name.toLowerCase().includes(q)) {
        results.push({ label: name, sub: `${b.id}${floor ? " · " + ordinal(floor) + " floor" : ""}`, id: b.id, office: name });
      }
    });
  });

  return results.slice(0, 7);
}

function renderSuggestions() {
  suggestions = getSuggestions(searchInput.value);
  activeSuggestion = suggestions.length ? 0 : -1;
  suggestionBox.innerHTML = "";

  if (!searchInput.value.trim()) {
    suggestionBox.classList.remove("open");
    return;
  }

  if (!suggestions.length) {
    suggestionBox.innerHTML = `<li class="empty">No matches. Try B5, Architecture or Q-9101.</li>`;
  }

  suggestions.forEach((s, i) => {
    const li = document.createElement("li");
    const color = s.id ? getCategoryColor(getBuilding(s.id).category) : "#666";
    li.style.setProperty("--c", color);
    li.innerHTML = `<span class="dot"></span><span>${s.label}</span><span class="sub mono">${s.sub}</span>`;
    if (i === activeSuggestion) li.classList.add("active");

    li.addEventListener("mouseover", () => setActiveSuggestion(i));
    li.addEventListener("mousedown", e => { e.preventDefault(); chooseSuggestion(i); });
    suggestionBox.appendChild(li);
  });

  suggestionBox.classList.add("open");
  previewSuggestion();
}

function setActiveSuggestion(i) {
  activeSuggestion = i;
  [...suggestionBox.children].forEach((li, n) => li.classList.toggle("active", n === i));
  previewSuggestion();
}

function previewSuggestion() {
  buildings.forEach(b => b.parts.g.classList.remove("hover"));
  const s = suggestions[activeSuggestion];
  if (s && s.id) getBuilding(s.id).parts.g.classList.add("hover");
}

function chooseSuggestion(i) {
  const s = suggestions[i];
  if (!s || !s.id) return;
  const b = getBuilding(s.id);

  if (s.code) showMessage(`${s.code.code}: ${b.name}, ${ordinal(s.code.floor)} floor, Room ${s.code.room}`, 6);
  else if (s.office) showMessage(`${s.office} is in ${b.name}`, 6);
  else showMessage(b.name);

  searchInput.value = s.code ? s.code.code : s.label;
  closeSuggestions();
  searchInput.blur();
  showBuildingInfo(b.id, true);
  blinkBuilding(b.id);
}

function closeSuggestions() {
  suggestionBox.classList.remove("open");
  buildings.forEach(b => b.parts.g.classList.remove("hover"));
}

function handleSearchKeys(e) {
  if (!suggestions.length) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    setActiveSuggestion((activeSuggestion + 1) % suggestions.length);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    setActiveSuggestion((activeSuggestion - 1 + suggestions.length) % suggestions.length);
  } else if (e.key === "Escape") {
    closeSuggestions();
  }
}

function handleSearchSubmit(e) {
  e.preventDefault();
  if (activeSuggestion >= 0) chooseSuggestion(activeSuggestion);
  else showMessage("No matches. Try B5, Architecture or Q-9101.");
}

function buildWalkGraph() {
  const nodes = new Map();
  const key = p => p.join(",");
  const link = (a, b) => {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    [[a, b], [b, a]].forEach(([p, q]) => {
      if (!nodes.has(key(p))) nodes.set(key(p), { p, edges: [] });
      nodes.get(key(p)).edges.push({ to: key(q), d });
    });
  };
  WALKWAYS.forEach(line => line.slice(1).forEach((p, i) => link(line[i], p)));
  return nodes;
}

function shortestPath(nodes, startKey, endKey) {
  const dist = new Map([[startKey, 0]]);
  const prev = new Map();
  const todo = new Set(nodes.keys());

  while (todo.size) {
    let current = null;
    todo.forEach(k => {
      if (dist.has(k) && (current === null || dist.get(k) < dist.get(current))) current = k;
    });
    if (current === null || current === endKey) break;
    todo.delete(current);
    nodes.get(current).edges.forEach(({ to, d }) => {
      const alt = dist.get(current) + d;
      if (!dist.has(to) || alt < dist.get(to)) { dist.set(to, alt); prev.set(to, current); }
    });
  }

  const path = [endKey];
  while (prev.has(path[0])) path.unshift(prev.get(path[0]));
  return path.map(k => nodes.get(k).p);
}

function showDirections() {
  if (!selectedId) return;
  const b = getBuilding(selectedId);
  const nodes = buildWalkGraph();
  const center = [b.x + b.w / 2, b.y + b.h / 2];

  let nearest = null;
  nodes.forEach((n, k) => {
    const d = Math.hypot(n.p[0] - center[0], n.p[1] - center[1]);
    if (!nearest || d < nearest.d) nearest = { k, d };
  });

  const path = shortestPath(nodes, GATE.join(","), nearest.k);
  const door = [
    Math.min(Math.max(path[path.length - 1][0], b.x), b.x + b.w),
    Math.min(Math.max(path[path.length - 1][1], b.y), b.y + b.h)
  ];
  path.push(door);

  clearRoute();
  svgEl("polyline", { class: "route-line", points: pts(path) }, layers.route);
  const [ex, ey] = iso(...door);
  svgEl("circle", { class: "route-end", cx: ex, cy: ey, r: 3 }, layers.route);

  let units = 0;
  path.slice(1).forEach((p, i) => { units += Math.hypot(p[0] - path[i][0], p[1] - path[i][1]); });
  const meters = Math.round(units * 0.5 / 5) * 5;
  document.getElementById("routeInfo").textContent = `About ${meters} m walk from Aurora Gate (estimate).`;

  const screen = path.map(p => iso(...p));
  fitBox(screen, 60);
}

function clearRoute() {
  layers.route.innerHTML = "";
  document.getElementById("routeInfo").textContent = "";
}

function clampView(v) {
  const ratio = defaultView.h / defaultView.w;
  v.w = Math.min(Math.max(v.w, 120), defaultView.w * 1.3);
  v.h = v.w * ratio;
  const slackX = defaultView.w * 0.3, slackY = defaultView.h * 0.6;
  v.x = Math.min(Math.max(v.x, defaultView.x - slackX), defaultView.x + defaultView.w + slackX - v.w);
  v.y = Math.min(Math.max(v.y, defaultView.y - slackY), defaultView.y + defaultView.h + slackY - v.h);
  return v;
}

function updateView() {
  clampView(view);
  svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
}

let animationId = null;
function animateView(target, duration = 450) {
  cancelAnimationFrame(animationId);
  const from = { ...view };
  const to = clampView({ ...target });
  const start = performance.now();

  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    ["x", "y", "w", "h"].forEach(k => { view[k] = from[k] + (to[k] - from[k]) * ease; });
    updateView();
    if (t < 1) animationId = requestAnimationFrame(step);
  }
  animationId = requestAnimationFrame(step);
}

function toMapPoint(clientX, clientY) {
  const p = svg.createSVGPoint();
  p.x = clientX;
  p.y = clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

function zoomMap(factor, cx = view.x + view.w / 2, cy = view.y + view.h / 2, animate = true) {
  const newW = Math.min(Math.max(view.w * factor, 120), defaultView.w * 1.3);
  const newH = newW * (defaultView.h / defaultView.w);
  const target = {
    x: cx - (cx - view.x) * (newW / view.w),
    y: cy - (cy - view.y) * (newH / view.h),
    w: newW,
    h: newH
  };
  if (animate) animateView(target, 300);
  else { Object.assign(view, target); updateView(); }
}

function fitBox(points, pad = 20, duration = 600) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad;
  const minY = Math.min(...ys) - pad, maxY = Math.max(...ys) + pad;
  const ratio = defaultView.h / defaultView.w;
  const w = Math.max(maxX - minX, (maxY - minY) / ratio, 240);
  const h = w * ratio;
  animateView({ x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h }, duration);
}

function zoomToGroup(list) {
  const corners = list.flatMap(b => [
    iso(b.x, b.y, b.z * heightScale), iso(b.x + b.w, b.y, b.z * heightScale),
    iso(b.x, b.y + b.h), iso(b.x + b.w, b.y + b.h)
  ]);
  fitBox(corners, 20);
}

function focusOn(b) {
  const w = 300;
  const h = w * (defaultView.h / defaultView.w);
  const [cx, cy] = iso(b.x + b.w / 2, b.y + b.h / 2, b.z * heightScale);
  const sheetOpen = window.innerWidth <= 700 && drawer.classList.contains("open");
  const box = svg.getBoundingClientRect();
  const unitsPerPx = Math.max(w / box.width, h / box.height);
  const shift = sheetOpen ? box.height * 0.25 * unitsPerPx : 0;
  animateView({ x: cx - w / 2, y: cy - h / 2 + 10 + shift, w, h });
}

function toggle3D() {
  const btn = document.getElementById("toggle3d");
  const from = heightScale;
  const to = heightScale > 0.5 ? 0 : 1;
  btn.textContent = to ? "2D" : "3D";
  btn.title = to ? "Switch to 2D" : "Switch to 3D";
  const start = performance.now();

  function step(now) {
    const t = Math.min((now - start) / 500, 1);
    const ease = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    heightScale = from + (to - from) * ease;
    drawAllBuildings();
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function resetMap() {
  searchInput.value = "";
  closeSuggestions();
  closeDrawer();
  selectCategory("all");
  animateView({ ...defaultView });
}

let dragging = false;
let moved = false;
let dragStart = null;

function startDrag(e) {
  cancelAnimationFrame(animationId);
  dragging = true;
  moved = false;
  dragStart = { x: e.clientX, y: e.clientY };
  svg.classList.add("dragging");
}

function dragMap(e) {
  if (!dragging) return;
  if (!moved && Math.abs(e.clientX - dragStart.x) + Math.abs(e.clientY - dragStart.y) < 4) return;
  moved = true;
  const a = toMapPoint(dragStart.x, dragStart.y);
  const b = toMapPoint(e.clientX, e.clientY);
  view.x -= b.x - a.x;
  view.y -= b.y - a.y;
  dragStart = { x: e.clientX, y: e.clientY };
  updateView();
}

function stopDrag() {
  dragging = false;
  svg.classList.remove("dragging");
}

document.getElementById("zoomIn").addEventListener("click", () => zoomMap(0.75));
document.getElementById("zoomOut").addEventListener("click", () => zoomMap(1.33));
document.getElementById("toggle3d").addEventListener("click", toggle3D);
document.getElementById("reset").addEventListener("click", resetMap);

document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
document.getElementById("directionsBtn").addEventListener("click", showDirections);
document.getElementById("focusBtn").addEventListener("click", () => selectedId && focusOn(getBuilding(selectedId)));

searchInput.addEventListener("input", renderSuggestions);
searchInput.addEventListener("focus", renderSuggestions);
searchInput.addEventListener("blur", () => setTimeout(closeSuggestions, 100));
searchInput.addEventListener("keydown", handleSearchKeys);
searchForm.addEventListener("submit", handleSearchSubmit);

svg.addEventListener("wheel", e => {
  e.preventDefault();
  const p = toMapPoint(e.clientX, e.clientY);
  zoomMap(e.deltaY < 0 ? 0.9 : 1.1, p.x, p.y, false);
}, { passive: false });

svg.addEventListener("pointerdown", startDrag);
window.addEventListener("pointermove", dragMap);
window.addEventListener("pointerup", stopDrag);

const pointers = new Map();
let pinchDistance = 0;
svg.addEventListener("pointerdown", e => pointers.set(e.pointerId, e));
svg.addEventListener("pointermove", e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, e);
  if (pointers.size === 2) {
    dragging = false;
    const [p1, p2] = [...pointers.values()];
    const dist = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);
    if (pinchDistance) {
      const mid = toMapPoint((p1.clientX + p2.clientX) / 2, (p1.clientY + p2.clientY) / 2);
      zoomMap(pinchDistance / dist, mid.x, mid.y, false);
    }
    pinchDistance = dist;
  }
});
["pointerup", "pointercancel"].forEach(type =>
  window.addEventListener(type, e => { pointers.delete(e.pointerId); pinchDistance = 0; })
);

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.activeElement !== searchInput) closeDrawer();
});

renderDefs();
renderCategories();
renderGrid();
renderGround();
renderBuildings();
updateView();
