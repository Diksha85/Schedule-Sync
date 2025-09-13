
document.addEventListener("DOMContentLoaded", () => {
 
  const sections = {
    dashboardMenu: document.getElementById("dashboardSection"),
    calendarMenu: document.getElementById("timetableSection"),
    approveLeaveMenu: document.getElementById("approveLeaveSection"),
    inboxMenu: document.getElementById("inboxSection")
  };

  function toggleSection(menuId) {
    Object.keys(sections).forEach(id => {
      sections[id].style.display = id === menuId ? "block" : "none";
    });

    if (menuId === "approveLeaveMenu") loadPendingLeaves();
    if (menuId === "dashboardMenu") loadApprovedLeaves();
  }

  document.getElementById("dashboardMenu").addEventListener("click", ()=>toggleSection("dashboardMenu"));
  document.getElementById("calendarMenu").addEventListener("click", ()=>toggleSection("calendarMenu"));
  document.getElementById("approveLeaveMenu").addEventListener("click", ()=>toggleSection("approveLeaveMenu"));
  document.getElementById("inboxMenu").addEventListener("click", ()=>toggleSection("inboxMenu"));

 
  const timetableTable = document.querySelector(".timetable tbody");
  const teacherSelect = document.querySelector(".teacher-select");
  const teacherEmailField = document.getElementById("teacherEmail");
  const timetableModal = document.getElementById("timetableModal");
  const openBtn = document.querySelector(".add-btn");
  const cancelBtn = document.getElementById("cancelModal");
  const timetableForm = document.getElementById("timetableForm");

  openBtn?.addEventListener("click", ()=>{
    teacherEmailField.value = teacherSelect.value;
    timetableModal.style.display = "flex";
  });

  cancelBtn?.addEventListener("click", ()=>timetableModal.style.display="none");
  timetableModal?.addEventListener("click", e=>{
    if (e.target===timetableModal) timetableModal.style.display="none";
  });

  timetableForm?.addEventListener("submit", async e=>{
    e.preventDefault();
    teacherEmailField.value = teacherSelect.value;
    const data = Object.fromEntries(new FormData(timetableForm).entries());
    const res = await fetch("/timetable/add-lecture", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(data)
    });
    const result = await res.json();
    alert(result.message);
    if(result.success){
      timetableModal.style.display="none";
      timetableForm.reset();
      renderTimetable(teacherSelect.value);
    }
  });

  async function renderTimetable(email) {
    const res = await fetch(`/timetable/get-timetable/${email}`);
    const result = await res.json();

    timetableTable.querySelectorAll("tr").forEach(tr => {
      for (let i = 1; i <= 8; i++) tr.cells[i].innerHTML = "";
    });

    if (result.success && Array.isArray(result.lectures)) {
      result.lectures.forEach(l => {
        if (!l.day || !l.lectureNumber) return;

        const dayRow = Array.from(timetableTable.rows).find(tr => 
          tr.cells[0]?.textContent?.trim().toLowerCase() === l.day.trim().toLowerCase()
        );
        if (!dayRow) return;

        const colIndex = parseInt(l.lectureNumber.replace(/\D/g, ""), 10);
        if (!colIndex || colIndex < 1 || colIndex > 8) return;

        const wrapper = document.createElement("div");
        wrapper.style.cssText = "margin-bottom:6px; padding:4px; border:1px solid #ccc; border-radius:6px; background:#f9f9f9; font-size:13px;";
        wrapper.innerHTML = `
          <strong>${l.subjectName || "-"}</strong><br>
          Room: ${l.roomNumber || "-"}<br>
          ${l.startTime || "-"} - ${l.endTime || "-"}<br>
          <button class="delete-lecture-btn" 
                  data-id="${l._id}" 
                  data-email="${email}"
                  style="margin-top:4px; padding:2px 6px; font-size:12px; background:#e74c3c; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            ❌ Delete
          </button>
        `;
        dayRow.cells[colIndex].appendChild(wrapper);
      });
    }
  }

  teacherSelect?.addEventListener("change", ()=>renderTimetable(teacherSelect.value));
  if (teacherSelect?.value) renderTimetable(teacherSelect.value);

 
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("delete-lecture-btn")) {
      const lectureId = e.target.dataset.id;
      const teacherEmail = e.target.dataset.email;

      if (!confirm("Are you sure you want to delete this lecture?")) return;

      try {
        const res = await fetch(`/timetable/delete-lecture/${lectureId}`, { method: "DELETE" });
        const result = await res.json();

        if (result.success) {
          alert("Lecture deleted successfully.");
          renderTimetable(teacherEmail); 
        } else {
          alert("Error deleting lecture: " + result.message);
        }
      } catch (err) {
        console.error(err);
        alert("Error deleting lecture: " + err.message);
      }
    }
  });

 
  const pendingList = document.getElementById("pendingLeavesList");

  function addToPendingLeaves(leave){
    const li = document.createElement("li");
    li.innerHTML=`<strong>${leave.teacherEmail} - ${new Date(leave.leaveDate).toLocaleDateString()} (${leave.leaveReason})</strong>
                  <ul class="lecture-list">Loading lectures...</ul>`;
    pendingList.appendChild(li);

    fetch(`/admin/leave-lectures/${leave._id}`)
      .then(res=>res.json())
      .then(data=>{
        const lectureList = li.querySelector(".lecture-list");
        lectureList.innerHTML="";
        if(data.success && data.lectures.length>0){
          data.lectures.forEach(l=>{
            const lectureItem=document.createElement("li");
            lectureItem.innerHTML=`${l.lectureNumber}: ${l.subjectName} (${l.startTime}-${l.endTime}) in Room ${l.roomNumber} 
              <button class="adjust-btn"
                      data-leave-id="${leave._id}"
                      data-lecture-number="${l.lectureNumber}"
                      data-subject-name="${l.subjectName}"
                      data-start-time="${l.startTime}"
                      data-end-time="${l.endTime}"
                      data-room-number="${l.roomNumber}"
                      data-date="${l.date}"
                      data-teacher-email="${leave.teacherEmail}">
                Adjust
              </button>`;
            lectureList.appendChild(lectureItem);
          });
        } else lectureList.innerHTML="<li>No lectures found for this teacher on leave day.</li>";
      });
  }

  document.addEventListener("click", async e=>{
    if(e.target.classList.contains("adjust-btn")){
      const adjustBtn = e.target;
      const modal = document.getElementById("adjustModal");
      const info = document.getElementById("adjustInfo");
      const list = document.getElementById("lectureList");
      const substituteSelect = document.getElementById("substituteTeacherSelect");
      list.innerHTML="";
      substituteSelect.innerHTML='<option value="">-- Select Teacher --</option>';

     const lectureDetails = {
  day: adjustBtn.closest("li").dataset.day, 
  lectureNumber: adjustBtn.dataset.lectureNumber,
  subjectName: adjustBtn.dataset.subjectName,
  startTime: adjustBtn.dataset.startTime,
  endTime: adjustBtn.dataset.endTime,
  roomNumber: adjustBtn.dataset.roomNumber,
  date: adjustBtn.dataset.date,
  originalTeacher: adjustBtn.dataset.teacherEmail
};

      info.textContent=`Adjust ${lectureDetails.lectureNumber}: ${lectureDetails.subjectName} for ${lectureDetails.originalTeacher} on ${new Date(lectureDetails.date).toDateString()}`;

      const li = document.createElement("li");
      li.textContent=`${lectureDetails.lectureNumber}: ${lectureDetails.subjectName} (${lectureDetails.startTime}-${lectureDetails.endTime}) in Room ${lectureDetails.roomNumber}`;
      list.appendChild(li);

      Object.assign(modal.dataset, lectureDetails);

      teacherEmails.filter(email=>email!==lectureDetails.originalTeacher)
        .forEach(email=>{
          const option = document.createElement("option");
          option.value = email;
          option.textContent = email;
          substituteSelect.appendChild(option);
        });

      modal.style.display="flex";
    }

    if(e.target.id==="closeAdjustModal") document.getElementById("adjustModal").style.display="none";

    if (e.target.classList.contains("approve-btn")) {
      const leaveId = e.target.dataset.id;
      try {
        const res = await fetch(`/admin/update-leave/${leaveId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "Approved" })
        });
        const result = await res.json();
        if (result.success) {
          alert("Leave approved successfully.");
          loadPendingLeaves();
          loadApprovedLeaves();
        } else alert("Error: " + result.message);
      } catch (err) {
        console.error(err);
        alert("Error approving leave: " + err.message);
      }
    }

    if (e.target.classList.contains("reject-btn")) {
      const leaveId = e.target.dataset.id;
      try {
        const res = await fetch(`/admin/update-leave/${leaveId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "Rejected" })
        });
        const result = await res.json();
        if (result.success) {
          alert("Leave rejected successfully.");
          loadPendingLeaves();
        } else alert("Error: " + result.message);
      } catch (err) {
        console.error(err);
        alert("Error rejecting leave: " + err.message);
      }
    }
  });

  document.getElementById("saveAdjustment")?.addEventListener("click", async () => {
    const modal = document.getElementById("adjustModal");
    const substituteEmail = document.getElementById("substituteTeacherSelect").value;
    if (!substituteEmail) return alert("Please select a substitute teacher.");

    const payload = {
  day: modal.dataset.day,   
  originalTeacher: modal.dataset.originalTeacher,
  substituteTeacher: substituteEmail,
  lectureNumber: modal.dataset.lectureNumber,
  subjectName: modal.dataset.subjectName,
  startTime: modal.dataset.startTime,
  endTime: modal.dataset.endTime,
  roomNumber: modal.dataset.roomNumber,
  date: modal.dataset.date
};


    try {
      const res = await fetch("/adjustment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (result.success) {
        alert("Lecture adjusted successfully.");
        modal.style.display = "none";
        renderTimetable(payload.originalTeacher);
        renderTimetable(payload.substituteTeacher);
      } else alert("Error adjusting lecture: " + result.message);
    } catch (err) {
      console.error(err);
      alert("Error adjusting lecture: " + err.message);
    }
  });


  async function loadApprovedLeaves(){
    pendingList.innerHTML="";
    const res = await fetch("/admin/approved-leaves");
    const data = await res.json();
    if(data.success && data.leaves.length>0) data.leaves.forEach(leave=>addToPendingLeaves(leave));
    else pendingList.innerHTML="<li>No approved leave requests yet</li>";
  }

  async function loadPendingLeaves(){
    const leaveList = document.getElementById("leaveRequestsList");
    leaveList.innerHTML="";
    const res = await fetch("/admin/pending-leaves");
    const data = await res.json();
    if(data.success){
      data.leaves.forEach(leave=>{
        const li=document.createElement("li");
        li.innerHTML=`${leave.teacherEmail} - ${new Date(leave.leaveDate).toLocaleDateString()} (${leave.leaveReason})
                      <button class="approve-btn" data-id="${leave._id}">Approve</button>
                      <button class="reject-btn" data-id="${leave._id}">Reject</button>`;
        leaveList.appendChild(li);
      });
    }
  }

  if(sections.dashboardMenu.style.display!=="none") loadApprovedLeaves();
});


const profilePic = document.getElementById("profilePic");
const profileDropdown = document.getElementById("profileDropdown");

profilePic?.addEventListener("click", (e) => {
  e.stopPropagation();
  profileDropdown.style.display = 
    profileDropdown.style.display === "block" ? "none" : "block";
});

document.addEventListener("click", (e) => {
  if (!profileDropdown.contains(e.target) && e.target !== profilePic) {
    profileDropdown.style.display = "none";
  }
});

