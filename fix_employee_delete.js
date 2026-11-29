const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// 1. Update seedDefaultCompanyData to respect deleted_employee_ids and deleted_employee_emails
const oldSeedEmps = `DEFAULT_COMPANY_EMPLOYEES.forEach(seedEmp => {
          const exists = db.employees.find(e => e.id === seedEmp.id || (e.email && e.email.toLowerCase() === seedEmp.email.toLowerCase()));
          if (!exists) {
            db.employees.push({ ...seedEmp });
            changed = true;
          }
        });`;

const newSeedEmps = `db.deleted_employee_ids = db.deleted_employee_ids || [];
        db.deleted_employee_emails = db.deleted_employee_emails || [];

        DEFAULT_COMPANY_EMPLOYEES.forEach(seedEmp => {
          const isDeleted = db.deleted_employee_ids.includes(seedEmp.id) ||
                            db.deleted_employee_emails.includes((seedEmp.email || "").toLowerCase());
          if (isDeleted) return;

          const exists = db.employees.find(e => e.id === seedEmp.id || (e.email && e.email.toLowerCase() === seedEmp.email.toLowerCase()));
          if (!exists) {
            db.employees.push({ ...seedEmp });
            changed = true;
          }
        });`;

if (html.includes(oldSeedEmps)) {
  html = html.replace(oldSeedEmps, newSeedEmps);
  console.log("Updated seedDefaultCompanyData to respect deleted employee records.");
}

// 2. Update removeEmployeeByEmail in HynaDB
const oldRemoveEmp = `removeEmployeeByEmail(email) {
        const db = this.load();
        const norm = (email || "").trim().toLowerCase();
        const target = db.employees.find(e => (e.email || "").toLowerCase() === norm);
        if (!target) return;
        const empId = target.id;
        db.employees = db.employees.filter(e => e.id !== empId);
        const affectedProjects = new Set(db.project_members.filter(pm => pm.employee_id === empId).map(pm => pm.project_id));
        db.project_members = db.project_members.filter(pm => pm.employee_id !== empId);
        db.module_assignments = db.module_assignments.filter(ma => ma.employee_id !== empId);
        affectedProjects.forEach(pid => this.recalculateProjectProgressInDB(db, pid));
        this.save(db);
      },`;

const newRemoveEmp = `removeEmployeeByEmail(email) {
        const db = this.load();
        const norm = (email || "").trim().toLowerCase();
        const target = db.employees.find(e => (e.email || "").toLowerCase() === norm || e.id === email);
        if (!target) return;
        const empId = target.id;
        db.deleted_employee_ids = db.deleted_employee_ids || [];
        db.deleted_employee_emails = db.deleted_employee_emails || [];
        if (!db.deleted_employee_ids.includes(empId)) db.deleted_employee_ids.push(empId);
        if (target.email && !db.deleted_employee_emails.includes(target.email.toLowerCase())) {
          db.deleted_employee_emails.push(target.email.toLowerCase());
        }

        db.employees = db.employees.filter(e => e.id !== empId);
        if (Array.isArray(db.attendance)) {
          db.attendance = db.attendance.filter(a => a.employee_id !== empId && (a.employee_email || "").toLowerCase() !== (target.email || "").toLowerCase());
        }
        if (Array.isArray(db.project_members)) {
          db.project_members = db.project_members.filter(pm => pm.employee_id !== empId);
        }
        if (Array.isArray(db.module_assignments)) {
          db.module_assignments = db.module_assignments.filter(ma => ma.employee_id !== empId);
        }
        this.save(db);
      },`;

if (html.includes(oldRemoveEmp)) {
  html = html.replace(oldRemoveEmp, newRemoveEmp);
  console.log("Updated HynaDB.removeEmployeeByEmail to record deleted_employee_ids and clean up references.");
}

// 3. Make sure renderEmployees starts with syncEFromDB()
const oldRenderEmpsStart = `function renderEmployees() {
      const activeCount = E.length;`;

const newRenderEmpsStart = `function renderEmployees() {
      syncEFromDB();
      const activeCount = E.length;`;

if (html.includes(oldRenderEmpsStart)) {
  html = html.replace(oldRenderEmpsStart, newRenderEmpsStart);
  console.log("Updated renderEmployees to syncEFromDB() on every render.");
}

