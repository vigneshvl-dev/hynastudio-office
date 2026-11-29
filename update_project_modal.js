const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// Update HynaDB.createProject to initialize key, health, lead_name, allocated_count, tasks, milestones, risks, audit_trail
const oldCreateProjectStart = `createProject(payload, actor) {
        this.assertAdmin(actor);
        const db = this.load();
        const now = new Date().toISOString();
        const projectId = uid("p");
        const priorityColor = payload.priority === "High" ? "#ef4444" : payload.priority === "Medium" ? "#f59e0b" : "#3b82f6";

        const uniqueMembers = Array.from(new Set(payload.memberIds || (payload.leadId ? [payload.leadId] : [])));
        const validLeadId = payload.leadId && db.employees.some(e => e.id === payload.leadId)
          ? payload.leadId
          : (uniqueMembers.find(id => db.employees.some(e => e.id === id)) || null);
        if (validLeadId && !uniqueMembers.includes(validLeadId)) {
          uniqueMembers.unshift(validLeadId);
        }

        const project = {
          id: projectId,
          name: payload.name,
          description: payload.description || "",
          icon: payload.icon || "🚀",
          iconBg: "#eff6ff",
          iconColor: "#2563eb",
          start: payload.start || toDisplayDate(new Date().toISOString().slice(0, 10)),
          deadline: payload.deadline || "",
          amount: payload.amount || "₹0",
          status: payload.status || "Active",
          priority: payload.priority || "Medium",
          priorityColor,
          lead_id: validLeadId,
          progress: 0,
          total_modules: 0,
          completed_modules: 0,
          completed_at: null,
          created_by: actor.email,
          created_at: now,
          updated_at: now
        };`;

const newCreateProjectStart = `createProject(payload, actor) {
        this.assertAdmin(actor);
        const db = this.load();
        const now = new Date().toISOString();
        const projectId = uid("p");
        const priorityColor = payload.priority === "High" ? "#ef4444" : payload.priority === "Medium" ? "#f59e0b" : "#3b82f6";

        const uniqueMembers = Array.from(new Set(payload.memberIds && payload.memberIds.length ? payload.memberIds : (payload.leadId ? [payload.leadId] : db.employees.map(e => e.id))));
        const validLeadId = payload.leadId && db.employees.some(e => e.id === payload.leadId)
          ? payload.leadId
          : (uniqueMembers.find(id => db.employees.some(e => e.id === id)) || (db.employees[0] ? db.employees[0].id : null));
        if (validLeadId && !uniqueMembers.includes(validLeadId)) {
          uniqueMembers.unshift(validLeadId);
        }

        const leadEmp = db.employees.find(e => e.id === validLeadId);
        const leadName = leadEmp ? leadEmp.name + " (" + (leadEmp.designation || "Engineering") + ")" : "Vignesh V.L (Software Engineering)";
        const projKey = (payload.key || payload.name.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 6) || "PROJ");

        const defaultTasks = [
          { id: projKey + "-101", summary: "Project Architecture & Requirements", type: "Task", priority: "High", assignee: leadName, status: "To Do" },
          { id: projKey + "-102", summary: "Core Module Implementation", type: "Task", priority: "Medium", assignee: "Unassigned", status: "To Do" },
          { id: projKey + "-103", summary: "Integration & Security Testing", type: "Task", priority: "Medium", assignee: "Unassigned", status: "To Do" }
        ];

        const project = {
          id: projectId,
          key: projKey,
          name: payload.name,
          description: payload.description || "",
          icon: payload.icon || "🚀",
          iconBg: "#eff6ff",
          iconColor: "#2563eb",
          start: payload.start || toDisplayDate(new Date().toISOString().slice(0, 10)),
          deadline: payload.deadline || "",
          amount: payload.amount || "₹0",
          status: payload.status || "Active",
          health: "ON TRACK",
          priority: payload.priority || "Medium",
          priorityColor,
          lead_id: validLeadId,
          lead_name: leadName,
          allocated_count: uniqueMembers.length,
          tasks: payload.tasks && payload.tasks.length ? payload.tasks : defaultTasks,
          milestones: [],
          risks: [],
          audit_trail: [
            {
              id: uid("at"),
              user: actor.name || "CEO",
              action: "Created project " + payload.name + " (" + projKey + ")",
              timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ],
          docs: "### " + payload.name + "\\n\\nProject scope and architecture notes.",
          progress: 0,
          total_modules: 0,
          completed_modules: 0,
          completed_at: null,
          created_by: actor.email,
          created_at: now,
          updated_at: now
        };`;

if (html.includes(oldCreateProjectStart)) {
  html = html.replace(oldCreateProjectStart, newCreateProjectStart);
  console.log("Updated HynaDB.createProject with full workspace fields.");
} else {
  console.log("oldCreateProjectStart not matched directly, checking...");
}

