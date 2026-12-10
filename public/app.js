 
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const services = [
  { id: "produce", num: "01", icon: "🥬", title: "Direct produce sales", short: "Sell crops directly to customers without unnecessary middle steps.", subtitle: "A simpler route from your field to someone’s table.", banner: "List fresh harvests, share quality and quantity, and connect with buyers near you." },
  { id: "equipment", num: "02", icon: "🚜", title: "Equipment rental", short: "Find tractors, harvesters and farm tools when you need them.", subtitle: "The right machine for the right day.", banner: "Explore equipment available for hourly or daily rental, or post equipment you own." },
  { id: "irrigation", num: "03", icon: "💧", title: "Smart irrigation", short: "Plan watering around soil moisture, crop stage and local conditions.", subtitle: "Use water thoughtfully. Plan every irrigation.", banner: "Enter your field details to get a basic irrigation planning suggestion. This is a guide, not an automatic IoT system." },
  { id: "prices", num: "04", icon: "📈", title: "Crop price insights", short: "Compare example market prices and understand price movement.", subtitle: "Make your market research easier.", banner: "Compare indicative reference prices by crop and market. Connect an official price feed before using this for a sale decision." },
  { id: "health", num: "05", icon: "🌿", title: "Crop health guide", short: "Keep crop photos and observations together for follow-up.", subtitle: "Observe early. Record clearly. Get reliable advice.", banner: "Upload a crop photo to keep a visual record and note symptoms. This page does not diagnose disease." },
  { id: "logistics", num: "06", icon: "🚚", title: "Storage & transport", short: "Organise storage and transport enquiries in one place.", subtitle: "Protect the harvest after it leaves the field.", banner: "Share your crop, quantity, pickup point and storage needs to prepare a service request." },
  { id: "waste", num: "07", icon: "♻️", title: "Waste to value", short: "Turn suitable farm residues into useful resources.", subtitle: "Give agricultural leftovers another purpose.", banner: "Discover composting and reuse ideas, or list available crop residue for interested local users." },
  { id: "inputs", num: "08", icon: "🧺", title: "Farm marketplace", short: "Browse seeds, tools, irrigation supplies and other farm essentials.", subtitle: "Find the supplies that support your next season.", banner: "Explore farm-input listings or add a product to the shared marketplace." }
];

const demoListings = [
  { id:"p1", type:"produce", title:"Fresh tomatoes", category:"Vegetables", price:24, unit:"kg", quantity:"300 kg available", location:"Guntur, Andhra Pradesh", owner:"Ravi Farms", emoji:"🍅", tone:"orange", desc:"Freshly harvested, sorted grade-A tomatoes." },
  { id:"p2", type:"produce", title:"Premium basmati rice", category:"Grains", price:58, unit:"kg", quantity:"1.2 tonnes", location:"West Godavari, AP", owner:"Green Valley Farm", emoji:"🌾", tone:"", desc:"Aromatic paddy, properly dried and packed." },
  { id:"p3", type:"produce", title:"Organic turmeric", category:"Spices", price:92, unit:"kg", quantity:"180 kg available", location:"Nizamabad, Telangana", owner:"Siri Naturals", emoji:"🫚", tone:"orange", desc:"Sun-dried turmeric fingers from this season." },
  { id:"e1", type:"equipment", title:"45 HP tractor", category:"Tractor", price:750, unit:"hour", quantity:"Available this week", location:"Vijayawada, AP", owner:"Sai Equipment", emoji:"🚜", tone:"", desc:"Operator can be arranged. Minimum booking applies." },
  { id:"e2", type:"equipment", title:"Power tiller", category:"Land preparation", price:500, unit:"day", quantity:"Available tomorrow", location:"Tenali, AP", owner:"FarmTech Rentals", emoji:"⚙️", tone:"blue", desc:"Suitable for small and medium-size plots." },
  { id:"e3", type:"equipment", title:"Paddy transplanter", category:"Planting", price:1800, unit:"day", quantity:"Booking required", location:"Eluru, AP", owner:"Krishna Machinery", emoji:"🌱", tone:"", desc:"Ask owner to confirm field suitability." },
  { id:"w1", type:"waste", title:"Rice straw bales", category:"Crop residue", price:3, unit:"kg", quantity:"2 tonnes", location:"West Godavari, AP", owner:"Lakshmi Fields", emoji:"🌾", tone:"", desc:"Baled residue for composting or approved reuse." },
  { id:"w2", type:"waste", title:"Groundnut shells", category:"Agri by-product", price:5, unit:"kg", quantity:"600 kg", location:"Anantapur, AP", owner:"Mitra Farms", emoji:"🥜", tone:"orange", desc:"Dry shells, suitable for exploring reuse options." },
  { id:"i1", type:"input", title:"Drip irrigation starter kit", category:"Irrigation", price:2400, unit:"kit", quantity:"10 kits listed", location:"Online seller", owner:"AquaGrow Store", emoji:"💧", tone:"blue", desc:"Starter kit; check crop and field compatibility first." },
  { id:"i2", type:"input", title:"Vegetable seed collection", category:"Seeds", price:480, unit:"pack", quantity:"25 packs", location:"Guntur, AP", owner:"Seed Basket", emoji:"🌱", tone:"", desc:"Ask seller for variety, lot and expiry details." },
  { id:"i3", type:"input", title:"Hand tool set", category:"Tools", price:950, unit:"set", quantity:"In stock", location:"Vijayawada, AP", owner:"Farm Essentials", emoji:"🧰", tone:"orange", desc:"Basic hand tools for routine field work." }
];

