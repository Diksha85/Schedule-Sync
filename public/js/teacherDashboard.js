document.addEventListener("DOMContentLoaded", () => {
  const calendarMenu = document.getElementById("calendarMenu");
  const dashboardContent = document.getElementById("dashboardContent");
  const timetableSection = document.getElementById("timetableSection");
  const approveLeaveMenu = document.getElementById("approveLeaveMenu");
  const leaveFormSection = document.getElementById("leaveFormSection");
  const leaveForm = document.getElementById("leaveForm");
  const inboxBadge = document.getElementById("inboxBadge");
  let unreadCount = 0;

  let isCalendarVisible = false;
  let isLeaveFormVisible = false;

  calendarMenu.addEventListener("click", async () => {
    isCalendarVisible = !isCalendarVisible;
    console.log("📅 Calendar menu clicked → Visible:", isCalendarVisible);

    if (isCalendarVisible) {
      dashboardContent.style.display = "none";
      leaveFormSection.style.display = "none";
      timetableSection.style.display = "block";
      await loadTimetable();
    } else {
      dashboardContent.style.display = "block";
      timetableSection.style.display = "none";
    }
  });

  approveLeaveMenu.addEventListener("click", () => {
    isLeaveFormVisible = !isLeaveFormVisible;
    console.log("📝 Leave form menu clicked → Visible:", isLeaveFormVisible);

    if (isLeaveFormVisible) {
      dashboardContent.style.display = "none";
      timetableSection.style.display = "none";
      leaveFormSection.style.display = "block";
    } else {
      leaveFormSection.style.display = "none";
      dashboardContent.style.display = "block";
    }
  });

  leaveForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const leaveDate = document.getElementById("leaveDate").value;
    const leaveReason = document.getElementById("leaveReason").value;
    console.log("📤 Submitting leave form:", { leaveDate, leaveReason });

    try {
      const res = await fetch("/teacher/apply-leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ leaveDate, leaveReason })
      });
      console.log("📩 Leave response status:", res.status);

      const data = await res.json();
      console.log("📦 Leave response data:", data);

      if (data.success) {
        alert("Leave applied successfully!");
        leaveForm.reset();
        leaveFormSection.style.display = "none";
        dashboardContent.style.display = "block";
        isLeaveFormVisible = false;
      } else {
        alert(data.message || "Failed to apply leave.");
      }
    } catch (error) {
      console.error("❌ Error submitting leave form:", error);
      alert("Something went wrong.");
    }
  });

  async function loadTimetable() {
    try {
      console.log("📡 Fetching timetable...");
      const res = await fetch("/teacher/timetable", {
        method: "GET",
        credentials: "include"
      });

      console.log("📩 Timetable response status:", res.status);
      if (!res.ok) return console.error("❌ Failed timetable fetch", res.statusText);

      const data = await res.json();
      console.log("📦 Timetable data received:", data);

      if (!data.success) {
        console.warn("⚠️ Unauthorized or failed fetch:", data.message);
        return alert(data.message || "Unauthorized");
      }

      if (data.lectures && data.lectures.length > 0) {
        console.log(`📚 Rendering ${data.lectures.length} lectures`);

        document.querySelectorAll(".timetable tbody tr").forEach(row => {
          for (let i = 1; i <= 8; i++) row.cells[i].innerHTML = "";
        });

        data.lectures.forEach((lec, index) => {
          console.log(`➡️ Lecture ${index + 1}:`, lec);

          if (!lec.day) {
            console.warn("⛔ Lecture missing day field:", lec);
            return;
          }

          const lecDay = lec.day.charAt(0).toUpperCase() + lec.day.slice(1).toLowerCase();
          console.log("📅 Processed day:", lecDay);

          const row = Array.from(document.querySelectorAll(".timetable tbody tr"))
            .find(r => r.cells[0].innerText.toLowerCase() === lecDay.toLowerCase());

          if (!row) {
            console.warn(`⚠️ No row found for day: ${lecDay}`);
            return;
          }

          let colIndex = parseInt(lec.lectureNumber.toString().replace(/\D/g, ""));
          console.log("🎯 Lecture number:", lec.lectureNumber, "→ colIndex:", colIndex);

          if (colIndex >= 1 && colIndex <= 8) {
            row.cells[colIndex].innerHTML = `
              <strong>${lec.subjectName}</strong><br>
              Room: ${lec.roomNumber}<br>
              <small>${lec.startTime} - ${lec.endTime}</small>
            `;
            console.log(`✅ Rendered lecture into row=${lecDay}, col=${colIndex}`);
          } else {
            console.warn("⚠️ Invalid lecture number, skipping:", lec.lectureNumber);
          }
        });
      } else {
        console.warn("ℹ️ No lectures found in timetable");
      }
    } catch (error) {
      console.error("❌ Failed to load timetable", error);
    }
  }


  if (!lec.day || !["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].includes(lec.day)) {
  console.warn("⛔ Skipping lecture with invalid day:", lec);
  return;
}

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

  const socket = io();

  console.log("🔌 Joining socket room with teacher email:", "<%= user.email %>");
  socket.emit("join", "<%= user.email %>");

  socket.on("adjustment-notification", (data) => {
    console.log("📩 Received adjustment notification:", data);

    alert(`New Adjustment: ${data.message}`);

    const inboxList = document.getElementById("inboxList");
    if (!inboxList) {
      console.warn("⚠️ Inbox list not found in DOM");
      return;
    }

    const li = document.createElement("li");
    li.textContent = data.message;
    inboxList.prepend(li);

    unreadCount++;
    inboxBadge.textContent = unreadCount;

    loadTimetable().then(() => {
      console.log("🔄 Timetable reloaded after adjustment notification");
    });
  });
});


