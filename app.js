const DEFAULT_CROPS = [
  {
    plotId: "PLT-01",
    crop: "Maize",
    variety: "SAMMAZ 15 (Hybrid)",
    areaHa: 4.5,
    plantedDate: "2026-06-15",
    expectedYieldKg: 13500,
    stage: "Harvested"
  },
  {
    plotId: "PLT-02",
    crop: "Soybean",
    variety: "TGx 1951-3F",
    areaHa: 3.0,
    plantedDate: "2026-07-04",
    expectedYieldKg: 5400,
    stage: "Flowering / Maturing"
  },
  {
    plotId: "PLT-03",
    crop: "Tomato",
    variety: "UC82B (Roma)",
    areaHa: 1.5,
    plantedDate: "2026-09-20",
    expectedYieldKg: 9000,
    stage: "Vegetative"
  }
];

const DEFAULT_ACTIVITIES = [
  {
    logId: "ACT-201",
    date: "2026-11-18",
    plotId: "PLT-02",
    cropLabel: "Soybean (TGx 1951-3F)",
    type: "Fertilizer / Care",
    lead: "Musa Bello",
    notes: "Foliar micronutrient spray & pod-set inspection",
    cost: 48000
  },
  {
    logId: "ACT-202",
    date: "2026-11-20",
    plotId: "PLT-03",
    cropLabel: "Tomato (UC82B)",
    type: "Irrigation",
    lead: "Sani Abdullahi",
    notes: "Drip line morning irrigation cycle",
    cost: 22500
  },
  {
    logId: "ACT-203",
    date: "2026-11-21",
    plotId: "PLT-01",
    cropLabel: "Maize (SAMMAZ 15)",
    type: "Harvesting",
    lead: "Field Crew A",
    notes: "Main cob harvest & sun-drying yard transfer",
    cost: 85000
  }
];

const DEFAULT_HARVESTS = [
  {
    batchId: "HRV-901",
    date: "2026-11-21",
    plotId: "PLT-01",
    crop: "Maize",
    variety: "SAMMAZ 15",
    actualKg: 12150,
    grade: "Grade A (Dry)",
    notes: "Moisture checked at 12.5%; stored in dry granary."
  },
  {
    batchId: "HRV-902",
    date: "2026-11-15",
    plotId: "PLT-02",
    crop: "Soybean",
    variety: "TGx 1951-3F",
    actualKg: 2100,
    grade: "Early Batch",
    notes: "Initial test plot harvest ahead of full field maturity."
  }
];

let crops = JSON.parse(localStorage.getItem("vf_crops") || "null") || structuredClone(DEFAULT_CROPS);
let activities = JSON.parse(localStorage.getItem("vf_activities") || "null") || structuredClone(DEFAULT_ACTIVITIES);
let harvests = JSON.parse(localStorage.getItem("vf_harvests") || "null") || structuredClone(DEFAULT_HARVESTS);

function saveAgriState() {
  localStorage.setItem("vf_crops", JSON.stringify(crops));
  localStorage.setItem("vf_activities", JSON.stringify(activities));
  localStorage.setItem("vf_harvests", JSON.stringify(harvests));
}

function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

// View Navigation
const VIEW_META = {
  crops: {
    title: "Crop Records",
    subtitle: "Manage farm plots, crop varieties, planting dates, and growth stages."
  },
  activities: {
    title: "Farm Activities & Field Logs",
    subtitle: "Track land preparation, planting, irrigation, crop care, and operating costs."
  },
  production: {
    title: "Production & Yield Tracking",
    subtitle: "Log harvest batches and compare actual output against expected plot yields."
  }
};

function switchView(viewName) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `view-${viewName}`));
  document.getElementById("viewTitle").textContent = VIEW_META[viewName].title;
  document.getElementById("viewSubtitle").textContent = VIEW_META[viewName].subtitle;
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