let currentPage = "dashboard";
let listings = loadListings();
let cropPhotoUrl = "";
let latestIrrigationText = "";

function loadListings() {
  try {
    const stored = JSON.parse(localStorage.getItem("agriConnectListings") || "null");
    return Array.isArray(stored) ? stored : [...demoListings];
  } catch { return [...demoListings]; }
}
function saveListings() {
  localStorage.setItem("agriConnectListings", JSON.stringify(listings));
}
function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function toast(message, error = false) {
  const node = document.createElement("div");
  node.className = "toast" + (error ? " error" : "");
  node.textContent = message;
  $("#toastRegion").appendChild(node);
  setTimeout(() => node.remove(), 3400);
}
function navTo(page) {
  if (page !== "dashboard" && !services.some(s => s.id === page)) page = "dashboard";
  currentPage = page;
  $$(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.page === page));
  const service = services.find(s => s.id === page);
  $("#crumbText").textContent = service ? service.title : "Home overview";
  $("#sidebar").classList.remove("open");
  renderPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function nextBlock(id) {
  const index = services.findIndex(s => s.id === id);
  const next = services[(index + 1) % services.length];
  return `<div class="next-service"><div><small>NEXT SERVICE · ${next.num} / 08</small><b>${next.icon} ${next.title}</b></div><button class="btn btn-primary" data-page="${next.id}">Continue to next service <span>→</span></button></div>`;
}
function pageHeader(kicker, title, subtitle, action = "") {
  return `<div class="page-head"><div><div class="eyebrow">${kicker}</div><h1 class="page-title">${title}</h1><p class="page-subtitle">${subtitle}</p></div>${action ? `<div class="head-actions">${action}</div>` : ""}</div>`;
}
function banner(icon, title, text) {
  return `<div class="page-banner"><div><strong>${title}</strong><p>${text}</p></div><div class="banner-icon">${icon}</div></div>`;
}
function listingCard(item) {
  return `<article class="card listing-card">
    <div class="listing-visual ${escapeHtml(item.tone || "")}"><span>${escapeHtml(item.emoji || "🌱")}</span><label class="listing-badge">${escapeHtml(item.category || item.type)}</label></div>
    <div class="listing-body"><div class="listing-meta"><span>By ${escapeHtml(item.owner || "Community member")}</span><span>● Demo listing</span></div>
      <h3>${escapeHtml(item.title)}</h3><p class="listing-description">${escapeHtml(item.desc || item.description || "")}</p>
      <div class="listing-footer"><div><div class="listing-price">${money(item.price)} <small>/ ${escapeHtml(item.unit || "unit")}</small></div><div class="listing-location">⌖ ${escapeHtml(item.location || "Location not added")}</div></div>
      <button class="btn btn-light btn-small" data-action="enquire" data-title="${escapeHtml(item.title)}">Enquire ↗</button></div>
    </div></article>`;
}
function renderDashboard() {
  return `${pageHeader("YOUR AGRICULTURE SPACE", "One app. Eight ways to grow.", "Everything your farm needs, brought together in one connected place. Choose a service to get started.", `<button class="btn btn-light" data-action="show-how">How it works ↗</button>`)}
    <section class="hero">
      <div class="hero-copy"><div class="eyebrow">WELCOME TO AGRI CONNECT</div><h1>Grow smarter.<br>Connect better.</h1><p>From selling your harvest to finding equipment, planning water use and reducing waste — explore all eight services from one place.</p><button class="btn btn-lime" data-page="produce">Explore services <span>→</span></button></div>
      <div class="hero-art" aria-hidden="true"><div class="sun"></div><div class="field-art"></div></div>
    </section>
    <div class="quick-stats">
      <div class="card stat-card"><div class="stat-icon">◈</div><div><div class="stat-label">Services in one place</div><div class="stat-value">08</div><div class="stat-note">All connected</div></div></div>
      <div class="card stat-card"><div class="stat-icon gold">♧</div><div><div class="stat-label">Sample listings</div><div class="stat-value">${listings.length}</div><div class="stat-note">Demo marketplace data</div></div></div>
      <div class="card stat-card"><div class="stat-icon blue">⌖</div><div><div class="stat-label">Regional focus</div><div class="stat-value">India</div><div class="stat-note">Location can be updated</div></div></div>
      <div class="card stat-card"><div class="stat-icon purple">✳</div><div><div class="stat-label">Platform version</div><div class="stat-value">2.0</div><div class="stat-note">Responsive web app</div></div></div>
    </div>
    <div class="section-head"><div><h2 class="section-title">Explore all 8 services</h2><p class="section-desc">Each option opens its own dedicated workspace with tools and actions.</p></div><span class="eyebrow">01 — 08</span></div>
    <section class="service-grid">${services.map(s => `<article class="card service-card" data-page="${s.id}" tabindex="0" role="button" aria-label="Open ${s.title}">
      <div class="service-top"><div class="service-icon">${s.icon}</div><span class="service-num">${s.num}</span></div><h3>${s.title}</h3><p>${s.short}</p><div class="service-link"><span>Open service</span><span>↗</span></div></article>`).join("")}</section>
    <section class="overview-bottom">
      <div class="card card-pad"><div class="section-head"><div><h2 class="section-title">Your next steps</h2><p class="section-desc">A simple way to start using the platform.</p></div></div><div class="activity-list">
        <div class="activity-row"><span class="activity-bullet">01</span><div><b>Choose the service you need</b><small>Open any of the eight sections from the left menu.</small></div></div>
        <div class="activity-row"><span class="activity-bullet">02</span><div><b>Explore or add information</b><small>Try the forms using the demo data.</small></div></div>
        <div class="activity-row"><span class="activity-bullet">03</span><div><b>Connect the database when ready</b><small>MongoDB is optional for this local demo experience.</small></div></div>
      </div></div>
      <div class="tip-box"><div class="tip-symbol">🌱</div><strong>A helpful reminder</strong><p>Some features currently use sample information. Live market rates, disease diagnosis, sensor automation and real bookings require trusted external integrations.</p><button class="btn btn-light btn-small" data-page="prices">View price insights →</button></div>
    </section>`;
}

