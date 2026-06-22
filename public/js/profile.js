/* =========================================================
Profile Page Script
========================================================= */

const BASE_PATH = "/app4";

/* =========================================================
Init
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  console.log("🚀 user_profile.js loaded");

  initConfirmModal();
  initForms();
  initAvatarButton();
  loadUnits();
  initUnitForm();
});


/* =========================================================
Confirm Modal
========================================================= */

let onConfirm = null;

function initConfirmModal() {

  const modal = document.getElementById("confirmModal");
  const okBtn = document.getElementById("confirmOk");
  const cancelBtn = document.getElementById("confirmCancel");

  cancelBtn?.addEventListener("click", closeConfirm);

  okBtn?.addEventListener("click", async (e) => {

    e.preventDefault();

    if (typeof onConfirm === "function") {
      await onConfirm();
    }

    closeConfirm();

  });

}

function openConfirm({ title, message, onOk }) {

  const modal = document.getElementById("confirmModal");
  const titleEl = document.getElementById("confirmTitle");
  const messageEl = document.getElementById("confirmMessage");

  titleEl.textContent = title;
  messageEl.textContent = message;

  onConfirm = onOk;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

}

function closeConfirm() {

  const modal = document.getElementById("confirmModal");

  modal.classList.add("hidden");
  modal.classList.remove("flex");

  onConfirm = null;

}


/* =========================================================
Notify Wrapper
========================================================= */

function notify(type, message) {

  if (window.__notify) {
    window.__notify({ type, message });
  }

}


/* =========================================================
API Helper
========================================================= */

async function safePost(url, payload) {

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "same-origin",
    body: JSON.stringify(payload)
  });

  const result = await res.json();

  if (!res.ok || result.success === false) {
    throw new Error(result.message || "Server error");
  }

  return result;

}


/* =========================================================
Forms
========================================================= */

function initForms() {

  const usernameForm = document.getElementById("usernameForm");
  const passwordForm = document.getElementById("passwordForm");
  const unitForm = document.getElementById("unitForm");

  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("newPassword");
  const unitSelect = document.getElementById("id_unit");

  const userId = document.getElementById("user_id")?.value;

  /* =========================
     Username
  ========================= */

  usernameForm?.addEventListener("submit", (e) => {

    e.preventDefault();

    if (!userId) {
      notify("error", "User ID not found");
      return;
    }

    const username = usernameInput.value.trim();

    if (!username) {
      notify("warning", "กรุณากรอก Username");
      return;
    }

    openConfirm({
      title: "ยืนยันการเปลี่ยน Username",
      message: `เปลี่ยนเป็น "${username}" ใช่หรือไม่`,
      onOk: async () => {

        const result = await safePost(`${BASE_PATH}/users/update-username`, {
          id: userId,
          username
        });

        notify("success", result.message || "Username updated");

        setTimeout(() => location.reload(), 800);

      }
    });

  });

/* =========================
   Password
========================= */

passwordForm?.addEventListener("submit", (e) => {

  e.preventDefault();

  if (!userId) {
    notify("error", "User ID not found");
    return;
  }

  const newPassword = passwordInput.value.trim();

  if (!newPassword || newPassword.length < 6) {
    notify("warning", "รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร");
    return;
  }

  openConfirm({
    title: "ยืนยันการเปลี่ยนรหัสผ่าน",
    message: "ต้องการเปลี่ยนรหัสผ่านใช่หรือไม่",
    onOk: async () => {

      const result = await safePost(`${BASE_PATH}/users/change-password`, {
        id_user: userId,
        newpassword: newPassword
      });

      notify("success", result.message || "Password changed");

      passwordInput.value = "";

    }
  });

});

  /* =========================
     Unit
  ========================= */

  unitForm?.addEventListener("submit", (e) => {

    e.preventDefault();

    if (!userId) {
      notify("error", "User ID not found");
      return;
    }

    const id_unit = unitSelect.value || null;

    openConfirm({
      title: "ยืนยันการเปลี่ยนหน่วยงาน",
      message: "ต้องการเปลี่ยนหน่วยงานใช่หรือไม่",
      onOk: async () => {

        const result = await safePost(`${BASE_PATH}/users/update-unit`, {
          id: userId,
          id_unit
        });

        notify("success", result.message || "Unit updated");

      }
    });

  });

}


/* =========================================================
Avatar Button
========================================================= */

function initAvatarButton() {

  const changeAvatarBtn = document.getElementById("changeAvatar");

  changeAvatarBtn?.addEventListener("click", () => {

    window.location.href = `${BASE_PATH}/profile-picture`;

  });

}


/* =========================================================
Load Units
========================================================= */

async function loadUnits() {

  try {

    const res = await fetch("/app4/units", {
      credentials: "same-origin"
    });

    const result = await res.json();

    if (!result.success) {
      throw new Error("Failed to load units");
    }

    const select = document.getElementById("id_unit");

    if (!select) return;

    const current = select.dataset.current;

    result.data.forEach(unit => {

      const option = document.createElement("option");

      option.value = unit.id_unit;
      option.textContent = unit.unit;

      if (String(unit.id_unit) === String(current)) {
        option.selected = true;
      }

      select.appendChild(option);

    });

  } catch (err) {

    console.error("Load units error:", err);

  }

}

/* =========================================================
Update User Unit
========================================================= */

function initUnitForm() {

  const unitForm = document.getElementById("unitForm");
  const unitSelect = document.getElementById("id_unit");
  const userId = document.getElementById("user_id")?.value;

  if (!unitForm) return;

  unitForm.addEventListener("submit", (e) => {

    e.preventDefault();

    if (!userId) {
      notify("error", "User ID not found");
      return;
    }

    const id_unit = unitSelect.value || null;

    openConfirm({
      title: "ยืนยันการเปลี่ยนหน่วยงาน",
      message: "ต้องการเปลี่ยนหน่วยงานใช่หรือไม่",
      onOk: async () => {

        try {

          const res = await fetch("/app4/users/update-unit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
              id: userId,
              id_unit
            })
          });

          const result = await res.json();

          if (!res.ok || result.success === false) {
            throw new Error(result.message || "Update failed");
          }

          notify("success", result.message || "Unit updated");

        } catch (err) {

          console.error("Update unit error:", err);

          notify("error", err.message || "Unable to update unit");

        }

      }
    });

  });

}