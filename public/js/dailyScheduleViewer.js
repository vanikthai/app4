console.log("📅 Daily Schedule Viewer loaded");

let socketio = null;
let deleteId = null;
let copyId = null;

const USER_UNIT_ID = window.DAILY_CONFIG?.userUnitId || "";
const USER_ROLE = window.DAILY_CONFIG?.userRole || "";


/* ================================
LOAD SCHEDULE
================================ */

function loadDailySchedule() {

    if (!socketio) {
        console.warn("socket not ready");
        return;
    }

    socketio.emit("daily:list", {
        id_unit: USER_UNIT_ID
    });

}


/* ================================
LOAD DATES
================================ */

function loadDates() {

    if (!socketio) return;

    socketio.emit("daily:dates", {
        id_unit: USER_UNIT_ID
    });

}


/* ================================
FORMAT DATE
================================ */

function formatThaiDate(dateStr) {

    if (!dateStr) return "-";

    const date = new Date(dateStr);

    const months = [
        "ม.ค.","ก.พ.","มี.ค.","เม.ย.",
        "พ.ค.","มิ.ย.","ก.ค.","ส.ค.",
        "ก.ย.","ต.ค.","พ.ย.","ธ.ค."
    ];

    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear() + 543;

    const thaiYear = year.toString().slice(-2);

    return `${day} ${months[month]} ${thaiYear}`;
}


/* ================================
FORMAT TIME
================================ */

function formatTimeHHMM(timeStr) {

    if (!timeStr) return "-";

    const parts = timeStr.split(":");

    return `${parts[0]}:${parts[1]}`;
}


/* ================================
RENDER LIST
================================ */

function renderList(data){

    if(!data) return "-";

    try{

        const arr = typeof data === "string"
            ? JSON.parse(data)
            : data;

        if(!Array.isArray(arr)) return "-";

        return `
        <ul class="list-disc pl-5 space-y-1">
        ${arr.map(i => {

            const name = i.name || i.unit || i.id_unit || "";
            const position = i.position || "";

            return `
            <li>
                ${name}
                ${position ? `<br><span class="text-xs text-gray-500">${position}</span>` : ""}
            </li>
            `;

        }).join("")}
        </ul>
        `;

    }catch(e){

        return "-";

    }

}


/* ================================
CHANGE STATUS
================================ */

function changeStatus(id,status){

    const row = document.getElementById(`row-${id}`);
    if(!row) return;

    row.classList.remove("bg-yellow-100","bg-red-100");

    if(status==="เลื่อน"){
        row.classList.add("bg-yellow-100");
    }

    if(status==="ยกเลิก"){
        row.classList.add("bg-red-100");
    }

    socketio.emit("schedule:update_status",{id,status});

}


/* ================================
RENDER TABLE
================================ */

function renderSchedules(rows){

    const table = document.getElementById("scheduleTable");

    if(!rows || rows.length===0){

        table.innerHTML=`
        <tr>
            <td colspan="11" class="text-center py-6 text-gray-400">
                ไม่พบตารางกิจกรรมสำหรับวันที่เลือก
            </td>
        </tr>
        `;

        return;
    }

    table.innerHTML="";

    rows.forEach(item=>{

        const row=document.createElement("tr");

        row.className="border-b border-gray-200 dark:border-gray-700 align-top hover:bg-gray-50 dark:hover:bg-gray-700 transition";
        row.id=`row-${item.daily_id}`;

        if(item.status==="เลื่อน") row.classList.add("bg-yellow-100");
        if(item.status==="ยกเลิก") row.classList.add("bg-red-100");

        row.innerHTML=`

        <td class="px-4 py-3 text-center">
            ${formatThaiDate(item.schedule_date)}
        </td>

        <td class="px-4 py-3 text-center font-semibold">
            ${formatTimeHHMM(item.schedule_time)}

            ${item.move_time && item.move_time!=="00:00:00"
                ? `<div class="text-red-600 text-xs mt-1">
                    เวลาออก ${formatTimeHHMM(item.move_time)}
                  </div>`
                : ""
            }
        </td>

        <td class="px-4 py-3">${item.activity||"-"}</td>

        <td class="px-4 py-3">
            ${renderList(item.chairpersons)}
        </td>

        <td class="px-4 py-3">
            ${renderList(item.participants)}
        </td>

        <td class="px-4 py-3">
            ${item.location||"-"}
        </td>

        <td class="px-4 py-3">
            ${renderList(item.responsible_departments)}
        </td>

        <td class="px-4 py-3">
            ${item.remark||"-"}
        </td>

        <td class="px-4 py-3">
            ${renderList(item.related_departments)}
        </td>

        <td class="px-4 py-3 text-center">

        ${
            USER_ROLE==="admin"
            ? `
            <select onchange="changeStatus(${item.daily_id},this.value)"
            class="border rounded px-2 py-1 text-sm">

                <option value="pending" ${item.status==="pending"?"selected":""}>รอดำเนินการ</option>
                <option value="เลื่อน" ${item.status==="เลื่อน"?"selected":""}>เลื่อน</option>
                <option value="ยกเลิก" ${item.status==="ยกเลิก"?"selected":""}>ยกเลิก</option>
                <option value="daily" ${item.status==="daily"?"selected":""}>ประจำวัน</option>

            </select>
            `
            : item.status
        }

        </td>

        <td class="px-4 py-3 text-center">

        ${
            USER_ROLE==="admin"
            ? `
            <button onclick="openDeleteConfirm(${item.daily_id})"
            class="text-red-500 text-sm">
            ลบ
            </button>
            `
            : "-"
        }

        </td>
        `;

        table.appendChild(row);

    });

}


/* ================================
DELETE
================================ */

function openDeleteConfirm(id){

    deleteId=id;

    const modal=document.getElementById("confirmModal");

    modal.classList.remove("hidden");
    modal.classList.add("flex");

}


document.getElementById("cancelDelete")?.addEventListener("click",()=>{

    const modal=document.getElementById("confirmModal");

    modal.classList.add("hidden");
    modal.classList.remove("flex");

});


document.getElementById("confirmDelete")?.addEventListener("click",()=>{

    if(!deleteId) return;

    socketio.emit("schedule:delete",{id:deleteId});

    const row=document.getElementById(`row-${deleteId}`);
    if(row) row.remove();

});


/* ================================
DATE FILTER
================================ */

document.getElementById("dateFilter")
?.addEventListener("change",(e)=>{

    let date=e.target.value;

    if(!date){
        loadDailySchedule();
        return;
    }

    if(date.includes("T")){
        date=date.split("T")[0];
    }

    socketio.emit("daily:byDate",{
        id_unit:USER_UNIT_ID,
        schedule_date:date
    });

});


/* ================================
SOCKET READY
================================ */

window.addEventListener("socketReady",()=>{

    socketio=window.APP_SOCKET;

    if(!socketio){
        console.error("socket not ready");
        return;
    }

    console.log("🔌 socket ready:",socketio.id);

    loadDates();
    loadDailySchedule();

    socketio.on("daily:list",renderSchedules);
    socketio.on("daily:byDate",renderSchedules);

    socketio.on("daily:reload",()=>{
        loadDailySchedule();
    });

    socketio.on("schedule:delete",(data)=>{

        const row=document.getElementById(`row-${data.id}`);
        if(row) row.remove();

    });

});