function renderProduce() {
  const items = listings.filter(x => x.type === "produce");
  return `${pageHeader("SERVICE 01 / 08", "Sell your produce", "Connect your harvest with buyers. Create a clear listing with crop, quantity, price and collection location.", `<button class="btn btn-primary" data-action="open-listing" data-type="produce">＋ Add produce listing</button>`)}
    ${banner("🥬","A better path from farm to customer","Show what is ready for sale and make it easier for buyers to contact you. Confirm quality, price and delivery terms directly before any transaction.")}
    <div class="toolbar"><input class="field" id="produceSearch" placeholder="Search crop or location…" aria-label="Search produce"><div class="chip-row"><button class="chip active" data-filter="all" data-group="produce">All produce</button><button class="chip" data-filter="Vegetables" data-group="produce">Vegetables</button><button class="chip" data-filter="Grains" data-group="produce">Grains</button><button class="chip" data-filter="Spices" data-group="produce">Spices</button></div></div>
    <div class="section-head"><div><h2 class="section-title">Fresh from the community</h2><p class="section-desc">Demo listings — replace with real seller information when publishing.</p></div><span class="eyebrow">${items.length} LISTINGS</span></div>
    <div class="product-grid" id="produceGrid">${items.map(listingCard).join("") || `<div class="empty-state">No produce listings yet.</div>`}</div>
    ${nextBlock("produce")}`;
}

function renderEquipment() {
  const items = listings.filter(x => x.type === "equipment");
  return `${pageHeader("SERVICE 02 / 08","Rent farm equipment","Find equipment for land preparation, planting and harvest — without needing to purchase every machine.",`<button class="btn btn-primary" data-action="open-listing" data-type="equipment">＋ List your equipment</button>`)}
    ${banner("🚜","Book equipment for the work ahead","Compare the equipment type, rental rate, availability and location. Confirm operator, fuel, transport, deposit and safety arrangements with the owner before booking.")}
    <div class="grid grid-3" style="margin-bottom:18px">
      <div class="card metric"><small>TRACTORS & TILLERS</small><strong>02</strong><span>Demo equipment types</span></div>
      <div class="card metric"><small>PLANTING & HARVEST</small><strong>01</strong><span>Demo equipment type</span></div>
      <div class="card metric"><small>BOOKING STYLE</small><strong>Hourly / Daily</strong><span>Agree directly with owner</span></div>
    </div>
    <div class="section-head"><div><h2 class="section-title">Equipment near the community</h2><p class="section-desc">Demo rates only; availability is not live-confirmed.</p></div></div>
    <div class="product-grid">${items.map(listingCard).join("")}</div>
    <div class="notice" style="margin-top:16px">Before using equipment, agree on operator responsibility, machine condition, transport, insurance or damage terms, and safe use instructions.</div>
    ${nextBlock("equipment")}`;
}

