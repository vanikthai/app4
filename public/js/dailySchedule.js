/* =========================
   WIZARD STATE
========================= */

let currentStep = 0;

const pages = document.querySelectorAll(".wizard-page");
const steps = document.querySelectorAll(".step");
const lines = document.querySelectorAll(".line");

/* =========================
   REFRESH STEP DATA
========================= */

function refreshStepData() {
  if (!DAILY_ID) return;
  loadSchedule(DAILY_ID);
}

/* =========================
   CLICK TIMELINE
========================= */

steps.forEach((step, index) => {
  step.addEventListener("click", () => {
    if (index > pages.length - 1) return;

    currentStep = index;

    saveWizard();

    localStorage.setItem("wizard_step_reload", index);

    showStep(); // ⭐ ใช้อันนี้แทน reload
  });
});

/* =========================
   LOCAL STORAGE
========================= */

const WIZARD_STORAGE = "daily_schedule_wizard";

/* =========================
   EDIT MODE
========================= */

function getDailyId() {
  const input = document.getElementById("daily_id");

  if (input && input.value) {
    return Number(input.value);
  }

  const parts = window.location.pathname.split("/").filter(Boolean);

  const last = parts[parts.length - 1];

  const id = Number(last);

  return isNaN(id) ? null : id;
}

const DAILY_ID = getDailyId();

console.log("🆔 DAILY_ID:", DAILY_ID);

/* =========================
   SAVE WIZARD
========================= */
function saveWizard() {
  const data = {};

  document
    .querySelectorAll("input[id], textarea[id], select[id]")
    .forEach((el) => {
      if (el.type === "checkbox") {
        data[el.id] = el.checked;
      } else {
        data[el.id] = el.value;
      }
    });

  // ⭐ บันทึก step ปัจจุบัน
  data.currentStep = currentStep;

  localStorage.setItem(WIZARD_STORAGE, JSON.stringify(data));
}
/* =========================
   LOAD WIZARD
========================= */

function loadWizard() {
  const raw = localStorage.getItem(WIZARD_STORAGE);

  if (!raw) return;

  try {
    const data = JSON.parse(raw);

    Object.keys(data).forEach((id) => {
      if (id === "currentStep") return;

      const el = document.getElementById(id);

      if (!el) return;

      if (el.type === "checkbox") {
        el.checked = data[id];
      } else {
        el.value = data[id];
      }
    });

    if (data.currentStep !== undefined) {
      currentStep = data.currentStep;
    }
  } catch (err) {
    console.error("Load wizard error:", err);
  }
}

/* =========================
LOAD SCHEDULE
========================= */
async function loadSchedule(daily_id) {
  if (!daily_id) return;

  try {
    const res = await fetch(`/app4/schedule/${daily_id}`);
    const result = await res.json();
    const data = result?.data;

    console.log("📦 Schedule data:", data);

    if (!data) return;

    Object.keys(data).forEach((key) => {
      const el = document.getElementById(key);

      if (!el) return;

      let value = data[key];

      /* ===== fix DATE format ===== */
      if (el.type === "date" && value) {
        const d = new Date(value);

        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        value = `${y}-${m}-${day}`;
      }

      /* ===== checkbox ===== */
      if (el.type === "checkbox") {
        el.checked = Boolean(value);
      } else if (el.tagName === "SELECT" && el.multiple) {

      /* ===== multi select ===== */
        let values = value;

        if (!Array.isArray(values)) {
          try {
            values = JSON.parse(values);
          } catch {
            values = [values];
          }
        }

        Array.from(el.options).forEach((opt) => {
          opt.selected = values.includes(opt.value);
        });
      } else {

      /* ===== normal input ===== */
        el.value = value ?? "";
      }
    });

    /* ===== special field (responsible users) ===== */
    if (data.responsible_users) {
      const select = document.getElementById("selectedResponsible");

      if (select) {
        let values = data.responsible_users;

        if (!Array.isArray(values)) {
          try {
            values = JSON.parse(values);
          } catch {
            values = [values];
          }
        }

        Array.from(select.options).forEach((opt) => {
          opt.selected = values.includes(opt.value);
        });
      }
    }

    saveWizard();
  } catch (err) {
    console.error("❌ Load schedule error:", err);
  }
}