// Add member picker and project modal helper functions
const modalFunctions = `
    function renderModalMemberPicker(selectedLeadId, selectedMemberIds) {
      const db = HynaDB.load();
      const leadBox = $("#np-lead-picker");
      const membersBox = $("#np-members-picker");
      const emps = db.employees.length ? db.employees : DEFAULT_COMPANY_EMPLOYEES;

      if (leadBox) {
        leadBox.innerHTML = emps.map(emp => {
          const isSelected = selectedLeadId === emp.id;
          return \`
            <label class="proj-member-chip \${isSelected ? 'selected' : ''}" style="cursor:pointer">
              <input type="radio" name="np-project-lead" value="\${esc(emp.id)}" \${isSelected ? 'checked' : ''} onchange="onModalLeadRadioChange(this.value)" style="accent-color:var(--ac);margin:0">
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">
                <b>\${esc(emp.name)}</b><br>
                <small class="sub" style="font-size:10px">\${esc(emp.designation)} · \${esc(emp.email)}</small>
              </span>
              <span class="proj-lead-badge \${isSelected ? 'show' : ''}" style="display:\${isSelected ? 'inline-block' : 'none'}">LEAD</span>
            </label>
          \`;
        }).join("");
      }

      if (membersBox) {
        const memSet = new Set(Array.isArray(selectedMemberIds) && selectedMemberIds.length ? selectedMemberIds : emps.map(e => e.id));
        membersBox.innerHTML = emps.map(emp => {
          const isChecked = memSet.has(emp.id);
          return \`
            <label class="proj-member-chip \${isChecked ? 'selected' : ''}" style="cursor:pointer">
              <input type="checkbox" class="np-member-checkbox" value="\${esc(emp.id)}" \${isChecked ? 'checked' : ''} onchange="this.closest('.proj-member-chip').classList.toggle('selected', this.checked)" style="accent-color:var(--ac);margin:0">
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">
                <b>\${esc(emp.name)}</b><br>
                <small class="sub" style="font-size:10px">\${esc(emp.designation)}</small>
              </span>
            </label>
          \`;
        }).join("");
      }
    }

    function onModalLeadRadioChange(leadId) {
      document.querySelectorAll('#np-lead-picker .proj-member-chip').forEach(chip => {
        const radio = chip.querySelector('input[type="radio"]');
        const badge = chip.querySelector('.proj-lead-badge');
        if (radio && radio.value === leadId) {
          chip.classList.add('selected');
          if (badge) badge.style.display = 'inline-block';
        } else {
          chip.classList.remove('selected');
          if (badge) badge.style.display = 'none';
        }
      });
      // Also ensure lead is checked in team members
      const memberCb = document.querySelector(\`.np-member-checkbox[value="\${leadId}"]\`);
      if (memberCb && !memberCb.checked) {
        memberCb.checked = true;
        memberCb.closest('.proj-member-chip').classList.add('selected');
      }
    }

    function selectAllModalMembers(check) {
      document.querySelectorAll('.np-member-checkbox').forEach(cb => {
        cb.checked = check;
        cb.closest('.proj-member-chip').classList.toggle('selected', check);
      });
    }

    function getSelectedModalLeadId() {
      const radio = document.querySelector('input[name="np-project-lead"]:checked');
      return radio ? radio.value : null;
    }

    function getSelectedModalMemberIds() {
      const cbs = document.querySelectorAll('.np-member-checkbox:checked');
      return Array.from(cbs).map(cb => cb.value);
    }
`;

// Insert modalFunctions before openNewProjectModal
if (!html.includes('function renderModalMemberPicker(')) {
  html = html.replace('function openNewProjectModal(', modalFunctions + '\n    function openNewProjectModal(');
  console.log("Added modal member & lead picker functions.");
}