function renderIrrigation() {
  return `${pageHeader("SERVICE 03 / 08","Smart irrigation planner","Create a simple field watering plan using your crop stage and your own soil-moisture observation.")}
    ${banner("💧","Water planning starts with field observations","This planner gives a basic educational suggestion from manually entered details. It is not connected to soil sensors, weather feeds or an irrigation controller.")}
    <div class="two-col">
      <form class="card form-card" id="irrigationForm"><div class="section-head"><div><h2 class="section-title">Your field details</h2><p class="section-desc">Complete the fields to generate a planning note.</p></div><span class="eyebrow">FIELD INPUT</span></div>
        <div class="form-grid">
          <div class="form-group"><label for="cropType">Crop</label><select class="field" id="cropType" required><option value="">Select crop</option><option>Rice / Paddy</option><option>Maize</option><option>Groundnut</option><option>Cotton</option><option>Vegetables</option><option>Other</option></select></div>
          <div class="form-group"><label for="cropStage">Crop stage</label><select class="field" id="cropStage" required><option value="">Select stage</option><option>Early growth</option><option>Vegetative growth</option><option>Flowering</option><option>Grain / fruit development</option><option>Near harvest</option></select></div>
          <div class="form-group"><label for="fieldArea">Field area (acres)</label><input class="field" id="fieldArea" type="number" min="0.1" step="0.1" placeholder="e.g. 2.5" required></div>
          <div class="form-group"><label for="soilType">Soil type</label><select class="field" id="soilType"><option>Loamy</option><option>Sandy</option><option>Clay</option><option>Black soil</option><option>Not sure</option></select></div>
          <div class="form-group full"><label for="moisture">How does the topsoil feel?</label><select class="field" id="moisture"><option value="dry">Dry / dusty</option><option value="slightly">Slightly moist</option><option value="moist">Moist</option><option value="wet">Wet / waterlogged</option></select></div>
          <div class="form-group full"><label for="irrigationMethod">Current irrigation method</label><select class="field" id="irrigationMethod"><option>Drip</option><option>Sprinkler</option><option>Furrow</option><option>Flood / basin</option><option>Other</option></select></div>
        </div><div class="form-actions"><button class="btn btn-primary">Create my plan →</button></div>
      </form>
      <div class="card card-pad"><div class="section-head"><div><h2 class="section-title">Your planning note</h2><p class="section-desc">Your result will appear here.</p></div><span class="eyebrow">GUIDANCE</span></div>
        <div id="irrigationResult" class="empty-state"><span>💧</span><b>Ready when you are</b><p>Enter field details and select “Create my plan”.</p></div>
        <div class="notice">Do not rely on this simplified planner alone. Follow local agricultural guidance and check actual soil moisture, rainfall, crop needs and water availability.</div>
      </div>
    </div>${nextBlock("irrigation")}`;
}