/* =========================
   SET MULTI-SELECT VALUES
========================= */

function setMultiSelectValues(selectId, values) {
  const select = document.getElementById(selectId);

  if (!select) return;

  if (!Array.isArray(values)) {
    try {
      values = JSON.parse(values);
    } catch (e) {
      values = [values];
    }
  }

  const options = select.options;

  for (let i = 0; i < options.length; i++) {
    if (values.includes(options[i].value)) {
      options[i].selected = true;
    }
  }
}

/* =========================
FINISH BUTTON
========================= */

async function finishWizard() {
  saveWizard();

  const wizardData = JSON.parse(localStorage.getItem(WIZARD_STORAGE)) || {};

  const payload = {
    schedule_date: wizardData.schedule_date || "",
    schedule_time: wizardData.schedule_time || "",
    move_time: wizardData.move_time || "",

    activity: wizardData.activity || "",

    location: wizardData.location || "",
    location_lat: wizardData.location_lat || null,
    location_lng: wizardData.location_lng || null,

    google_map_url: wizardData.google_map_url || "",

    dress_code: wizardData.dress_code || "",

    remark: wizardData.remark || "",

    status: "pending",
  };

  console.log("Payload:", payload);

  window.location.href = "https://yalatf.com/app4/daily-schedule-viewer";
}

/* =========================
GET UNIT ID
========================= */

function getUnitId() {
  const input = document.getElementById("id_unit");

  if (input && input.value.trim() !== "") {
    return Number(input.value);
  }

  if (window.USER && window.USER.id_unit) {
    return Number(window.USER.id_unit);
  }

  return null;
}

/* =========================
INIT
========================= */
window.addEventListener("load", function () {
  const reloadStep = localStorage.getItem("wizard_step_reload");

  if (reloadStep !== null) {
    currentStep = Number(reloadStep);
    localStorage.removeItem("wizard_step_reload");
  }

  // ⭐ EDIT MODE
  if (DAILY_ID) {
    //currentStep = 0;
    console.log("✏️ Edit mode:", DAILY_ID);

    setTimeout(() => {
      loadSchedule(DAILY_ID);
    }, 500);
  }
  // ⭐ CREATE MODE
  else {
    console.log("➕ Create mode");

    clearWizard();
    loadWizard();
  }

  showStep();
});

/* =========================
SHOW STEP
========================= */

function showStep() {
  pages.forEach((page, index) => {
    if (index === currentStep) {
      page.classList.remove("hidden");
    } else {
      page.classList.add("hidden");
    }
  });

  steps.forEach((step, index) => {
    if (index <= currentStep) {
      step.classList.add("active");
    } else {
      step.classList.remove("active");
    }
  });

  lines.forEach((line, index) => {
    if (index < currentStep) {
      line.classList.add("active");
    } else {
      line.classList.remove("active");
    }
  });

  /* =========================
     FINISH BUTTON CONTROL
  ========================= */

  const finishBtn = document.getElementById("finishBtn");

  if (finishBtn) {
    if (currentStep === pages.length - 1) {
      finishBtn.classList.remove("hidden");
    } else {
      finishBtn.classList.add("hidden");
    }
  }
}

/* =========================
   CLEAR WIZARD
========================= */
function clearWizard() {
  localStorage.removeItem(WIZARD_STORAGE);

  document
    .querySelectorAll("input[id], textarea[id], select[id]")
    .forEach((el) => {
      if (el.type === "checkbox") {
        el.checked = false;
      } else {
        el.value = "";
      }
    });

  currentStep = 0;

  saveWizard();

  showStep();

  console.log("🧹 Wizard cleared");
}

/* =========================
   NEXT STEP
========================= */

function nextStep() {
  if (currentStep >= pages.length - 1) {
    return;
  }

  saveWizard();

  currentStep++;

  localStorage.setItem("wizard_step_reload", currentStep);

  showStep();
}

/* =========================
   PREV STEP
========================= */

function prevStep() {
  if (currentStep <= 0) {
    return;
  }

  saveWizard();

  currentStep--;

  localStorage.setItem("wizard_step_reload", currentStep);

  showStep();
}