// Enhance openNewProjectModal body to have both LEAD picker and MEMBER picker
const newModalBody = `function openNewProjectModal(editProjectId = null) {
      const actor = HynaDB.resolveCurrentUser();
      if (!HynaDB.isAdmin(actor)) {
        toast("Only CEO/Admin can create or edit projects");
        return;
      }

      const db = HynaDB.load();
      const existing = editProjectId ? db.projects.find(p => p.id === editProjectId) : null;
      const existingLeadId = existing ? existing.lead_id : (db.employees[0] ? db.employees[0].id : null);
      const existingMembers = existing ? (existing.members ? existing.members.map(m => m.id) : (db.project_members.filter(pm => pm.project_id === existing.id).map(pm => pm.employee_id))) : db.employees.map(e => e.id);

      const box = $("#modal-box");
      box.classList.add("wide");
      box.innerHTML = \`
        <div class="hd" style="border-bottom:1px solid var(--border);padding-bottom:12px;margin-bottom:16px">
          <h2>\${existing ? 'Edit Project &amp; Project Lead' : 'Create New Project'}</h2>
          <button class="pill" onclick="closeModal()">✕</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;max-height:70vh;overflow-y:auto;padding-right:4px">
          <div>
            <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">PROJECT NAME</label>
            <input id="np-name" value="\${esc(existing ? existing.name : '')}" placeholder="e.g. Autonomous Workflow Agents" style="width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:10px">
          </div>

          <div>
            <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">PROJECT DESCRIPTION</label>
            <textarea id="np-desc" rows="2" placeholder="Project scope, objectives, and deliverables…" style="width:100%;padding:10px 14px;border:1px solid var(--border);border-radius:10px">\${esc(existing ? (existing.description || '') : '')}</textarea>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">START DATE</label>
              <input id="np-start" type="date" value="\${esc(existing ? (toISODate(existing.start) || '2026-11-28') : '2026-11-28')}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px">
            </div>
            <div>
              <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">DEADLINE</label>
              <input id="np-deadline" type="date" value="\${esc(existing ? (toISODate(existing.deadline) || '2026-12-15') : '2026-12-15')}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px">
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
            <div>
              <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">PROJECT AMOUNT</label>
              <input id="np-amount" value="\${esc(existing ? existing.amount : '₹5,00,000')}" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px">
            </div>
            <div>
              <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">STATUS</label>
              <select id="np-status" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px">
                <option value="Active" \${!existing || existing.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Design" \${existing && existing.status === 'Design' ? 'selected' : ''}>Design</option>
                <option value="Brief" \${existing && existing.status === 'Brief' ? 'selected' : ''}>Brief</option>
                <option value="Completed" \${existing && existing.status === 'Completed' ? 'selected' : ''}>Completed</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mu);margin-bottom:6px">PRIORITY</label>
              <select id="np-priority" style="width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px">
                <option value="High" \${existing && existing.priority === 'High' ? 'selected' : ''}>● High</option>
                <option value="Medium" \${!existing || existing.priority === 'Medium' ? 'selected' : ''}>● Medium</option>
                <option value="Low" \${existing && existing.priority === 'Low' ? 'selected' : ''}>● Low</option>
              </select>
            </div>
          </div>

          <!-- Project Lead Single-Select (Only ONE employee selectable) -->
          <div style="border:1px solid var(--border);border-radius:14px;padding:14px;background:#fcfcfd">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <label style="font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--mu)">ASSIGN PROJECT LEAD (CHOOSE ONE EMPLOYEE AS PROJECT LEAD)</label>
            </div>
            <div id="np-lead-picker" class="proj-member-grid" style="max-height:160px"></div>
          </div>

          <!-- Assign Project Members (All selected can see this project) -->
          <div style="border:1px solid var(--border);border-radius:14px;padding:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <label style="font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--mu)">ASSIGN PROJECT MEMBERS (ONLY SELECTED MEMBERS CAN SEE THIS PROJECT)</label>
              <div style="display:flex;gap:6px">
                <button type="button" class="pill" style="padding:3px 8px;font-size:10px" onclick="selectAllModalMembers(true)">Select All</button>
                <button type="button" class="pill" style="padding:3px 8px;font-size:10px" onclick="selectAllModalMembers(false)">Deselect</button>
              </div>
            </div>
            <div id="np-members-picker" class="proj-member-grid" style="max-height:160px"></div>
          </div>
        </div>

        <div class="top" style="margin-top:18px;justify-content:flex-end;border-top:1px solid var(--border);padding-top:14px">
          <button class="pill" onclick="closeModal()">Cancel</button>
          <button class="pill p" style="background:#d92662;color:#fff;border:none;box-shadow:0 2px 10px rgba(217,38,98,0.3);padding:8px 18px;font-weight:700" onclick="saveNewProjectItem('\${existing ? existing.id : ''}')">\${existing ? 'Save Changes' : '+ Create Project'}</button>
        </div>
      \`;
      renderModalMemberPicker(existingLeadId, existingMembers);
      $("#modal-layer").classList.remove("hide");
    }`;

// Replace openNewProjectModal definition
const modalStart = "function openNewProjectModal(editProjectId = null) {";
const modalEnd = "function saveNewProjectItem(editProjectId = \"\") {";

const mS = html.indexOf(modalStart);
const mE = html.indexOf(modalEnd);

if (mS !== -1 && mE !== -1) {
  html = html.slice(0, mS) + newModalBody + "\n\n    " + html.slice(mE);
  console.log("Successfully updated openNewProjectModal with both Project Lead and Members picker!");
} else {
  console.log("Could not find openNewProjectModal markers");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("File saved successfully.");