function renderPrices() {
  const rows = [
    ["Tomato","Guntur market","₹1,800","₹2,400","↑ 4.2%","up"],
    ["Paddy","Vijayawada market","₹2,050","₹2,180","↑ 1.6%","up"],
    ["Groundnut","Anantapur market","₹5,600","₹5,450","↓ 0.8%","down"],
    ["Turmeric","Nizamabad market","₹7,200","₹7,850","↑ 2.3%","up"],
    ["Maize","Kurnool market","₹2,100","₹2,050","↓ 0.5%","down"]
  ];
  return `${pageHeader("SERVICE 04 / 08","Crop price insights","Compare reference figures and prepare questions before visiting a market.")}
    ${banner("📈","Know what to compare before you sell","Market prices vary with date, grade, quantity and market conditions. The figures below are sample demonstration values, not current verified market rates.")}
    <div class="grid grid-3" style="margin-bottom:17px">
      <div class="card metric"><small>REFERENCE MARKET</small><strong>Andhra Pradesh</strong><span>Example region only</span></div>
      <div class="card metric"><small>COMMODITIES SHOWN</small><strong>05</strong><span>Sample entries</span></div>
      <div class="card metric"><small>DATA STATUS</small><strong style="font-size:18px">Demo only</strong><span>Not a live market feed</span></div>
    </div>
    <div class="card card-pad"><div class="section-head"><div><h2 class="section-title">Market comparison</h2><p class="section-desc">Sample prices in Indian rupees per quintal for interface demonstration.</p></div><select class="field" style="width:auto" id="marketRegion"><option>Andhra Pradesh</option><option>Telangana</option><option>All regions</option></select></div>
      <div class="table-wrap"><table class="price-table"><thead><tr><th>Crop</th><th>Market</th><th>Example min.</th><th>Example max.</th><th>Change</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><b>${r[3]}</b></td><td class="trend-${r[5]}">${r[4]}</td></tr>`).join("")}</tbody></table></div>
    </div>
    <div class="grid grid-2" style="margin-top:16px"><div class="card card-pad"><h2 class="section-title">What affects the price?</h2><div class="info-list" style="margin-top:14px">
      <div class="info-row"><span class="info-check">✓</span><div><b>Quality and grade</b><p>Variety, moisture, size, freshness and grading.</p></div></div>
      <div class="info-row"><span class="info-check">✓</span><div><b>Quantity and timing</b><p>Lot size, arrivals and seasonal demand.</p></div></div>
      <div class="info-row"><span class="info-check">✓</span><div><b>Transport and fees</b><p>Distance, loading, commission and handling costs.</p></div></div>
    </div></div><div class="notice">For real decisions, verify the date, commodity, variety, grade and market on an official source such as the relevant state market portal or AGMARKNET. This demo has no live feed connected.</div></div>
    ${nextBlock("prices")}`;
}

function renderHealth() {
  return `${pageHeader("SERVICE 05 / 08","Crop health guide","Keep a record of crop observations and prepare useful information for an agricultural expert.")}
    ${banner("🌿","A photo can help you keep track of a change","Upload a clear image of the affected plant area and describe what you have noticed. This tool stores a local preview only; it does not identify or diagnose a disease.")}
    <div class="two-col">
      <div class="card card-pad"><div class="section-head"><div><h2 class="section-title">Add a crop observation</h2><p class="section-desc">Choose a photo from your device.</p></div><span class="eyebrow">PHOTO RECORD</span></div>
        <label class="upload-zone" for="cropPhoto"><div class="upload-symbol">⇧</div><b>Drop a crop photo here or browse</b><small>JPG, PNG or WEBP · Keep the image clear and well lit</small><input id="cropPhoto" type="file" accept="image/png,image/jpeg,image/webp" hidden><div id="photoPreview"></div></label>
        <form id="healthForm" style="margin-top:16px"><div class="form-grid">
          <div class="form-group"><label for="healthCrop">Crop name</label><input class="field" id="healthCrop" placeholder="e.g. Tomato" required></div>
          <div class="form-group"><label for="healthDate">Observation date</label><input class="field" id="healthDate" type="date" required></div>
          <div class="form-group full"><label for="healthSymptoms">What did you observe?</label><textarea class="field" id="healthSymptoms" placeholder="Describe visible changes, which part of the plant is affected, and how widespread it is…" required></textarea></div>
        </div><div class="form-actions"><button class="btn btn-primary">Save observation locally →</button></div></form>
      </div>
      <div class="card card-pad"><h2 class="section-title">Prepare for expert advice</h2><p class="section-desc">A useful checklist to take to an agriculture officer or qualified local expert.</p><div class="steps" style="margin-top:18px">
        <div class="step-row"><span class="step-index">1</span><div><b>Take more than one clear photo</b><p>Include the whole plant and a close-up of the affected area.</p></div></div>
        <div class="step-row"><span class="step-index">2</span><div><b>Note when it first appeared</b><p>Record crop age, field section and whether the issue is spreading.</p></div></div>
        <div class="step-row"><span class="step-index">3</span><div><b>Record recent field conditions</b><p>Include irrigation, rainfall and any recent farm-input use.</p></div></div>
        <div class="step-row"><span class="step-index">4</span><div><b>Ask before applying treatment</b><p>Get a verified identification and safe, crop-specific advice before using any pesticide or treatment.</p></div></div>
      </div><div class="notice" style="margin-top:18px">This page does not make a diagnosis or recommend a chemical treatment. Avoid applying products based only on a photo or guess.</div></div>
    </div><div id="healthSaved" class="card card-pad" style="margin-top:16px;display:none"></div>
    ${nextBlock("health")}`;
}

function renderLogistics() {
  return `${pageHeader("SERVICE 06 / 08","Storage & transport","Organise a request for crop storage, cold-chain handling or transport from your farm.")}
    ${banner("🚚","Keep your harvest moving safely","Share the crop, estimated quantity, pickup location and required date. The current version records an enquiry in this browser; it does not dispatch a vehicle or reserve a warehouse.")}
    <div class="two-col">
      <form class="card form-card" id="logisticsForm"><div class="section-head"><div><h2 class="section-title">Create a service enquiry</h2><p class="section-desc">Add enough information for a provider to understand your need.</p></div></div>
        <div class="form-grid">
          <div class="form-group"><label for="logService">Service needed</label><select class="field" id="logService"><option>Crop transport</option><option>Cold storage</option><option>Warehouse storage</option><option>Both storage and transport</option></select></div>
          <div class="form-group"><label for="logCrop">Crop / produce</label><input class="field" id="logCrop" placeholder="e.g. Mango" required></div>
          <div class="form-group"><label for="logQty">Approximate quantity</label><input class="field" id="logQty" placeholder="e.g. 2 tonnes" required></div>
          <div class="form-group"><label for="logDate">Required date</label><input class="field" id="logDate" type="date"></div>
          <div class="form-group full"><label for="logPickup">Pickup location</label><input class="field" id="logPickup" placeholder="Village, mandal, district" required></div>
          <div class="form-group full"><label for="logDestination">Destination / storage location</label><input class="field" id="logDestination" placeholder="Where should the crop go?"></div>
          <div class="form-group full"><label for="logNotes">Additional requirements</label><textarea class="field" id="logNotes" placeholder="Temperature needs, loading help, vehicle type or other details…"></textarea></div>
        </div><div class="form-actions"><button class="btn btn-primary">Save enquiry →</button></div>
      </form>
      <div class="card card-pad"><h2 class="section-title">Before confirming a provider</h2><p class="section-desc">Check these important details.</p><div class="info-list" style="margin-top:17px">
        <div class="info-row"><span class="info-check">✓</span><div><b>Storage conditions</b><p>Confirm temperature, humidity, hygiene and crop suitability.</p></div></div>
        <div class="info-row"><span class="info-check">✓</span><div><b>Transport timing</b><p>Confirm vehicle type, pickup time, route and expected arrival.</p></div></div>
        <div class="info-row"><span class="info-check">✓</span><div><b>Cost breakdown</b><p>Ask about loading, unloading, handling and any extra charges.</p></div></div>
        <div class="info-row"><span class="info-check">✓</span><div><b>Responsibility and proof</b><p>Agree on quantity checks, receipts and responsibility for damage.</p></div></div>
      </div></div>
    </div><div id="logisticsSaved" class="card card-pad" style="margin-top:16px;display:none"></div>
    ${nextBlock("logistics")}`;
}

function renderWaste() {
  const items = listings.filter(x => x.type === "waste");
  const ideas = [
    ["🌱","Compost","Suitable plant residues can be composted with suitable green material and moisture management."],
    ["🪱","Vermicompost","Some crop residues can be used as part of a managed vermicompost process."],
    ["🐄","Animal bedding","Clean, dry residues may have local uses as bedding where suitable."],
    ["🏭","Local processing","Some residues can be collected by approved local processors for further use."]
  ];
  return `${pageHeader("SERVICE 07 / 08","Turn farm waste into value","Discover practical reuse pathways and connect with people interested in suitable agricultural residues.",`<button class="btn btn-primary" data-action="open-listing" data-type="waste">＋ List crop residue</button>`)}
    ${banner("♻️","Waste can become a useful resource","The best option depends on the crop residue, moisture, contamination, local rules and buyer requirements. Never burn or reuse material in a way that creates a safety or environmental risk.")}
    <div class="grid grid-4" style="margin-bottom:19px">${ideas.map(x=>`<div class="card card-pad"><div style="font-size:24px">${x[0]}</div><h3 style="font:750 12px Manrope;margin:11px 0 6px">${x[1]}</h3><p style="font-size:9px;line-height:1.6;color:#8c9991;margin:0">${x[2]}</p></div>`).join("")}</div>
    <div class="section-head"><div><h2 class="section-title">Available residue listings</h2><p class="section-desc">Example listings from the demo marketplace.</p></div></div>
    <div class="product-grid">${items.map(listingCard).join("")}</div>
    ${nextBlock("waste")}`;
}

function renderInputs() {
  const items = listings.filter(x => x.type === "input");
  return `${pageHeader("SERVICE 08 / 08","Farm marketplace","Find farm supplies from seeds and tools to irrigation equipment, or add a product listing.",`<button class="btn btn-primary" data-action="open-listing" data-type="input">＋ Add a product</button>`)}
    ${banner("🧺","Useful supplies, shared in one marketplace","Compare product details, seller information and suitability. Check packaging, expiry, authenticity and instructions before buying agricultural inputs.")}
    <div class="toolbar"><input class="field" id="inputSearch" placeholder="Search seeds, tools, irrigation…" aria-label="Search marketplace"><div class="chip-row"><button class="chip active" data-filter="all" data-group="input">All items</button><button class="chip" data-filter="Seeds" data-group="input">Seeds</button><button class="chip" data-filter="Irrigation" data-group="input">Irrigation</button><button class="chip" data-filter="Tools" data-group="input">Tools</button></div></div>
    <div class="section-head"><div><h2 class="section-title">Marketplace essentials</h2><p class="section-desc">Example products and prices for visual demonstration only.</p></div><span class="eyebrow">${items.length} PRODUCTS</span></div>
    <div class="product-grid" id="inputGrid">${items.map(listingCard).join("")}</div>
    <div class="notice" style="margin-top:16px">Check that seeds and farm inputs are from trusted, authorised sources. Verify labels, batch details, expiry dates and local recommendations.</div>
    ${nextBlock("inputs")}`;
}

function renderPage() {
  const renderers = {
    dashboard: renderDashboard, produce: renderProduce, equipment: renderEquipment,
    irrigation: renderIrrigation, prices: renderPrices, health: renderHealth,
    logistics: renderLogistics, waste: renderWaste, inputs: renderInputs
  };
  $("#pageContent").innerHTML = (renderers[currentPage] || renderDashboard)();
  wirePage();
  if (currentPage === "health") {
    const date = $("#healthDate");
    if (date && !date.value) date.value = new Date().toISOString().slice(0,10);
  }
  checkDbStatus();
}

async function checkDbStatus() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    $("#dbStatus").textContent = data.database === "connected" ? "MongoDB connected" : "Demo mode active";
  } catch {
    $("#dbStatus").textContent = "Local preview mode";
  }
}

function wirePage() {
  if ($("#irrigationForm")) {
    $("#irrigationForm").addEventListener("submit", event => {
      event.preventDefault();
      const crop = $("#cropType").value;
      const stage = $("#cropStage").value;
      const moisture = $("#moisture").value;
      const area = Number($("#fieldArea").value);
      let recommendation = "";
      if (moisture === "wet") recommendation = "The soil is reported as wet. Avoid adding irrigation until you check drainage and confirm the root zone is not waterlogged.";
      else if (moisture === "moist") recommendation = "The soil is reported as moist. Recheck the root zone and crop needs before deciding whether watering is necessary.";
      else if (moisture === "slightly") recommendation = "The soil is slightly moist. Check below the surface and review the crop stage before scheduling a light irrigation.";
      else recommendation = "The surface is reported as dry. Check moisture deeper in the root zone and use local crop guidance to decide whether irrigation is needed.";
      latestIrrigationText = `${crop}, ${stage}, ${area} acres. ${recommendation}`;
      $("#irrigationResult").className = "";
      $("#irrigationResult").innerHTML = `<div class="tip-box"><div class="tip-symbol">🌱</div><strong>Field planning note created</strong><p><b>Crop:</b> ${escapeHtml(crop)}<br><b>Stage:</b> ${escapeHtml(stage)}<br><b>Area:</b> ${area} acres<br><b>Soil:</b> ${escapeHtml($("#soilType").value)}<br><b>Method:</b> ${escapeHtml($("#irrigationMethod").value)}</p><p>${escapeHtml(recommendation)}</p></div><button class="btn btn-light btn-small" id="copyIrrigation" style="margin-top:12px">Copy planning note</button>`;
      $("#copyIrrigation").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(latestIrrigationText); toast("Planning note copied."); }
        catch { toast("Copy is unavailable in this browser."); }
      });
    });
  }

  if ($("#cropPhoto")) {
    $("#cropPhoto").addEventListener("change", event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast("Please choose an image under 5 MB.", true); event.target.value = ""; return; }
      if (cropPhotoUrl) URL.revokeObjectURL(cropPhotoUrl);
      cropPhotoUrl = URL.createObjectURL(file);
      $("#photoPreview").innerHTML = `<img class="preview-img" src="${cropPhotoUrl}" alt="Selected crop photo preview">`;
    });
  }

  if ($("#healthForm")) {
    $("#healthForm").addEventListener("submit", event => {
      event.preventDefault();
      const record = { crop: $("#healthCrop").value, date: $("#healthDate").value, symptoms: $("#healthSymptoms").value };
      const history = JSON.parse(localStorage.getItem("agriHealthNotes") || "[]");
      history.unshift(record);
      localStorage.setItem("agriHealthNotes", JSON.stringify(history.slice(0,10)));
      $("#healthSaved").style.display = "block";
      $("#healthSaved").innerHTML = `<div class="section-head"><h2 class="section-title">Observation saved on this device</h2><span class="eyebrow">LOCAL NOTE</span></div><p style="font-size:10px;color:#7f8d83;line-height:1.7"><b>${escapeHtml(record.crop)}</b> · ${escapeHtml(record.date)}<br>${escapeHtml(record.symptoms)}</p>`;
      event.target.reset();
      $("#photoPreview").innerHTML = "";
      toast("Crop observation saved in this browser.");
    });
  }

  if ($("#logisticsForm")) {
    $("#logisticsForm").addEventListener("submit", event => {
      event.preventDefault();
      const record = {
        service: $("#logService").value, crop: $("#logCrop").value, quantity: $("#logQty").value,
        date: $("#logDate").value, pickup: $("#logPickup").value, destination: $("#logDestination").value,
        notes: $("#logNotes").value, created: new Date().toISOString()
      };
      const requests = JSON.parse(localStorage.getItem("agriLogisticsRequests") || "[]");
      requests.unshift(record);
      localStorage.setItem("agriLogisticsRequests", JSON.stringify(requests.slice(0,20)));
      $("#logisticsSaved").style.display = "block";
      $("#logisticsSaved").innerHTML = `<h2 class="section-title">Enquiry saved on this device ✓</h2><p class="section-desc">${escapeHtml(record.service)} · ${escapeHtml(record.crop)} · ${escapeHtml(record.quantity)} · Pickup: ${escapeHtml(record.pickup)}</p><p class="form-note">This is a local demo record, not a confirmed booking.</p>`;
      event.target.reset();
      toast("Service enquiry saved locally.");
    });
  }

  ["produce","input"].forEach(group => {
    const search = group === "produce" ? $("#produceSearch") : $("#inputSearch");
    const grid = group === "produce" ? $("#produceGrid") : $("#inputGrid");
    if (!search || !grid) return;
    let chosen = "all";
    const paint = () => {
      const type = group === "produce" ? "produce" : "input";
      const q = search.value.toLowerCase();
      const matches = listings.filter(item => item.type === type)
        .filter(item => chosen === "all" || item.category === chosen)
        .filter(item => [item.title,item.location,item.desc,item.owner].join(" ").toLowerCase().includes(q));
      grid.innerHTML = matches.map(listingCard).join("") || `<div class="empty-state"><span>⌕</span><b>No matching items</b><p>Try a different search or category.</p></div>`;
    };
    search.addEventListener("input", paint);
    $$(`[data-group="${group}"]`).forEach(chip => chip.addEventListener("click", () => {
      $$(`[data-group="${group}"]`).forEach(c => c.classList.remove("active"));
      chip.classList.add("active"); chosen = chip.dataset.filter; paint();
    }));
  });
}

function openListingModal(type) {
  const typeName = { produce:"produce", equipment:"equipment", waste:"crop residue", input:"farm product" }[type] || "listing";
  const backdrop = $("#modalBackdrop");
  backdrop.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-head"><h3 id="modalTitle">Add ${typeName}</h3><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div>
    <p>This creates a demo listing saved in this browser. For real user listings, sign-in and MongoDB sync must be enabled.</p>
    <form id="listingForm"><input type="hidden" id="listingType" value="${type}">
      <div class="form-grid">
        <div class="form-group full"><label for="listingTitle">Name / title</label><input class="field" id="listingTitle" required maxlength="100" placeholder="Enter a clear title"></div>
        <div class="form-group"><label for="listingCategory">Category</label><input class="field" id="listingCategory" placeholder="e.g. Vegetables, Seeds"></div>
        <div class="form-group"><label for="listingPrice">Price (₹)</label><input class="field" id="listingPrice" type="number" min="0" step="0.01" required placeholder="0"></div>
        <div class="form-group"><label for="listingUnit">Price per</label><input class="field" id="listingUnit" placeholder="kg, day, pack…"></div>
        <div class="form-group"><label for="listingQuantity">Quantity / availability</label><input class="field" id="listingQuantity" placeholder="e.g. 200 kg"></div>
        <div class="form-group full"><label for="listingLocation">Location</label><input class="field" id="listingLocation" placeholder="Village, district"></div>
        <div class="form-group full"><label for="listingDescription">Description</label><textarea class="field" id="listingDescription" placeholder="Add quality, condition or other useful details…"></textarea></div>
      </div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Cancel</button><button class="btn btn-primary">Save listing</button></div>
    </form></div>`;
  backdrop.classList.add("show"); backdrop.setAttribute("aria-hidden","false");
  $("#listingTitle").focus();
  $("#listingForm").addEventListener("submit", event => {
    event.preventDefault();
    const item = {
      id: "local-" + Date.now(), type, title: $("#listingTitle").value.trim(),
      category: $("#listingCategory").value.trim() || typeName,
      price: Number($("#listingPrice").value) || 0,
      unit: $("#listingUnit").value.trim() || "unit",
      quantity: $("#listingQuantity").value.trim(),
      location: $("#listingLocation").value.trim() || "Location not added",
      desc: $("#listingDescription").value.trim(),
      owner: "You", emoji: type === "produce" ? "🥬" : type === "equipment" ? "🚜" : type === "waste" ? "♻️" : "🧺",
      tone: ""
    };
    listings.unshift(item); saveListings();
    closeModal(); renderPage(); toast("Your listing was added to this browser.");
  });
}
function closeModal() {
  const backdrop = $("#modalBackdrop");
  backdrop.classList.remove("show"); backdrop.setAttribute("aria-hidden","true"); backdrop.innerHTML = "";
}
function enquire(title) {
  showModal("Send an enquiry", `<p>You are viewing <b>${escapeHtml(title)}</b>. This demonstration does not contact a real seller.</p><div class="form-group"><label for="enquiryMessage">Message</label><textarea class="field" id="enquiryMessage" placeholder="Ask about availability, quality, price or delivery…"></textarea></div><div class="form-actions"><button class="btn btn-light" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="send-demo-enquiry">Save demo enquiry</button></div>`);
}
function showModal(title, body) {
  const backdrop = $("#modalBackdrop");
  backdrop.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3>${title}</h3><button class="modal-close" data-action="close-modal">×</button></div>${body}</div>`;
  backdrop.classList.add("show"); backdrop.setAttribute("aria-hidden","false");
}
function globalSearch(value) {
  const q = value.trim().toLowerCase();
  if (!q) return;
  const found = services.find(s => (s.title + " " + s.short).toLowerCase().includes(q));
  if (found) return navTo(found.id);
  const item = listings.find(l => (l.title + " " + l.category + " " + l.location).toLowerCase().includes(q));
  if (item) {
    navTo(item.type === "produce" ? "produce" : item.type === "equipment" ? "equipment" : item.type === "waste" ? "waste" : "inputs");
    toast(`Found in ${item.type} listings: ${item.title}`);
  } else toast("No matching service or sample listing found.", true);
}

document.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { event.preventDefault(); navTo(pageButton.dataset.page); return; }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === "open-listing") openListingModal(actionButton.dataset.type);
  if (action === "close-modal") closeModal();
  if (action === "enquire") enquire(actionButton.dataset.title);
  if (action === "send-demo-enquiry") { closeModal(); toast("Demo enquiry saved locally. No seller was contacted."); }
  if (action === "show-how") showModal("How Agri Connect works", `<p>Agri Connect brings eight agriculture services under one shared experience. Choose any service from the left navigation or the service cards below.</p><div class="service-detail-list">${services.map(s=>`<div class="service-detail"><span>${s.icon}</span><div><b>${s.num} · ${s.title}</b><small>${s.short}</small></div></div>`).join("")}</div>`);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault(); $("#globalSearch").focus();
  }
  const card = event.target.closest && event.target.closest(".service-card");
  if (card && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); navTo(card.dataset.page); }
});
$("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#notifyBtn").addEventListener("click", () => toast("You’re all caught up. Notifications will appear here when connected."));
$("#profileButton")?.addEventListener("click", () => toast("Demo workspace · account sign-in can be enabled with MongoDB."));
$("#globalSearch").addEventListener("keydown", event => { if (event.key === "Enter") globalSearch(event.target.value); });
$("#globalSearch").addEventListener("search", event => { if (!event.target.value) navTo("dashboard"); });
$("#modalBackdrop").addEventListener("click", event => { if (event.target.id === "modalBackdrop") closeModal(); });

navTo("dashboard");
