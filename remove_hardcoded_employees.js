const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

// 1. Update renderModalMemberPicker to remove all hardcoded employee fallback and use strictly db.employees
const oldPicker = `    function renderModalMemberPicker(selectedLeadId, selectedMemberIds) {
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
    }`;

const newPicker = `    function renderModalMemberPicker(selectedLeadId, selectedMemberIds) {
      const db = HynaDB.load();
      const leadBox = $("#np-lead-picker");
      const membersBox = $("#np-members-picker");
      const emps = Array.isArray(db.employees) ? db.employees : [];

      if (leadBox) {
        if (!emps.length) {
          leadBox.innerHTML = \`<div class="sub" style="font-size:12px;padding:8px 4px;color:var(--mu);grid-column:1/-1">No employees in directory yet. Add team members from the Employees section first.</div>\`;
        } else {
          leadBox.innerHTML = emps.map(emp => {
            const isSelected = selectedLeadId === emp.id;
            return \`
              <label class="proj-member-chip \${isSelected ? 'selected' : ''}" style="cursor:pointer">
                <input type="radio" name="np-project-lead" value="\${esc(emp.id)}" \${isSelected ? 'checked' : ''} onchange="onModalLeadRadioChange(this.value)" style="accent-color:var(--ac);margin:0">
                <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">
                  <b>\${esc(emp.name)}</b><br>
                  <small class="sub" style="font-size:10px">\${esc(emp.designation || 'Staff')} · \${esc(emp.email)}</small>
                </span>
                <span class="proj-lead-badge \${isSelected ? 'show' : ''}" style="display:\${isSelected ? 'inline-block' : 'none'}">LEAD</span>
              </label>
            \`;
          }).join("");
        }
      }

      if (membersBox) {
        if (!emps.length) {
          membersBox.innerHTML = \`<div class="sub" style="font-size:12px;padding:8px 4px;color:var(--mu);grid-column:1/-1">No employees in directory yet. Add team members from the Employees section first.</div>\`;
        } else {
          const memSet = new Set(Array.isArray(selectedMemberIds) && selectedMemberIds.length ? selectedMemberIds : emps.map(e => e.id));
          membersBox.innerHTML = emps.map(emp => {
            const isChecked = memSet.has(emp.id);
            return \`
              <label class="proj-member-chip \${isChecked ? 'selected' : ''}" style="cursor:pointer">
                <input type="checkbox" class="np-member-checkbox" value="\${esc(emp.id)}" \${isChecked ? 'checked' : ''} onchange="this.closest('.proj-member-chip').classList.toggle('selected', this.checked)" style="accent-color:var(--ac);margin:0">
                <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">
                  <b>\${esc(emp.name)}</b><br>
                  <small class="sub" style="font-size:10px">\${esc(emp.designation || 'Staff')} · \${esc(emp.email)}</small>
                </span>
              </label>
            \`;
          }).join("");
        }
      }
    }`;

if (html.includes(oldPicker)) {
  html = html.replace(oldPicker, newPicker);
  console.log("Updated renderModalMemberPicker: strictly uses db.employees with no hardcoded fallback.");
}

// 2. Update seedDefaultCompanyData to stop forcing hardcoded employees
const oldSeedEmpsLoop = `DEFAULT_COMPANY_EMPLOYEES.forEach(seedEmp => {
          const isDeleted = db.deleted_employee_ids.includes(seedEmp.id) ||
                            db.deleted_employee_emails.includes((seedEmp.email || "").toLowerCase());
          if (isDeleted) return;

          const exists = db.employees.find(e => e.id === seedEmp.id || (e.email && e.email.toLowerCase() === seedEmp.email.toLowerCase()));
          if (!exists) {
            db.employees.push({ ...seedEmp });
            changed = true;
          }
        });`;

const newSeedEmpsLoop = `// Employees are purely user-created in the directory (no hardcoded employees automatically injected)
        // db.employees retains only actual directory records`;

if (html.includes(oldSeedEmpsLoop)) {
  html = html.replace(oldSeedEmpsLoop, newSeedEmpsLoop);
  console.log("Removed hardcoded DEFAULT_COMPANY_EMPLOYEES loop from seedDefaultCompanyData.");
}

// 3. Update allocatedEmps in renderProjectDetail to use dynamic members
const oldAllocatedEmps = `const allocatedEmps = DEFAULT_COMPANY_EMPLOYEES;`;
const newAllocatedEmps = `const projectMemberIds = new Set((db.project_members || []).filter(pm => pm.project_id === p.id).map(pm => pm.employee_id));
      const allocatedEmps = db.employees.filter(e => projectMemberIds.has(e.id) || (p.lead_id && e.id === p.lead_id));
      const displayTeam = allocatedEmps.length ? allocatedEmps : db.employees;`;

if (html.includes(oldAllocatedEmps)) {
  html = html.replace(oldAllocatedEmps, newAllocatedEmps);
  // Also update team allocations chart to use displayTeam
  html = html.replace(/\$\{allocatedEmps\.map\(/g, '${displayTeam.map(');
  console.log("Updated renderProjectDetail: uses real project members and directory employees instead of DEFAULT_COMPANY_EMPLOYEES.");
}

fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
console.log("File saved successfully.");
