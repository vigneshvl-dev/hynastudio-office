const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// 1. Update seedDefaultCompanyData to check deleted_project_ids
const oldSeedCheck = `let agenta = db.projects.find(p => p.id === "proj_agenta" || p.key === "AGENTA");
        if (!agenta) {`;

const newSeedCheck = `db.deleted_project_ids = db.deleted_project_ids || [];
        let agenta = db.projects.find(p => p.id === "proj_agenta" || p.key === "AGENTA");
        if (!agenta && !db.deleted_project_ids.includes("proj_agenta")) {`;

if (html.includes(oldSeedCheck)) {
  html = html.replace(oldSeedCheck, newSeedCheck);
  console.log("Updated seedDefaultCompanyData to respect deleted_project_ids.");
}

// 2. Update HynaDB.deleteProject to record deleted_project_ids
const oldDeleteMethod = `deleteProject(projectId, actor) {
        this.assertAdmin(actor);
        const db = this.load();
        db.projects = db.projects.filter(p => p.id !== projectId);`;

const newDeleteMethod = `deleteProject(projectId, actor) {
        this.assertAdmin(actor);
        const db = this.load();
        db.deleted_project_ids = db.deleted_project_ids || [];
        if (!db.deleted_project_ids.includes(projectId)) {
          db.deleted_project_ids.push(projectId);
        }
        db.projects = db.projects.filter(p => p.id !== projectId);`;

if (html.includes(oldDeleteMethod)) {
  html = html.replace(oldDeleteMethod, newDeleteMethod);
  console.log("Updated HynaDB.deleteProject to record deleted_project_ids.");
}

// 3. Add deleteProjectConfirm and executeDeleteProject functions
const deleteHelperFunctions = `
    function deleteProjectConfirm(projectId, projectName) {
      const actor = HynaDB.resolveCurrentUser();
      if (!HynaDB.isAdmin(actor)) {
        toast("Permission denied: CEO authorization required to delete projects");
        return;
      }

      const box = $("#modal-box");
      if (box) {
        box.classList.remove("wide");
        box.innerHTML = \`
          <div class="hd" style="border-bottom:1px solid var(--border);padding-bottom:12px;margin-bottom:16px">
            <h2 style="color:var(--er);display:flex;align-items:center;gap:8px"><span>🗑</span> Delete Project</h2>
            <button class="pill" onclick="closeModal()">✕</button>
          </div>
          <div style="margin-bottom:18px">
            <p style="font-size:14px;color:var(--tx);margin:0 0 10px 0">
              Are you sure you want to permanently delete <b>"\${esc(projectName)}"</b>?
            </p>
            <p class="sub" style="font-size:12px;color:var(--mu);margin:0">
              This will remove all associated backlog issues, kanban cards, milestone roadmap targets, and team allocations. This action cannot be undone.
            </p>
          </div>
          <div class="top" style="justify-content:flex-end;gap:10px;border-top:1px solid var(--border);padding-top:14px">
            <button class="pill" onclick="closeModal()">Cancel</button>
            <button class="pill er" style="background:#dc2626;color:#ffffff;border:none;padding:8px 18px;font-weight:700" onclick="executeDeleteProject('\${projectId}', '\${esc(projectName)}')">Permanently Delete</button>
          </div>
        \`;
        $("#modal-layer").classList.remove("hide");
      } else {
        if (confirm("Are you sure you want to permanently delete project \\"" + projectName + "\\"?")) {
          executeDeleteProject(projectId, projectName);
        }
      }
    }

    function executeDeleteProject(projectId, projectName) {
      const actor = HynaDB.resolveCurrentUser();
      try {
        HynaDB.deleteProject(projectId, actor);
        if (typeof closeModal === "function") closeModal();
        activeProjectId = null;
        toast("Project \\"" + projectName + "\\" successfully deleted");
        renderProjectsSection();
      } catch (err) {
        toast("Error deleting project: " + err.message);
      }
    }
`;

const closeWsMarker = `function closeProjectWorkspace() {
      activeProjectId = null;
      renderProjectsSection();
    }`;

if (html.includes(closeWsMarker) && !html.includes("function deleteProjectConfirm")) {
  html = html.replace(closeWsMarker, closeWsMarker + "\n" + deleteHelperFunctions);
  console.log("Added deleteProjectConfirm and executeDeleteProject functions.");
}

// 4. Add Delete button to project card footer in renderProjectsSection
const oldCardBottom = `<div style="text-align:center;padding-top:4px">
                  <button class="proj-enter-ws-btn" onclick="openProjectWorkspace('\${p.id}')">Enter Workspace →</button>
                </div>`;

const newCardBottom = `<div style="display:flex;align-items:center;justify-content:space-between;padding-top:4px;gap:8px;flex-wrap:wrap">
                  <button class="proj-enter-ws-btn" onclick="openProjectWorkspace('\${p.id}')">Enter Workspace →</button>
                  \${isCeo ? \`
                    <div style="display:flex;gap:6px">
                      <button class="pill" style="padding:4px 9px;font-size:11px" onclick="event.stopPropagation(); openNewProjectModal('\${p.id}')" title="Edit Project">✎ Edit</button>
                      <button class="pill er" style="padding:4px 9px;font-size:11px;font-weight:700" onclick="event.stopPropagation(); deleteProjectConfirm('\${p.id}', '\${esc(p.name)}')" title="Delete Project">🗑 Delete</button>
                    </div>
                  \` : ''}
                </div>`;

if (html.includes(oldCardBottom)) {
  html = html.replace(oldCardBottom, newCardBottom);
  console.log("Added Edit and Delete buttons to project card footer for CEO.");
}

// 5. Add Delete button to Project Workspace top bar
const oldWsTopBarRight = `<button class="pill" onclick="liveSyncProject('\${p.id}')" style="font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px">↺ Live Sync</button>
          </div>`;

const newWsTopBarRight = `<button class="pill" onclick="liveSyncProject('\${p.id}')" style="font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px">↺ Live Sync</button>
            \${isCeo ? \`
              <button class="pill er" onclick="deleteProjectConfirm('\${p.id}', '\${esc(p.name)}')" style="font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px" title="Delete Project">🗑 Delete Project</button>
            \` : ''}
          </div>`;

if (html.includes(oldWsTopBarRight)) {
  html = html.replace(oldWsTopBarRight, newWsTopBarRight);
  console.log("Added Delete button to Project Workspace top bar for CEO.");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("dashboard.html updated successfully with project delete feature!");
