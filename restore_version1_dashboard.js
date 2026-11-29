const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// 1. Put Version 1 HTML directly inside <section id="v-dashboard">
const oldVDash = `        <!-- SECTION: Dashboard -->
        <section id="v-dashboard">
          <!-- Dynamically populated via initDashboardView() -->
        </section>`;

const newVDash = `        <!-- SECTION: Dashboard (Version 1 Command Center) -->
        <section id="v-dashboard">
          <div class="hd">
            <div>
              <h1>Command Center <span class="badge" id="dash-mode-badge">EXECUTIVE MODE</span></h1>
              <div class="sub" id="live-time">Operating System • Core Operational</div>
            </div>
            <div class="top" id="dash-top-actions">
              <button class="pill p" onclick="openVerifyAttendanceSwipe()">◷ Attendance</button>
              <button class="pill" onclick="openLeaveModal()">▤ Apply Leave</button>
              <button class="pill p" id="dash-broadcast-btn" onclick="openBroadcastModal()">+ Broadcast</button>
            </div>
          </div>

          <div class="grid g5">
            <div class="card stat"><span class="ic">👥</span><small>HEADCOUNT</small><b id="stat-headcount">0</b><span
                class="sub" id="stat-div">0 Divisions</span></div>
            <div class="card stat"><span class="ic ok">◷</span><small>PRESENT</small><b id="stat-present">0</b><span
                class="ok sub" id="stat-present-rate">0.0% rate</span></div>
            <div class="card stat"><span class="ic wr">▤</span><small>ON LEAVE</small><b id="stat-leave">0</b><span
                class="sub">Active Leaves</span></div>
            <div class="card stat"><span class="ic">✓</span><small>APPROVALS</small><b id="stat-approvals">0</b><span class="sub">0
                Pending</span></div>
            <div class="card stat"><span class="ic er">◎</span><small>HELPDESK</small><b id="stat-helpdesk">0</b><span class="sub">0 High
                Pri</span></div>
          </div>

          <div class="grid g2" style="margin-top:20px">
            <div class="grid">
              <div class="card">
                <div class="hd">
                  <div>
                    <h2>Action Required</h2>
                    <div class="sub">Pending items awaiting review and executive sign-off</div>
                  </div>
                  <span class="tag" id="action-req-tag">0 TOTAL</span>
                </div>
                <div class="empty" id="action-req-body">
                  <b class="ok">✓ All queues cleared</b>
                  No pending requests or operational blocks found.
                </div>
              </div>

              <div class="card">
                <div class="hd">
                  <div>
                    <h2>Bulletins &amp; Directives</h2>
                    <div class="sub">Official releases, corporate protocols, and guidelines</div>
                  </div>
                  <button class="pill p" id="dash-new-bulletin-btn" onclick="openBroadcastModal()">+ New Bulletin</button>
                </div>
                <div id="bulletin-list">
                  <div class="empty" id="bulletin-empty">
                    <b>No active bulletins</b>
                    Publish directives and announcements to the entire team.
                  </div>
                </div>
              </div>
            </div>

            <div class="grid" style="align-content:start">
              <div class="card">
                <div class="hd">
                  <h2>Live Pulse</h2>
                  <button class="pill p" onclick="toast('Pulse log refreshed')">Refresh</button>
                </div>
                <div class="empty">All services and systems operational</div>
              </div>
              <div class="card">
                <div class="hd">
                  <h2>Celebrations &amp; Milestones</h2>
                </div>
                <div class="empty">No scheduled events for this cycle</div>
              </div>
            </div>
          </div>
        </section>`;

if (html.includes(oldVDash)) {
  html = html.replace(oldVDash, newVDash);
  console.log("Replaced v-dashboard section with Version 1 Command Center HTML.");
}