// KPI Strip
function updateAgriKpis() {
  const totalHa = crops.reduce((sum, c) => sum + Number(c.areaHa || 0), 0);
  const totalCost = activities.reduce((sum, a) => sum + Number(a.cost || 0), 0);
  const totalHarvestKg = harvests.reduce((sum, h) => sum + Number(h.actualKg || 0), 0);
  const totalExpectedKg = crops.reduce((sum, c) => sum + Number(c.expectedYieldKg || 0), 0);
  const yieldPct = totalExpectedKg > 0 ? Math.round((totalHarvestKg / totalExpectedKg) * 100) : 0;

  document.getElementById("kpiAreaHa").textContent = `${totalHa.toFixed(1)} ha`;
  document.getElementById("kpiPlotCount").textContent = `${crops.length} registered plots`;
  document.getElementById("navCropCount").textContent = crops.length;

  document.getElementById("kpiActivityCost").textContent = formatNaira(totalCost);
  document.getElementById("kpiActivityTotal").textContent = `${activities.length} logged operations`;
  document.getElementById("navActivityCount").textContent = activities.length;

  document.getElementById("kpiHarvestKg").textContent = `${totalHarvestKg.toLocaleString()} kg`;
  document.getElementById("kpiHarvestBatches").textContent = `${harvests.length} harvest batches`;
  document.getElementById("navHarvestCount").textContent = harvests.length;

  document.getElementById("kpiYieldRate").textContent = `${yieldPct}%`;
}

// Render Crop Records
const STAGES = ["Planted", "Vegetative", "Flowering / Maturing", "Harvested"];

