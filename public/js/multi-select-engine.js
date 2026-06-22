/* =========================================
   MULTI SELECT ENGINE
   ใช้กับ step3,4,7,8
========================================= */

function createMultiSelect(config){

  const searchInput = document.getElementById(config.search);
  const allSelect = document.getElementById(config.all);
  const selectedSelect = document.getElementById(config.selected);
  const hiddenInput = document.getElementById(config.hidden);
  const addBtn = document.getElementById(config.addBtn);
  const removeBtn = document.getElementById(config.removeBtn);

  let sourceData = [];

  /* =========================
     LOAD DATA
  ========================= */

  async function load(){

    try{

      const res = await fetch(config.api);
      const json = await res.json();

      sourceData = json.data || [];

      render(sourceData);

    }catch(err){

      console.error("MultiSelect load error:",err);

    }

  }

  /* =========================
     RENDER LEFT LIST
  ========================= */

  function render(list){

    if(!allSelect) return;

    allSelect.innerHTML = "";

    list.forEach(item => {

      const persons = Array.isArray(item[config.field])
        ? item[config.field]
        : [item[config.field]];

      persons.forEach(p => {

        const option = document.createElement("option");

        option.value = item[config.id];
        option.dataset.name = p?.name || "";
        option.dataset.position = p?.position || "";

        option.textContent =
          (p?.name || "") +
          (p?.position ? ` (${p.position})` : "");

        allSelect.appendChild(option);

      });

    });

  }

  /* =========================
     ADD
  ========================= */

  addBtn?.addEventListener("click",(e)=>{

    e.preventDefault();

    [...allSelect.selectedOptions].forEach(opt=>{

      const exists = [...selectedSelect.options].some(
        o=>o.value === opt.value
      );

      if(!exists){

        selectedSelect.appendChild(
          opt.cloneNode(true)
        );

      }

    });

    updateJSON();

  });

  /* =========================
     REMOVE
  ========================= */

  removeBtn?.addEventListener("click",(e)=>{

    e.preventDefault();

    [...selectedSelect.selectedOptions].forEach(
      opt=>opt.remove()
    );

    updateJSON();

  });

  /* =========================
     SEARCH
  ========================= */

  searchInput?.addEventListener("input",(e)=>{

    const keyword = e.target.value.toLowerCase();

    const filtered = sourceData.filter(item=>{

      const persons = Array.isArray(item[config.field])
        ? item[config.field]
        : [item[config.field]];

      return persons.some(p=>

        (p?.name || "")
          .toLowerCase()
          .includes(keyword)

        ||

        (p?.position || "")
          .toLowerCase()
          .includes(keyword)

      );

    });

    render(filtered);

  });

  /* =========================
     UPDATE JSON
  ========================= */

  function updateJSON(){

    const data = [...selectedSelect.options].map(opt=>({

      name: opt.dataset.name,
      position: opt.dataset.position

    }));

    hiddenInput.value = JSON.stringify(data);

    if(typeof saveWizard === "function"){
      saveWizard();
    }

  }

  /* =========================
     RESTORE
  ========================= */

  function restore(){

    try{

      const data = JSON.parse(hiddenInput.value || "[]");

      selectedSelect.innerHTML = "";

      data.forEach(item=>{

        const option = document.createElement("option");

        option.dataset.name = item.name;
        option.dataset.position = item.position;

        option.textContent =
          item.name +
          (item.position ? ` (${item.position})` : "");

        selectedSelect.appendChild(option);

      });

    }catch(err){

      console.error("restore error",err);

    }

  }

  return { load, restore };

}