// 2. Replace initDashboardView function with the clean Version 1 Command Center implementation
const newInitDashFunc = `    function initDashboardView() {
      const vDash = document.getElementById("v-dashboard");
      if (!vDash) return;

      const actor = typeof HynaDB !== "undefined" ? HynaDB.resolveCurrentUser() : { role: userRole, name: "User", email: "" };
      const db = typeof HynaDB !== "undefined" ? HynaDB.load() : { employees: [], attendance: [], leave_requests: [] };
      const isCeo = HynaDB.isAdmin(actor);

      // Version 1 Command Center for both CEO and Employee
      const badgeText = isCeo ? "EXECUTIVE MODE" : "OPERATIONAL MODE";
      const totalStaff = (db.employees && db.employees.length) ? db.employees.length : (Array.isArray(E) ? E.length : 0);
      const depts = new Set((db.employees && db.employees.length ? db.employees : E).map(e => e.department || e[3] || "Engineering"));
      const deptsCount = depts.size || (totalStaff > 0 ? 1 : 0);

      const todayStr = new Date().toISOString().slice(0, 10);
      const todayLogs = (db.attendance || []).filter(a => a.date === todayStr);
      const presentCount = todayLogs.length;
      const presentRate = totalStaff > 0 ? ((presentCount / totalStaff) * 100).toFixed(1) : "0.0";

      const onLeaveCount = (db.leave_requests || []).filter(l => l.status === "Approved").length;
      const pendingApprovals = (db.leave_requests || []).filter(l => l.status === "Pending").length;

      vDash.innerHTML = \`
        <div class="hd">
          <div>
            <h1>Command Center <span class="badge" id="dash-mode-badge">\${badgeText}</span></h1>
            <div class="sub" id="live-time">Operating System • Core Operational</div>
          </div>
          <div class="top" id="dash-top-actions">
            <button class="pill p" onclick="openVerifyAttendanceSwipe()">◷ Attendance</button>
            <button class="pill" onclick="openLeaveModal()">▤ Apply Leave</button>
            \${isCeo ? '<button class="pill p" id="dash-broadcast-btn" onclick="openBroadcastModal()">+ Broadcast</button>' : ''}
          </div>
        </div>

        <div class="grid g5">
          <div class="card stat"><span class="ic">👥</span><small>HEADCOUNT</small><b id="stat-headcount">\${totalStaff}</b><span
              class="sub" id="stat-div">\${deptsCount} Division\${deptsCount === 1 ? '' : 's'}</span></div>
          <div class="card stat"><span class="ic ok">◷</span><small>PRESENT</small><b id="stat-present">\${presentCount}</b><span
              class="ok sub" id="stat-present-rate">\${presentRate}% rate</span></div>
          <div class="card stat"><span class="ic wr">▤</span><small>ON LEAVE</small><b id="stat-leave">\${onLeaveCount}</b><span
              class="sub">Active Leaves</span></div>
          <div class="card stat"><span class="ic">✓</span><small>APPROVALS</small><b id="stat-approvals">\${pendingApprovals}</b><span class="sub">\${pendingApprovals} Pending</span></div>
          <div class="card stat"><span class="ic er">◎</span><small>HELPDESK</small><b id="stat-helpdesk">0</b><span class="sub">0 High Pri</span></div>
        </div>

        <div class="grid g2" style="margin-top:20px">
          <div class="grid">
            <div class="card">
              <div class="hd">
                <div>
                  <h2>Action Required</h2>
                  <div class="sub">Pending items awaiting review and executive sign-off</div>
                </div>
                <span class="tag" id="action-req-tag">\${pendingApprovals} TOTAL</span>
              </div>
              <div class="empty" id="action-req-body">
                \${pendingApprovals > 0 ? \`<b>\${pendingApprovals} pending approval requests</b>Review in Leaves / Attendance.\` : '<b class="ok">✓ All queues cleared</b>No pending requests or operational blocks found.'}
              </div>
            </div>

            <div class="card">
              <div class="hd">
                <div>
                  <h2>Bulletins &amp; Directives</h2>
                  <div class="sub">Official releases, corporate protocols, and guidelines</div>
                </div>
                \${isCeo ? '<button class="pill p" id="dash-new-bulletin-btn" onclick="openBroadcastModal()">+ New Bulletin</button>' : ''}
              </div>
              <div id="bulletin-list">
                \${(db.broadcasts && db.broadcasts.length) ? db.broadcasts.map(b => \`
                  <div class="row" style="border-radius:20px;display:block;margin-bottom:8px">
                    <span class="tag">\${esc(b.tag || 'OPERATIONS')}</span>
                    <span class="sub" style="float:right">\${esc(b.date || '')}</span>
                    <div class="nm" style="margin-top:8px">\${esc(b.title)}<small>By \${esc(b.author || 'Office of the CEO')}</small></div>
                    \${b.message ? \`<div class="sub" style="margin-top:4px">\${esc(b.message)}</div>\` : ''}
                  </div>
                \`).join('') : \`
                  <div class="empty" id="bulletin-empty">
                    <b>No active bulletins</b>
                    \${isCeo ? 'Publish directives and announcements to the entire team.' : 'Official executive announcements will appear here.'}
                  </div>
                \`}
              </div>
            </div>
          </div>

          <div class="grid" style="align-content:start">
            <div class="card">
              <div class="hd">
                <h2>Live Pulse</h2>
                <button class="pill p" onclick="toast('Pulse log refreshed')">Refresh</button>
              </div>
              <div class="empty">All services and systems operational</div>
            </div>
            <div class="card">
              <div class="hd">
                <h2>Celebrations &amp; Milestones</h2>
              </div>
              <div class="empty">No scheduled events for this cycle</div>
            </div>
          </div>
        </div>
      \`;
    }`;

