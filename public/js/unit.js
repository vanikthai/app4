/* =========================================================
CONFIRM MODAL
========================================================= */

let confirmCallback = null;

window.showConfirm = function (message, callback) {

  const modal = document.getElementById("confirmModal");
  const text = document.getElementById("confirmMessage");

  if (!modal || !text) return;

  text.innerText = message;

  confirmCallback = callback;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
};

window.closeConfirm = function () {

  const modal = document.getElementById("confirmModal");

  if (!modal) return;

  modal.classList.add("hidden");
  modal.classList.remove("flex");

};

/* =========================================================
CREATE
========================================================= */

function createUnit() {

  const unit = document.getElementById("unitName").value.trim();

  if (!unit) {
    alert("หน่วยงานไม่สามารถเป็นค่าว่างได้");
    return;
  }

  showConfirm("Create this unit?", async () => {

    const res = await fetch("/app4/units", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ unit }),
    });

    const data = await res.json();

    if (data.success) {
      location.reload();
    }

  });

}

/* =========================================================
EDIT
========================================================= */

let currentUnitId = null;
//========================================================
//EDIT
//========================================================
function editUnit(btn) {

  const row = btn.closest("[data-id]");

  const id = row.dataset.id;
  const oldName = row.dataset.unit;

  currentUnitId = id;

  const modal = document.getElementById("editUnitModal");
  const input = document.getElementById("editUnitInput");

  input.value = oldName;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

}

function closeEditModal() {

  const modal = document.getElementById("editUnitModal");

  modal.classList.add("hidden");
  modal.classList.remove("flex");

}
//========================================================
//SAVE EDIT
//========================================================

document.getElementById("saveEditUnit")?.addEventListener("click", async () => {

  const newName = document.getElementById("editUnitInput").value;

  if (!newName) return;

  showConfirm("Confirm update unit?", async () => {

    const res = await fetch("/app4/units/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id_unit: currentUnitId,
        unit: newName,
      }),
    });

    const data = await res.json();

    if (data.success) {
      location.reload();
    }

  });

});


/* =========================================================
TOGGLE
========================================================= */
function toggleMeeting(btn) {

  const row = btn.closest("[data-id]");

  const id = row.dataset.id;
  const current = Number(row.dataset.meeting);

  const next = current ? 0 : 1;

  showConfirm("เปลี่ยนสถานะการประชุม?", async () => {

    const res = await fetch("/app4/units/update-meeting", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id_unit: id,
        in_meeting: next,
      }),
    });

    const data = await res.json();

    if (data.success) {
      location.reload();
    }

  });

}

/* =========================================================
DELETE
========================================================= */
function deleteUnit(btn) {

  const row = btn.closest("[data-id]");

  const id = row.dataset.id;

  showConfirm("ยืนยันการลบหน่วยงาน?", async () => {

    const res = await fetch(`/app4/units/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (data.success) {
      location.reload();
    }

  });

}

/* =========================================================
INIT
========================================================= */

function init() {

  const confirmBtn = document.getElementById("confirmBtn");

  if (confirmBtn) {

    confirmBtn.onclick = () => {

      if (confirmCallback) {
        confirmCallback();
      }

      closeConfirm();

    };

  }

  /* click outside modal */

  const modal = document.getElementById("confirmModal");

  if (modal) {

    modal.addEventListener("click", (e) => {

      if (e.target.id === "confirmModal") {
        closeConfirm();
      }

    });

  }

}

/* =========================================================
EXPORT GLOBAL (for HTML onclick)
========================================================= */

window.createUnit = createUnit;
window.editUnit = editUnit;
window.toggleMeeting = toggleMeeting;
window.deleteUnit = deleteUnit;
window.closeEditModal = closeEditModal;

/* =========================================================
AUTO START
========================================================= */

init();