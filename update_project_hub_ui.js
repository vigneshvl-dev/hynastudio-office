const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// We will replace renderProjectsSection, renderProjectsTable, renderProjectDetail with the full Company OS Project Hub and Workspace implementation.

const newImplementation = `
    let currentWorkspaceTab = "board";
    let activeProjectId = null;
    let projectSearchQuery = "";
    let projectStatusFilter = "all";
    let projectHealthFilter = "all";
    let backlogSearchQuery = "";
    let backlogTypeFilter = "all";
    let backlogPriorityFilter = "all";

    function filterProjectsByKeyword(val) {
      projectSearchQuery = (val || "").trim().toLowerCase();
      renderProjectsSection();
    }

    function filterProjectsByStatus(val) {
      projectStatusFilter = val || "all";
      renderProjectsSection();
    }

    function filterProjectsByHealth(val) {
      projectHealthFilter = val || "all";
      renderProjectsSection();
    }

    function openProjectWorkspace(projectId) {
      activeProjectId = projectId;
      currentWorkspaceTab = "board";
      renderProjectsSection();
    }

    function closeProjectWorkspace() {
      activeProjectId = null;
      renderProjectsSection();
    }

    function switchWorkspaceTab(tab) {
      currentWorkspaceTab = tab;
      const detailShell = $("#proj-detail-shell");
      if (activeProjectId && detailShell) {
        renderProjectDetail(activeProjectId);
      }
    }

    function liveSyncProject(projectId) {
      const db = HynaDB.load();
      const p = db.projects.find(proj => proj.id === projectId);
      toast("Workspace synchronized in real-time (" + (p ? p.name : "Project") + ")");
      renderProjectDetail(projectId);
    }

    function onKanbanStatusChange(projectId, taskId, newStatus) {
      const actor = HynaDB.resolveCurrentUser();
      try {
        HynaDB.updateProjectTaskStatus(projectId, taskId, newStatus, actor);
        toast("Updated " + taskId + " to " + newStatus);
        renderProjectDetail(projectId);
      } catch (err) {
        toast("Error: " + err.message);
      }
    }

    function quickCreateBacklogIssue(projectId) {
      const actor = HynaDB.resolveCurrentUser();
      const titleInput = $("#ws-new-task-title");
      const typeInput = $("#ws-new-task-type");
      const priorityInput = $("#ws-new-task-priority");
      const assigneeInput = $("#ws-new-task-assignee");

      const summary = (titleInput && titleInput.value ? titleInput.value : "").trim();
      if (!summary) {
        toast("Issue title is required");
        if (titleInput) titleInput.focus();
        return;
      }

      const type = typeInput ? typeInput.value : "Task";
      const priority = priorityInput ? priorityInput.value : "Medium";
      const assigneeName = assigneeInput ? assigneeInput.value : "Unassigned";

      try {
        const newTask = HynaDB.createProjectTask(projectId, {
          summary,
          type,
          priority,
          assignee: assigneeName,
          assigneeRole: assigneeName.includes("Intern") ? "Intern" : "Engineer"
        }, actor);
        toast("Created issue " + newTask.id);
        if (titleInput) titleInput.value = "";
        renderProjectDetail(projectId);
      } catch (err) {
        toast("Error: " + err.message);
      }
    }

    function addWorkspaceMilestone(projectId) {
      const actor = HynaDB.resolveCurrentUser();
      const titleInput = $("#ws-ms-title");
      const dateInput = $("#ws-ms-date");
      const title = (titleInput && titleInput.value ? titleInput.value : "").trim();
      if (!title) {
        toast("Milestone title is required");
        return;
      }
      const dueDate = (dateInput && dateInput.value ? dateInput.value : "") || new Date().toISOString().slice(0, 10);
      try {
        HynaDB.addProjectMilestone(projectId, { title, dueDate }, actor);
        toast("Milestone added: " + title);
        if (titleInput) titleInput.value = "";
        renderProjectDetail(projectId);
      } catch (err) {
        toast("Error: " + err.message);
      }
    }

    function logWorkspaceRisk(projectId) {
      const actor = HynaDB.resolveCurrentUser();
      const titleInput = $("#ws-risk-title");
      const impactInput = $("#ws-risk-impact");
      const likelihoodInput = $("#ws-risk-likelihood");
      const title = (titleInput && titleInput.value ? titleInput.value : "").trim();
      if (!title) {
        toast("Risk description is required");
        return;
      }
      const impact = impactInput ? impactInput.value : "Medium";
      const likelihood = likelihoodInput ? likelihoodInput.value : "Medium";
      try {
        HynaDB.addProjectRisk(projectId, { title, impact, likelihood }, actor);
        toast("Impediment risk logged");
        if (titleInput) titleInput.value = "";
        renderProjectDetail(projectId);
      } catch (err) {
        toast("Error: " + err.message);
      }
    }

    function saveWorkspaceDocs(projectId) {
      const actor = HynaDB.resolveCurrentUser();
      const docsArea = $("#ws-docs-textarea");
      const content = docsArea ? docsArea.value : "";
      try {
        HynaDB.saveProjectDocs(projectId, content, actor);
        toast("Documentation saved");
        renderProjectDetail(projectId);
      } catch (err) {
        toast("Error: " + err.message);
      }
    }

    function renderProjectsSection() {
      const actor = HynaDB.resolveCurrentUser();
      const isCeo = HynaDB.isAdmin(actor);
      const listShell = $("#proj-list-shell");
      const detailShell = $("#proj-detail-shell");
      if (!listShell || !detailShell) return;

      if (activeProjectId) {
        try {
          renderProjectDetail(activeProjectId);
          listShell.classList.add("hide");
          detailShell.classList.remove("hide");
          return;
        } catch (err) {
          activeProjectId = null;
          toast(err.message);
        }
      }

      detailShell.classList.add("hide");
      listShell.classList.remove("hide");

      const db = HynaDB.load();
      let projects = db.projects || [];

      // Filter by search query
      if (projectSearchQuery) {
        projects = projects.filter(p =>
          (p.name && p.name.toLowerCase().includes(projectSearchQuery)) ||
          (p.key && p.key.toLowerCase().includes(projectSearchQuery)) ||
          (p.description && p.description.toLowerCase().includes(projectSearchQuery))
        );
      }

      // Filter by status
      if (projectStatusFilter !== "all") {
        projects = projects.filter(p => (p.status || "").toLowerCase() === projectStatusFilter.toLowerCase());
      }

      // Filter by health
      if (projectHealthFilter !== "all") {
        projects = projects.filter(p => (p.health || "ON TRACK").toLowerCase() === projectHealthFilter.toLowerCase());
      }

      listShell.innerHTML = \`
        <!-- Company OS Project Hub Header -->
        <div class="proj-hub-header">
          <div class="proj-hub-brand">
            <div class="proj-hub-icon-box">▣</div>
            <div>
              <h1 class="proj-hub-title">Company OS Project Hub</h1>
              <div class="proj-hub-sub">SaaS operating terminal tracking developer sprints, roadmap milestones, and resource capacities.</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <div style="position:relative;display:flex;align-items:center">
              <span style="position:absolute;left:12px;color:var(--mu);font-size:13px">🔍</span>
              <input type="text" placeholder="Global Search..." style="padding:8px 14px 8px 34px;border:1px solid var(--border);border-radius:12px;font-size:13px;outline:none;background:#fff;width:200px">
            </div>
            <button class="pill" style="padding:8px 12px;font-size:14px" title="Notifications">🔔</button>
          </div>
        </div>

        <!-- Operational Projects Banner -->
        <div class="proj-hub-banner">
          <div>
            <h2 class="proj-hub-banner-title">Operational Projects</h2>
            <p class="proj-hub-banner-sub">Explore modular sprints, roadmap milestones, issue backlogs, and developer task boards.</p>
          </div>
          <div>
            \${isCeo ? \`
              <button class="pill p" style="background:#d92662;color:#ffffff;border:none;box-shadow:0 2px 8px rgba(217,38,98,0.25);padding:9px 18px;font-weight:700" onclick="openNewProjectModal()">+ New Project</button>
            \` : \`
              <span class="pill" style="cursor:default;opacity:0.85;background:#f3f4f6;color:var(--mu);font-size:12px;font-weight:600">Super Admin required to create projects</span>
            \`}
          </div>
        </div>

        <!-- Search and Filters Bar -->
        <div class="proj-filter-row">
          <div class="proj-search-box">
            <span class="proj-search-icon">🔍</span>
            <input type="text" class="proj-search-input" value="\${esc(projectSearchQuery)}" placeholder="Search projects by key or name..." oninput="filterProjectsByKeyword(this.value)">
          </div>
          <select class="proj-select-pill" onchange="filterProjectsByStatus(this.value)">
            <option value="all" \${projectStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="Active" \${projectStatusFilter === 'Active' ? 'selected' : ''}>Active</option>
            <option value="Design" \${projectStatusFilter === 'Design' ? 'selected' : ''}>Design</option>
            <option value="Brief" \${projectStatusFilter === 'Brief' ? 'selected' : ''}>Brief</option>
            <option value="Completed" \${projectStatusFilter === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
          <select class="proj-select-pill" onchange="filterProjectsByHealth(this.value)">
            <option value="all" \${projectHealthFilter === 'all' ? 'selected' : ''}>All Health Flags</option>
            <option value="ON TRACK" \${projectHealthFilter === 'ON TRACK' ? 'selected' : ''}>ON TRACK</option>
            <option value="AT RISK" \${projectHealthFilter === 'AT RISK' ? 'selected' : ''}>AT RISK</option>
            <option value="DELAYED" \${projectHealthFilter === 'DELAYED' ? 'selected' : ''}>DELAYED</option>
          </select>
        </div>

        <!-- Project Cards Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(320px, 1fr));gap:18px">
          \${projects.length ? projects.map(p => {
            const key = p.key || "PROJ";
            const tasks = p.tasks || [];
            const completedCount = tasks.filter(t => t.status === "Completed").length;
            const totalCount = tasks.length || 9;
            const doneTasks = tasks.length ? completedCount : (p.completed_modules || 2);
            const allTasks = tasks.length ? totalCount : (p.total_modules || 9);
            const pct = allTasks > 0 ? Math.round((doneTasks / allTasks) * 100) : 0;
            const leadName = p.lead_name || "Vignesh";
            const allocated = p.allocated_count || (p.members ? p.members.length : 9);
            const health = p.health || "ON TRACK";
            const healthClass = health === "AT RISK" ? "at-risk" : (health === "DELAYED" ? "delayed" : "");

            return \`
              <div class="proj-hub-card">
                <div>
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                    <span class="proj-key-pill">\${esc(key)}</span>
                    <span style="font-size:16px;font-weight:800;color:var(--tx)">\${esc(p.name)}</span>
                  </div>
                  <div class="sub" style="font-size:13px;line-height:1.4">\${esc(p.description || "Research AI agents and Intelligent automation.")}</div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                  <span style="font-size:12px;color:var(--mu);font-weight:600">📅 \${esc(p.start || "2026-11-27")} to \${esc(p.deadline || "2026-12-12")}</span>
                  <span class="proj-health-pill \${healthClass}">\${esc(health)}</span>
                </div>

                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:700">
                    <span style="color:var(--mu)">Workspace Progress</span>
                    <span style="color:var(--tx)">\${doneTasks}/\${allTasks} Done (\${pct}%)</span>
                  </div>
                  <div class="proj-progress-bar-bg">
                    <div class="proj-progress-bar-fill" style="width:\${pct}%"></div>
                  </div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--mu);font-weight:600;padding-top:6px;border-top:1px solid var(--border)">
                  <span>Lead: <b style="color:var(--tx)">\${esc(leadName.split(" ")[0])}</b></span>
                  <span>👥 \${allocated} allocated</span>
                </div>

                <div style="text-align:center;padding-top:4px">
                  <button class="proj-enter-ws-btn" onclick="openProjectWorkspace('\${p.id}')">Enter Workspace →</button>
                </div>
              </div>
            \`;
          }).join("") : \`
            <div class="card" style="grid-column:1/-1;text-align:center;padding:40px 20px">
              <b style="font-size:16px">No operational projects found</b>
              <div class="sub" style="margin-top:6px">Try resetting your filters or create a new project above.</div>
            </div>
          \`}
        </div>
      \`;
    }

    function renderProjectDetail(projectId) {
      const actor = HynaDB.resolveCurrentUser();
      const isCeo = HynaDB.isAdmin(actor);
      const db = HynaDB.load();
      let p = db.projects.find(proj => proj.id === projectId);
      if (!p) {
        p = db.projects[0];
        if (!p) throw new Error("Project not found");
      }

      const shell = $("#proj-detail-shell");
      if (!shell) return;

      const tasks = p.tasks || [];
      const completedTasks = tasks.filter(t => t.status === "Completed");
      const inProgressTasks = tasks.filter(t => t.status === "In Progress");
      const inReviewTasks = tasks.filter(t => t.status === "In Review");
      const testingTasks = tasks.filter(t => t.status === "Testing");
      const toDoTasks = tasks.filter(t => !t.status || t.status === "To Do");
      const totalCount = tasks.length || 9;
      const completedCount = completedTasks.length;
      const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
      const key = p.key || "AGENTA";
      const leadName = p.lead_name || "Vignesh V.L (Software Engineering)";
      const allocatedEmps = DEFAULT_COMPANY_EMPLOYEES;

      let tabContentHtml = "";

      if (currentWorkspaceTab === "overview") {
        const milestones = p.milestones || [];
        const risks = p.risks || [];
        const auditTrail = p.audit_trail || [];

        tabContentHtml = \`
          <!-- 4 KPI Cards -->
          <div class="grid g4" style="margin-bottom:20px">
            <div class="card stat">
              <span class="ic ok" style="border-radius:50%">✓</span>
              <small>TASKS COMPLETED</small>
              <b class="ok">\${completedCount} / \${totalCount}</b>
              <span class="sub">\${progressPct}% operational velocity</span>
            </div>
            <div class="card stat">
              <span class="ic" style="border-radius:50%">▶</span>
              <small>ACTIVE IN PROGRESS</small>
              <b>\${inProgressTasks.length} Tasks</b>
              <span class="sub">Currently undergoing sprints</span>
            </div>
            <div class="card stat">
              <span class="ic er" style="border-radius:50%">!</span>
              <small>BLOCKED IMPEDIMENTS</small>
              <b class="er">\${risks.length} Issues</b>
              <span class="sub">Requiring technical review</span>
            </div>
            <div class="card stat">
              <span class="ic wr" style="border-radius:50%">🔥</span>
              <small>ACTIVE SPRINT</small>
              <b style="font-size:18px">No Active Sprint</b>
              <span class="sub">Backlog execution mode</span>
            </div>
          </div>

          <!-- Two Column Grid: Milestones & Risks (Left) + Audit Trail (Right) -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start">
            <!-- Left Column -->
            <div style="display:flex;flex-direction:column;gap:18px">
              <!-- Milestones Card -->
              <div class="card" style="padding:20px;border-radius:16px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
                  <span style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--mu)">TIMELINE MILESTONES</span>
                  <span class="pill" style="font-size:11px;padding:3px 9px;background:#f3f4f6;color:var(--mu)">Manager Controls Active</span>
                </div>

                <div style="margin-bottom:14px">
                  \${milestones.length ? milestones.map(m => \`
                    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#f9fafb;border:1px solid var(--border);border-radius:10px;margin-bottom:8px">
                      <div>
                        <b>\${esc(m.title)}</b>
                        <div class="sub" style="font-size:11px">Target: \${esc(m.dueDate)}</div>
                      </div>
                      <span class="tag ok">\${esc(m.status || "Active")}</span>
                    </div>
                  \`).join("") : \`
                    <div class="sub" style="font-style:italic;padding:8px 0">No key timeline milestones defined.</div>
                  \`}
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <input id="ws-ms-title" placeholder="Add milestone title..." style="flex:1;min-width:180px;padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                  <input id="ws-ms-date" type="date" value="2026-11-29" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                  <button class="pill p" style="padding:9px 14px;font-size:12px;font-weight:700" onclick="addWorkspaceMilestone('\${p.id}')">Add Milestone</button>
                </div>
              </div>

              <!-- Risk Register Card -->
              <div class="card" style="padding:20px;border-radius:16px">
                <div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--mu);margin-bottom:12px">ACTIVE RISK REGISTER</div>

                <div style="margin-bottom:14px">
                  \${risks.length ? risks.map(r => \`
                    <div style="padding:10px 12px;background:#fff5f5;border:1px solid #fed7d7;border-radius:10px;margin-bottom:8px">
                      <div style="display:flex;align-items:center;justify-content:space-between">
                        <b>\${esc(r.title)}</b>
                        <span class="tag er">\${esc(r.impact)} Impact</span>
                      </div>
                      <div class="sub" style="font-size:11px;margin-top:4px">Likelihood: \${esc(r.likelihood)} · Status: \${esc(r.status || "Logged")}</div>
                    </div>
                  \`).join("") : \`
                    <div class="sub" style="font-style:italic;padding:8px 0">No risks logged. Maintain strict auditing protocols.</div>
                  \`}
                </div>

                <div style="border-top:1px dashed var(--border);padding-top:12px">
                  <label style="display:block;font-size:11px;font-weight:700;color:var(--mu);margin-bottom:6px">LOG NEW IMPEDIMENT RISK</label>
                  <input id="ws-risk-title" placeholder="e.g. Inbound API server throttling latency limits" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px;margin-bottom:8px">
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                    <select id="ws-risk-impact" style="flex:1;padding:8px 10px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                      <option value="Medium">Medium Impact</option>
                      <option value="High">High Impact</option>
                      <option value="Critical">Critical Impact</option>
                      <option value="Low">Low Impact</option>
                    </select>
                    <select id="ws-risk-likelihood" style="flex:1;padding:8px 10px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                      <option value="Medium">Medium Likelihood</option>
                      <option value="High">High Likelihood</option>
                      <option value="Low">Low Likelihood</option>
                    </select>
                    <button class="pill p" style="background:#7c3aed;color:#fff;border:none;padding:8px 16px;font-size:12px;font-weight:700" onclick="logWorkspaceRisk('\${p.id}')">Log Risk</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Column: Audit Trail -->
            <div class="card" style="padding:20px;border-radius:16px">
              <div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--mu);margin-bottom:14px">PROJECT WORK AUDIT TRAIL</div>
              <div style="display:flex;flex-direction:column;gap:12px;max-height:560px;overflow-y:auto;padding-right:6px">
                \${auditTrail.length ? auditTrail.map(at => \`
                  <div style="border-left:3px solid #7c3aed;padding-left:12px">
                    <div style="font-size:13px;font-weight:700;color:var(--tx)">\${esc(at.user)}</div>
                    <div style="font-size:12px;color:var(--tx);margin:2px 0">\${esc(at.action)}</div>
                    <div class="sub" style="font-size:11px">\${esc(at.timestamp)}</div>
                  </div>
                \`).join("") : \`
                  <div class="sub" style="font-style:italic">No audit events logged yet.</div>
                \`}
              </div>
            </div>
          </div>
        \`;
      } else if (currentWorkspaceTab === "backlog") {
        let displayTasks = tasks;
        if (backlogSearchQuery) {
          displayTasks = displayTasks.filter(t =>
            t.summary.toLowerCase().includes(backlogSearchQuery) ||
            t.id.toLowerCase().includes(backlogSearchQuery) ||
            (t.assignee && t.assignee.toLowerCase().includes(backlogSearchQuery))
          );
        }
        if (backlogTypeFilter !== "all") {
          displayTasks = displayTasks.filter(t => (t.type || "Task").toLowerCase() === backlogTypeFilter.toLowerCase());
        }
        if (backlogPriorityFilter !== "all") {
          displayTasks = displayTasks.filter(t => (t.priority || "Medium").toLowerCase() === backlogPriorityFilter.toLowerCase());
        }

        tabContentHtml = \`
          <!-- Quick Issue Creator Card -->
          <div class="card" style="padding:18px 22px;border-radius:16px;margin-bottom:18px">
            <div style="font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--mu);margin-bottom:10px">QUICK ISSUE CREATOR</div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
              <input id="ws-new-task-title" placeholder="What needs to be done? e.g. Build compliance cert vault key..." style="flex:2;min-width:240px;padding:9px 14px;border:1px solid var(--border);border-radius:10px;font-size:13px">
              <select id="ws-new-task-type" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                <option value="Task">Task</option>
                <option value="Bug">Bug</option>
                <option value="Feature">Feature</option>
              </select>
              <select id="ws-new-task-priority" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Low">Low</option>
              </select>
              <select id="ws-new-task-assignee" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:12px">
                <option value="Unassigned">Unassigned</option>
                \${allocatedEmps.map(e => \`<option value="\${esc(e.name)} (\${esc(e.designation)})">\${esc(e.name)}</option>\`).join("")}
              </select>
              <button class="pill p" style="background:#7c3aed;color:#fff;border:none;padding:9px 18px;font-weight:700" onclick="quickCreateBacklogIssue('\${p.id}')">+ Create Issue</button>
            </div>
          </div>

          <!-- Search and Filter Bar -->
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
            <div style="flex:1;min-width:220px;position:relative;display:flex;align-items:center">
              <span style="position:absolute;left:12px;color:var(--mu)">🔍</span>
              <input type="text" placeholder="Search backlog issues by ID, title or tags..." value="\${esc(backlogSearchQuery)}" oninput="backlogSearchQuery = this.value.toLowerCase(); renderProjectDetail('\${p.id}');" style="width:100%;padding:9px 14px 9px 36px;border:1px solid var(--border);border-radius:12px;font-size:13px;outline:none;background:#fff">
            </div>
            <select style="padding:9px 12px;border:1px solid var(--border);border-radius:12px;background:#fff;font-size:12px;font-weight:600" onchange="backlogTypeFilter = this.value; renderProjectDetail('\${p.id}');">
              <option value="all">All Issue Types</option>
              <option value="Task">Task</option>
              <option value="Bug">Bug</option>
              <option value="Feature">Feature</option>
            </select>
            <select style="padding:9px 12px;border:1px solid var(--border);border-radius:12px;background:#fff;font-size:12px;font-weight:600" onchange="backlogPriorityFilter = this.value; renderProjectDetail('\${p.id}');">
              <option value="all">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select style="padding:9px 12px;border:1px solid var(--border);border-radius:12px;background:#fff;font-size:12px;font-weight:600">
              <option>All Sprints &amp; Backlog</option>
            </select>
          </div>

          <!-- Backlog Table -->
          <div class="card" style="padding:0;overflow:hidden;border-radius:16px">
            <table style="width:100%;border-collapse:collapse;margin:0">
              <thead>
                <tr style="background:#f9fafb;border-bottom:1px solid var(--border)">
                  <th style="padding:12px 16px;width:36px;text-align:center"><input type="checkbox"></th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">ID</th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">SUMMARY</th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">TYPE</th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">PRIORITY</th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">ASSIGNEE</th>
                  <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:var(--mu);letter-spacing:.06em">STATUS</th>
                </tr>
              </thead>
              <tbody>
                \${displayTasks.map(t => {
                  const priColor = t.priority === "High" ? "#ea580c" : (t.priority === "Medium" ? "#0284c7" : "#64748b");
                  const priBg = t.priority === "High" ? "rgba(234, 88, 12, 0.1)" : (t.priority === "Medium" ? "rgba(2, 132, 199, 0.1)" : "rgba(100, 116, 139, 0.1)");
                  return \`
                    <tr style="border-bottom:1px solid var(--border);transition:background .12s" onmouseover="this.style.background='#f9fafb'" onmouseout="this.style.background='#fff'">
                      <td style="padding:12px 16px;text-align:center"><input type="checkbox"></td>
                      <td style="padding:12px 16px;font-weight:800;color:#7c3aed;font-size:12px">\${esc(t.id)}</td>
                      <td style="padding:12px 16px;font-weight:700;font-size:13px;color:var(--tx)">\${esc(t.summary)}</td>
                      <td style="padding:12px 16px"><span class="tag">\${esc(t.type || "Task")}</span></td>
                      <td style="padding:12px 16px"><span style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;background:\${priBg};color:\${priColor}">\${esc(t.priority || "Medium")}</span></td>
                      <td style="padding:12px 16px;font-size:12px;font-weight:600;color:var(--tx)">\${esc(t.assignee || "Unassigned")}</td>
                      <td style="padding:12px 16px">
                        <select onchange="onKanbanStatusChange('\${p.id}', '\${t.id}', this.value)" style="border:1px solid var(--border);border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;color:var(--tx);background:#fff">
                          <option value="To Do" \${t.status === 'To Do' ? 'selected' : ''}>To Do</option>
                          <option value="In Progress" \${t.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                          <option value="In Review" \${t.status === 'In Review' ? 'selected' : ''}>In Review</option>
                          <option value="Testing" \${t.status === 'Testing' ? 'selected' : ''}>Testing</option>
                          <option value="Completed" \${t.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                      </td>
                    </tr>
                  \`;
                }).join("")}
              </tbody>
            </table>
          </div>
        \`;
      } else if (currentWorkspaceTab === "board") {
        function renderKanbanCard(t) {
          const priColor = t.priority === "High" ? "#ea580c" : (t.priority === "Medium" ? "#0284c7" : "#64748b");
          const priBg = t.priority === "High" ? "rgba(234, 88, 12, 0.1)" : (t.priority === "Medium" ? "rgba(2, 132, 199, 0.1)" : "rgba(100, 116, 139, 0.1)");
          const isDone = t.status === "Completed";
          const nextBtn = t.status === "To Do" ? \`<button class="pill" style="padding:4px 9px;font-size:11px" onclick="onKanbanStatusChange('\${p.id}', '\${t.id}', 'In Progress')">Start →</button>\`
                        : (t.status === "In Progress" ? \`<button class="pill" style="padding:4px 9px;font-size:11px" onclick="onKanbanStatusChange('\${p.id}', '\${t.id}', 'In Review')">Review →</button>\`
                        : (t.status === "In Review" ? \`<button class="pill" style="padding:4px 9px;font-size:11px" onclick="onKanbanStatusChange('\${p.id}', '\${t.id}', 'Testing')">Test →</button>\`
                        : (t.status === "Testing" ? \`<button class="pill ok" style="padding:4px 9px;font-size:11px" onclick="onKanbanStatusChange('\${p.id}', '\${t.id}', 'Completed')">Done ✓</button>\`
                        : \`<button class="pill" style="padding:4px 9px;font-size:11px" onclick="onKanbanStatusChange('\${p.id}', '\${t.id}', 'To Do')">Reopen</button>\`)));

          return \`
            <div class="ws-issue-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span class="proj-key-pill" style="font-size:10px">\${esc(t.id)}</span>
                <div style="display:flex;gap:4px">
                  <span class="tag" style="font-size:9px">\${esc(t.type || "TASK")}</span>
                  <span style="font-size:9px;font-weight:800;padding:2px 6px;border-radius:4px;background:\${priBg};color:\${priColor}">\${esc(t.priority || "MEDIUM")}</span>
                </div>
              </div>

              <div class="ws-issue-title">\${esc(t.summary)}</div>

              <div class="sub" style="font-size:11px">
                Assignee: <b>\${esc(t.assignee || "Unassigned")}</b>
              </div>

              \${t.reviewer ? \`
                <div style="font-size:10px;padding:3px 8px;border-radius:6px;background:#fdf2f8;color:#be185d;font-weight:600">
                  @ Reviewer: \${esc(t.reviewer)}
                </div>
              \` : ""}

              \${t.tester ? \`
                <div style="font-size:10px;padding:3px 8px;border-radius:6px;background:#fffbeb;color:#b45309;font-weight:600">
                  ⊙ Tester: \${esc(t.tester)}
                </div>
              \` : ""}

              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;padding-top:6px;border-top:1px solid #f1f5f9">
                <select onchange="onKanbanStatusChange('\${p.id}', '\${t.id}', this.value)" style="border:1px solid var(--border);border-radius:6px;padding:3px 6px;font-size:11px;font-weight:700;color:var(--tx);background:#fff">
                  <option value="To Do" \${t.status === 'To Do' ? 'selected' : ''}>To Do</option>
                  <option value="In Progress" \${t.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                  <option value="In Review" \${t.status === 'In Review' ? 'selected' : ''}>In Review</option>
                  <option value="Testing" \${t.status === 'Testing' ? 'selected' : ''}>Testing</option>
                  <option value="Completed" \${t.status === 'Completed' ? 'selected' : ''}>Completed</option>
                </select>
                \${nextBtn}
              </div>
            </div>
          \`;
        }

        tabContentHtml = \`
          <!-- Board Controls -->
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:10px">
            <div style="display:flex;gap:6px">
              <button class="pill on" style="border-radius:8px;padding:6px 14px;font-weight:700">Kanban Board</button>
              <button class="pill" style="border:none;box-shadow:none;padding:6px 14px" onclick="toast('Scrum Board active sprint empty')">Scrum Board</button>
            </div>
            <div class="sub" style="font-size:12px">ⓘ Move states inside issue panels directly.</div>
          </div>

          <!-- 5 Columns Kanban Grid -->
          <div class="ws-kanban-grid">
            <!-- TO DO -->
            <div class="ws-kanban-col">
              <div class="ws-kanban-col-hd">
                <span>TO DO</span>
                <span class="tag">\${toDoTasks.length}</span>
              </div>
              \${toDoTasks.length ? toDoTasks.map(renderKanbanCard).join("") : \`<div class="sub" style="text-align:center;padding:30px 0;font-style:italic">No cards in To Do</div>\`}
            </div>

            <!-- IN PROGRESS -->
            <div class="ws-kanban-col">
              <div class="ws-kanban-col-hd">
                <span>IN PROGRESS</span>
                <span class="tag">\${inProgressTasks.length}</span>
              </div>
              \${inProgressTasks.length ? inProgressTasks.map(renderKanbanCard).join("") : \`<div class="sub" style="text-align:center;padding:30px 0;font-style:italic">No cards in In Progress</div>\`}
            </div>

            <!-- IN REVIEW -->
            <div class="ws-kanban-col">
              <div class="ws-kanban-col-hd">
                <span>IN REVIEW</span>
                <span class="tag">\${inReviewTasks.length}</span>
              </div>
              \${inReviewTasks.length ? inReviewTasks.map(renderKanbanCard).join("") : \`<div class="sub" style="text-align:center;padding:30px 0;font-style:italic">No cards in In Review</div>\`}
            </div>

            <!-- TESTING -->
            <div class="ws-kanban-col">
              <div class="ws-kanban-col-hd">
                <span>TESTING</span>
                <span class="tag">\${testingTasks.length}</span>
              </div>
              \${testingTasks.length ? testingTasks.map(renderKanbanCard).join("") : \`<div class="sub" style="text-align:center;padding:30px 0;font-style:italic">No cards in Testing</div>\`}
            </div>

            <!-- COMPLETED -->
            <div class="ws-kanban-col">
              <div class="ws-kanban-col-hd">
                <span>COMPLETED</span>
                <span class="tag ok">\${completedTasks.length}</span>
              </div>
              \${completedTasks.length ? completedTasks.map(renderKanbanCard).join("") : \`<div class="sub" style="text-align:center;padding:30px 0;font-style:italic">No cards in Completed</div>\`}
            </div>
          </div>
        \`;
      } else if (currentWorkspaceTab === "team") {
        tabContentHtml = \`
          <!-- Operating Team Resource Allocation % Chart -->
          <div class="alloc-chart-wrapper">
            <div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--mu);margin-bottom:16px">
              OPERATING TEAM RESOURCE ALLOCATION %
            </div>

            <div style="display:flex;gap:12px;align-items:flex-end">
              <!-- Y-Axis Scale -->
              <div style="display:flex;flex-direction:column;justify-content:space-between;height:200px;font-size:11px;font-weight:700;color:var(--mu);padding-bottom:28px">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              <!-- Bar Container -->
              <div style="flex:1">
                <div class="alloc-bar-container">
                  \${allocatedEmps.map(emp => \`
                    <div class="alloc-bar-col">
                      <div class="alloc-bar-pillar" style="height:100%" title="\${esc(emp.name)}: 100% allocation"></div>
                      <span style="font-size:11px;font-weight:700;color:var(--tx);margin-top:6px">\${esc(emp.name.split(" ")[0])}</span>
                    </div>
                  \`).join("")}
                </div>
              </div>
            </div>

            <!-- Legend & Overload Note -->
            <div style="margin-top:16px;text-align:center">
              <div style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:var(--tx);margin-bottom:6px">
                <span style="width:10px;height:10px;background:#ea580c;border-radius:2px"></span>
                <span>Allocation</span>
              </div>
              <div class="sub" style="font-size:11px">
                Allocations above 100% represent overloaded team members across multiple simultaneous enterprise project pipelines.
              </div>
            </div>
          </div>

          <!-- Capacity Cards Grid -->
          <div class="alloc-card-grid">
            \${allocatedEmps.map(emp => \`
              <div class="card" style="padding:16px;border-radius:14px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div style="width:34px;height:34px;border-radius:50%;background:\${emp.avatarBg};color:\${emp.avatarColor};font-weight:800;font-size:12px;display:grid;place-items:center">
                      \${esc(emp.initials)}
                    </div>
                    <div>
                      <div style="font-weight:800;font-size:13px;color:var(--tx)">\${esc(emp.name)}</div>
                      <div class="sub" style="font-size:11px">\${esc(emp.designation)}</div>
                    </div>
                  </div>
                  <span class="tag \${emp.roleBadge === 'Lead' ? 'ok' : ''}">\${esc(emp.roleBadge || 'Member')}</span>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border);font-size:11px">
                  <div>
                    <span class="sub">CAPACITY</span>
                    <div style="font-weight:700;color:var(--tx);margin-top:2px">\${esc(emp.capacity || "40 hrs/wk")}</div>
                  </div>
                  <div style="text-align:right">
                    <span class="sub">AVAILABILITY</span>
                    <div style="font-weight:700;color:var(--ok);margin-top:2px">\${esc(emp.availability || "100%")}</div>
                  </div>
                </div>
              </div>
            \`).join("")}
          </div>
        \`;
      } else if (currentWorkspaceTab === "docs") {
        tabContentHtml = \`
          <div class="card" style="padding:22px;border-radius:16px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
              <span style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--mu)">PROJECT ARCHITECTURE &amp; DOCUMENTATION</span>
              <button class="pill p" style="background:#7c3aed;color:#fff;border:none;padding:6px 16px;font-weight:700" onclick="saveWorkspaceDocs('\${p.id}')">Save Docs</button>
            </div>
            <textarea id="ws-docs-textarea" rows="12" style="width:100%;padding:14px;border:1px solid var(--border);border-radius:12px;font-family:ui-monospace, monospace;font-size:13px;line-height:1.6;color:var(--tx)">\${esc(p.docs || AGENTA_PROJECT_SEED.docs)}</textarea>
          </div>
        \`;
      }

      shell.innerHTML = \`
        <!-- Workspace Top Bar -->
        <div class="ws-topbar">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <button class="pill" onclick="closeProjectWorkspace()" style="padding:6px 12px;font-size:14px;font-weight:800" title="Back to Project Hub">↺</button>
            <span class="proj-key-pill">\${esc(key)}</span>
            <div>
              <div style="font-size:20px;font-weight:800;color:var(--tx)">\${esc(p.name)}</div>
              <div class="sub" style="font-size:12px">\${esc(p.description || "Research AI agents and Intelligent automation.")}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
            <span style="font-size:12px;color:var(--mu);font-weight:600">👤 Lead: <b style="color:var(--tx)">\${esc(leadName)}</b></span>
            <span style="font-size:12px;color:var(--mu);font-weight:600">📅 Ends \${esc(p.deadline || "2026-12-12")}</span>
            <button class="pill" onclick="liveSyncProject('\${p.id}')" style="font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px">↺ Live Sync</button>
          </div>
        </div>

        <!-- 5 Workspace Navigation Tabs -->
        <div class="ws-tabs-bar">
          <button class="ws-tab-btn \${currentWorkspaceTab === 'overview' ? 'active' : ''}" onclick="switchWorkspaceTab('overview')">▦ Overview</button>
          <button class="ws-tab-btn \${currentWorkspaceTab === 'backlog' ? 'active' : ''}" onclick="switchWorkspaceTab('backlog')">📋 Backlog</button>
          <button class="ws-tab-btn \${currentWorkspaceTab === 'board' ? 'active' : ''}" onclick="switchWorkspaceTab('board')">🗂 Board Views</button>
          <button class="ws-tab-btn \${currentWorkspaceTab === 'team' ? 'active' : ''}" onclick="switchWorkspaceTab('team')">👥 Team Allocations</button>
          <button class="ws-tab-btn \${currentWorkspaceTab === 'docs' ? 'active' : ''}" onclick="switchWorkspaceTab('docs')">📖 Docs</button>
        </div>

        <!-- Workspace Tab View Content -->
        <div>
          \${tabContentHtml}
        </div>
      \`;
    }
`;

// Locate where renderProjectsSection starts and where renderProjectDetail ends
const startMarker = "function renderProjectsSection() {";
const endMarker = "function openNewProjectModal(editProjectId = null) {";

const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);

if (sIdx !== -1 && eIdx !== -1) {
  html = html.slice(0, sIdx) + newImplementation + "\n\n    " + html.slice(eIdx);
  fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
  console.log("Successfully replaced project hub and workspace implementation!");
} else {
  console.error("Could not find markers: sIdx=" + sIdx + ", eIdx=" + eIdx);
}