const startMarker = "function initDashboardView() {";
const endMarker = "const known = [\"dashboard\", \"projects\", \"employees\", \"attendance\", \"leaves\", \"payroll\"];";

const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);

if (sIdx !== -1 && eIdx !== -1) {
  html = html.slice(0, sIdx) + newInitDashFunc + "\n\n    " + html.slice(eIdx);
  console.log("Successfully updated initDashboardView() to Version 1 Command Center!");
} else {
  console.error("Could not find initDashboardView() markers: sIdx=" + sIdx + ", eIdx=" + eIdx);
}

// 3. Update postBroadcast to persist broadcast to db.broadcasts and re-render
const oldPostBroadcast = `    function postBroadcast() {
      const title = $("#b-title").value.trim();
      const tag = $("#b-tag").value.trim() || "OPERATIONS";
      if (!title) { toast("Please provide a bulletin title"); return; }

      const empty = $("#bulletin-empty");
      if (empty) empty.classList.add("hide");

      const row = document.createElement("div");
      row.className = "row";
      row.style.borderRadius = "20px";
      row.style.display = "block";
      const now = new Date().toISOString().split("T")[0];
      row.innerHTML = \`
    <span class="tag">\${tag}</span> <span class="tag ok">NEW</span>
    <span class="sub" style="float:right">\${now}</span>
    <div class="nm" style="margin-top:8px">\${title}<small>By HynaStudio Admin</small></div>
  \`;
      const bl = $("#bulletin-list");
      if (bl) bl.prepend(row);
      closeModal();
      toast("Bulletin published");
    }`;

const newPostBroadcast = `    function postBroadcast() {
      const title = ($("#b-title").value || "").trim();
      const tag = ($("#b-tag").value || "").trim() || "OPERATIONS";
      const message = ($("#b-msg").value || "").trim();
      if (!title) { toast("Please provide a bulletin title"); return; }

      const db = HynaDB.load();
      db.broadcasts = db.broadcasts || [];
      const now = new Date().toISOString().split("T")[0];
      db.broadcasts.unshift({
        id: uid("bc"),
        title,
        tag,
        message,
        date: now,
        author: "Office of the CEO"
      });
      HynaDB.save(db);

      closeModal();
      toast("Bulletin published");
      initDashboardView();
    }`;

if (html.includes(oldPostBroadcast)) {
  html = html.replace(oldPostBroadcast, newPostBroadcast);
  console.log("Updated postBroadcast to save bulletins to HynaDB.");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("dashboard.html successfully updated to show Version 1 Dashboard for both CEO and employees!");