const inboxMenu = document.querySelector(".menu li:nth-child(4)"); 
const inboxSection = document.getElementById("inboxSection");
let isInboxVisible = false;

inboxMenu.addEventListener("click", async () => {
  isInboxVisible = !isInboxVisible;
  console.log("📨 Inbox menu clicked → Visible:", isInboxVisible);

  if (isInboxVisible) {
    dashboardContent.style.display = "none";
    timetableSection.style.display = "none";
    leaveFormSection.style.display = "none";
    inboxSection.style.display = "block";

    await loadInbox(); 
  } else {
    inboxSection.style.display = "none";
    dashboardContent.style.display = "block";
  }
});

async function loadInbox() {
  try {
    console.log("📡 Fetching inbox...");
    const res = await fetch("/teacher/inbox", {
      method: "GET",
      credentials: "include"
    });

    console.log("📩 Inbox response status:", res.status);
    if (!res.ok) return console.error("❌ Failed inbox fetch", res.statusText);

    const data = await res.json();
    console.log("📦 Inbox data received:", data);

    const inboxList = document.getElementById("inboxList");
    if (data.success && data.inbox.length > 0) {
      inboxList.innerHTML = "";

      data.inbox.slice().reverse().forEach(msg => {
        const li = document.createElement("li");

        li.innerHTML = `
          ${msg.message.replace(" on undefined", "")} <br>
          <small>${new Date(msg.timestamp).toLocaleString()}</small>
        `;

        if (!msg.read) {
          li.classList.add("unread-message");
        }

        li.addEventListener("click", () => {
          li.classList.remove("unread-message");
          li.style.fontWeight = "normal";

          fetch(`/teacher/inbox/mark-read/${msg._id}`, { method: "POST" })
            .catch(err => console.error("❌ Failed to mark read", err));
        });

        inboxList.appendChild(li);
      });

    } else {
      inboxList.innerHTML = "<li>No messages</li>";
    }
  } catch (error) {
    console.error("❌ Failed to load inbox", error);
  }
}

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

document.getElementById("logoutBtn")?.addEventListener("click", () => {
  window.location.href = "/logout"; 
});