function renderCrops() {
  const stageFilter = document.getElementById("cropStageFilter").value;
  const q = document.getElementById("cropSearchInput").value.trim().toLowerCase();

  const filtered = crops.filter((c) => {
    const matchStage = stageFilter === "all" || c.stage === stageFilter;
    const matchQ =
      !q ||
      c.plotId.toLowerCase().includes(q) ||
      c.crop.toLowerCase().includes(q) ||
      c.variety.toLowerCase().includes(q);
    return matchStage && matchQ;
  });

  document.getElementById("cropsTableBody").innerHTML = filtered
    .map((c) => {
      const stageBadgeKey = c.stage.split(" ")[0];
      const currentIdx = STAGES.indexOf(c.stage);
      const nextStage = currentIdx >= 0 && currentIdx < STAGES.length - 1 ? STAGES[currentIdx + 1] : null;

      return `
        <tr>
          <td><strong>${c.plotId}</strong></td>
          <td><strong>${c.crop}</strong><br><small class="muted-text">${c.variety}</small></td>
          <td>${Number(c.areaHa).toFixed(1)} ha</td>
          <td>${c.plantedDate}</td>
          <td>${Number(c.expectedYieldKg).toLocaleString()} kg</td>
          <td><span class="badge badge-${stageBadgeKey}">${c.stage}</span></td>
          <td>
            ${
              nextStage
                ? `<button type="button" class="btn btn-outline btn-sm" data-advance-stage="${c.plotId}" data-next-stage="${nextStage}">→ ${nextStage.split(" ")[0]}</button>`
                : `<span class="muted-text">Complete</span>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

// Render Farm Activities
function renderActivities() {
  const typeFilter = document.getElementById("activityTypeFilter").value;
  const q = document.getElementById("activitySearchInput").value.trim().toLowerCase();

  const filtered = activities.filter((a) => {
    const matchType = typeFilter === "all" || a.type === typeFilter;
    const matchQ =
      !q ||
      a.plotId.toLowerCase().includes(q) ||
      a.cropLabel.toLowerCase().includes(q) ||
      a.lead.toLowerCase().includes(q) ||
      a.notes.toLowerCase().includes(q);
    return matchType && matchQ;
  });

  document.getElementById("activitiesTableBody").innerHTML = filtered
    .map(
      (a) => `
      <tr>
        <td><strong>${a.logId}</strong></td>
        <td>${a.date}</td>
        <td><strong>${a.plotId}</strong><br><small class="muted-text">${a.cropLabel}</small></td>
        <td><span class="badge badge-Vegetative">${a.type}</span></td>
        <td>${a.lead}</td>
        <td>${a.notes}</td>
        <td><strong>${formatNaira(a.cost)}</strong></td>
      </tr>
    `
    )
    .join("");
}

// Render Production & Yield
function renderProduction() {
  const q = document.getElementById("productionSearchInput").value.trim().toLowerCase();

  const filtered = harvests.filter(
    (h) =>
      !q ||
      h.plotId.toLowerCase().includes(q) ||
      h.crop.toLowerCase().includes(q) ||
      h.variety.toLowerCase().includes(q) ||
      h.grade.toLowerCase().includes(q)
  );

  document.getElementById("productionList").innerHTML = filtered.length
    ? filtered
        .map((h) => {
          const plot = crops.find((c) => c.plotId === h.plotId);
          const expected = plot ? Number(plot.expectedYieldKg || 1) : Number(h.actualKg || 1);
          const pct = Math.min(100, Math.round((Number(h.actualKg) / expected) * 100));

          return `
            <article class="yield-card">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="badge badge-Harvested">${h.grade}</span>
                <span class="muted-text">${h.batchId} &bull; ${h.date}</span>
              </div>
              <div>
                <h3 style="font-size:1.08rem">${h.crop} (${h.variety})</h3>
                <div class="muted-text">Plot ${h.plotId}</div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:0.3rem">
                  <span><strong>${Number(h.actualKg).toLocaleString()} kg</strong> harvested</span>
                  <span class="muted-text">${pct}% of ${expected.toLocaleString()} kg plot target</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%"></div>
                </div>
              </div>
              <p class="muted-text">${h.notes}</p>
            </article>
          `;
        })
        .join("")
    : `<p class="muted-text">No harvest batches match your filter.</p>`;
}

// Modals
const agriModal = document.getElementById("agriModal");
function openAgriModal(title, html) {
  document.getElementById("agriModalTitle").textContent = title;
  document.getElementById("agriModalBody").innerHTML = html;
  agriModal.classList.remove("hidden");
}

function closeAgriModal() {
  agriModal.classList.add("hidden");
}

document.getElementById("closeAgriModalBtn").addEventListener("click", closeAgriModal);
agriModal.addEventListener("click", (e) => {
  if (e.target === agriModal) closeAgriModal();
});

// Add Crop Plot Modal
function openAddCropModal() {
  openAgriModal(
    "Add Crop Plot",
    `
      <form id="addCropForm" class="form-stack">
        <div class="form-row-2">
          <div class="field">
            <label>Crop Name *</label>
            <input type="text" name="crop" placeholder="e.g. Sorghum / Rice" required />
          </div>
          <div class="field">
            <label>Variety *</label>
            <input type="text" name="variety" placeholder="e.g. FARO 44" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Area (Hectares) *</label>
            <input type="number" name="areaHa" step="0.1" min="0.1" value="2.0" required />
          </div>
          <div class="field">
            <label>Expected Yield (kg) *</label>
            <input type="number" name="expectedYieldKg" min="50" step="50" value="4000" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Planted Date *</label>
            <input type="date" name="plantedDate" value="${new Date().toISOString().slice(0, 10)}" required />
          </div>
          <div class="field">
            <label>Initial Stage</label>
            <select name="stage">
              <option value="Planted">Planted</option>
              <option value="Vegetative">Vegetative</option>
              <option value="Flowering / Maturing">Flowering / Maturing</option>
              <option value="Harvested">Harvested</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save Crop Plot</button>
      </form>
    `
  );

  document.getElementById("addCropForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const num = String(crops.length + 1).padStart(2, "0");
    crops.unshift({
      plotId: `PLT-${num}`,
      crop: fd.get("crop").trim(),
      variety: fd.get("variety").trim(),
      areaHa: Number(fd.get("areaHa")),
      plantedDate: fd.get("plantedDate"),
      expectedYieldKg: Number(fd.get("expectedYieldKg")),
      stage: fd.get("stage")
    });
    saveAgriState();
    closeAgriModal();
    refreshAgri();
  });
}

// Log Farm Activity Modal
function openLogActivityModal() {
  if (!crops.length) return;
  openAgriModal(
    "Log Farm Activity",
    `
      <form id="logActivityForm" class="form-stack">
        <div class="field">
          <label>Target Plot &amp; Crop</label>
          <select name="plotId">
            ${crops.map((c) => `<option value="${c.plotId}">${c.plotId} — ${c.crop} (${c.variety})</option>`).join("")}
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Activity Type</label>
            <select name="type">
              <option value="Land Prep">Land Prep</option>
              <option value="Planting">Planting</option>
              <option value="Irrigation">Irrigation</option>
              <option value="Fertilizer / Care">Fertilizer / Care</option>
              <option value="Weeding">Weeding</option>
              <option value="Harvesting">Harvesting</option>
            </select>
          </div>
          <div class="field">
            <label>Cost (₦) *</label>
            <input type="number" name="cost" min="0" step="100" value="15000" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Assigned Lead *</label>
            <input type="text" name="lead" placeholder="Worker or crew name" required />
          </div>
          <div class="field">
            <label>Date *</label>
            <input type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" required />
          </div>
        </div>
        <div class="field">
          <label>Field Notes *</label>
          <textarea name="notes" rows="2" placeholder="Inputs used, field condition, or observations..." required></textarea>
        </div>
        <button type="submit" class="btn btn-accent btn-block">Save Activity Log</button>
      </form>
    `
  );

  document.getElementById("logActivityForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const plot = crops.find((c) => c.plotId === fd.get("plotId"));
    if (!plot) return;

    activities.unshift({
      logId: "ACT-" + Math.floor(300 + Math.random() * 699),
      date: fd.get("date"),
      plotId: plot.plotId,
      cropLabel: `${plot.crop} (${plot.variety})`,
      type: fd.get("type"),
      lead: fd.get("lead").trim(),
      notes: fd.get("notes").trim(),
      cost: Number(fd.get("cost"))
    });

    saveAgriState();
    closeAgriModal();
    refreshAgri();
  });
}

// Record Harvest Batch Modal
function openRecordHarvestModal() {
  if (!crops.length) return;
  openAgriModal(
    "Record Harvest Batch",
    `
      <form id="recordHarvestForm" class="form-stack">
        <div class="field">
          <label>Harvested Plot</label>
          <select name="plotId">
            ${crops.map((c) => `<option value="${c.plotId}">${c.plotId} — ${c.crop} (${c.variety})</option>`).join("")}
          </select>
        </div>
        <div class="form-row-2">
          <div class="field">
            <label>Actual Yield (kg) *</label>
            <input type="number" name="actualKg" min="1" value="2500" required />
          </div>
          <div class="field">
            <label>Quality Grade *</label>
            <input type="text" name="grade" value="Grade A" required />
          </div>
        </div>
        <div class="field">
          <label>Storage / Quality Notes</label>
          <input type="text" name="notes" placeholder="Drying status, moisture, or bag count" />
        </div>
        <button type="submit" class="btn btn-accent btn-block">Save Harvest Batch</button>
      </form>
    `
  );

  document.getElementById("recordHarvestForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const plot = crops.find((c) => c.plotId === fd.get("plotId"));
    if (!plot) return;

    harvests.unshift({
      batchId: "HRV-" + Math.floor(100 + Math.random() * 899),
      date: new Date().toISOString().slice(0, 10),
      plotId: plot.plotId,
      crop: plot.crop,
      variety: plot.variety,
      actualKg: Number(fd.get("actualKg")),
      grade: fd.get("grade").trim(),
      notes: (fd.get("notes") || "Logged to production ledger.").trim()
    });

    saveAgriState();
    closeAgriModal();
    refreshAgri();
  });
}