// 4. Replace deleteEmp with confirmDeleteEmployee and executeDeleteEmployee
const oldDeleteEmpFunc = `    function deleteEmp(idx) {
      const actor = typeof HynaDB !== "undefined" ? HynaDB.resolveCurrentUser() : null;
      if (!HynaDB.isAdmin(actor)) {
        toast("Access Denied: Only CEO / Super Admin can remove employees");
        return;
      }
      if (confirm(\`Remove \${E[idx][1]} from the directory?\`)) {
        const name = E[idx][1];
        const email = E[idx][4];
        E.splice(idx, 1);
        if (typeof HynaDB !== "undefined") {
          HynaDB.removeEmployeeByEmail(email);
        }
        renderEmployees();
        if (typeof renderProjectsSection === "function") renderProjectsSection();
        toast(\`Removed \${name}\`);
      }
    }`;

const newDeleteEmpFunc = `    function confirmDeleteEmployee(email, name) {
      const actor = typeof HynaDB !== "undefined" ? HynaDB.resolveCurrentUser() : null;
      if (!HynaDB.isAdmin(actor)) {
        toast("Access Denied: Only CEO / Super Admin can remove employees");
        return;
      }
      const box = $("#modal-box");
      if (box) {
        box.classList.remove("wide");
        box.innerHTML = \`
          <div class="hd" style="border-bottom:1px solid var(--border);padding-bottom:12px;margin-bottom:16px">
            <h2 style="color:var(--er);display:flex;align-items:center;gap:8px"><span>🗑</span> Remove Employee</h2>
            <button class="pill" onclick="closeModal()">✕</button>
          </div>
          <div style="margin-bottom:18px">
            <p style="font-size:14px;color:var(--tx);margin:0 0 8px 0">
              Are you sure you want to remove <b>"\${esc(name)}"</b> (\${esc(email)}) from the company directory?
            </p>
            <p class="sub" style="font-size:12px;color:var(--mu);margin:0">
              This will remove this employee from staff lists, attendance shift logs, and all project assignments.
            </p>
          </div>
          <div class="top" style="justify-content:flex-end;gap:10px;border-top:1px solid var(--border);padding-top:14px">
            <button class="pill" onclick="closeModal()">Cancel</button>
            <button class="pill er" style="background:#dc2626;color:#ffffff;border:none;padding:8px 18px;font-weight:700" onclick="executeDeleteEmployee('\${esc(email)}')">Remove Employee</button>
          </div>
        \`;
        $("#modal-layer").classList.remove("hide");
      } else {
        if (confirm("Remove " + name + " from the directory?")) {
          executeDeleteEmployee(email);
        }
      }
    }

    function executeDeleteEmployee(email) {
      const actor = typeof HynaDB !== "undefined" ? HynaDB.resolveCurrentUser() : null;
      if (!HynaDB.isAdmin(actor)) {
        toast("Access Denied: Only CEO / Super Admin can remove employees");
        return;
      }
      try {
        if (typeof HynaDB !== "undefined") {
          HynaDB.removeEmployeeByEmail(email);
        }
        syncEFromDB();
        renderEmployees();
        if (typeof renderAttendance === "function") renderAttendance();
        if (typeof renderProjectsSection === "function") renderProjectsSection();
        if (typeof closeModal === "function") closeModal();
        toast("Employee successfully removed from directory");
      } catch (err) {
        toast("Error removing employee: " + err.message);
      }
    }

    function deleteEmp(idx) {
      if (!E[idx]) return;
      const name = E[idx][1];
      const email = E[idx][4];
      confirmDeleteEmployee(email, name);
    }`;

if (html.includes(oldDeleteEmpFunc)) {
  html = html.replace(oldDeleteEmpFunc, newDeleteEmpFunc);
  console.log("Replaced deleteEmp with in-app confirmDeleteEmployee modal.");
}

// 5. Update delete button click in table and cards to call confirmDeleteEmployee directly
const oldTbodyBtn = `<button class="pill er" onclick="deleteEmp(\${idx})">Remove</button>`;
const newTbodyBtn = `<button class="pill er" onclick="confirmDeleteEmployee('\${esc(e[4])}', '\${esc(e[1])}')">Remove</button>`;

if (html.includes(oldTbodyBtn)) {
  html = html.replace(oldTbodyBtn, newTbodyBtn);
  console.log("Updated employee table Remove button.");
}

const oldCardBtn = `<button class="pill er" style="padding:4px 8px;font-size:11px" onclick="deleteEmp(\${idx})">Del</button>`;
const newCardBtn = `<button class="pill er" style="padding:4px 8px;font-size:11px" onclick="confirmDeleteEmployee('\${esc(e[4])}', '\${esc(e[1])}')">Del</button>`;

if (html.includes(oldCardBtn)) {
  html = html.replace(oldCardBtn, newCardBtn);
  console.log("Updated employee card Del button.");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("dashboard.html updated successfully with robust employee delete feature!");