// Event Listeners
document.getElementById("openAddCropBtn").addEventListener("click", openAddCropModal);
document.getElementById("openLogActivityBtn").addEventListener("click", openLogActivityModal);
document.getElementById("quickLogActivityBtn").addEventListener("click", openLogActivityModal);
document.getElementById("openRecordHarvestBtn").addEventListener("click", openRecordHarvestModal);

document.addEventListener("click", (e) => {
  const stageBtn = e.target.closest("[data-advance-stage]");
  if (stageBtn) {
    const plot = crops.find((c) => c.plotId === stageBtn.dataset.advanceStage);
    if (plot) {
      plot.stage = stageBtn.dataset.nextStage;
      saveAgriState();
      refreshAgri();
    }
  }
});

document.getElementById("cropStageFilter").addEventListener("change", renderCrops);
document.getElementById("cropSearchInput").addEventListener("input", renderCrops);

document.getElementById("activityTypeFilter").addEventListener("change", renderActivities);
document.getElementById("activitySearchInput").addEventListener("input", renderActivities);

document.getElementById("productionSearchInput").addEventListener("input", renderProduction);

document.getElementById("resetAgriDemoBtn").addEventListener("click", () => {
  crops = structuredClone(DEFAULT_CROPS);
  activities = structuredClone(DEFAULT_ACTIVITIES);
  harvests = structuredClone(DEFAULT_HARVESTS);
  saveAgriState();
  refreshAgri();
});

function refreshAgri() {
  updateAgriKpis();
  renderCrops();
  renderActivities();
  renderProduction();
}

refreshAgri();