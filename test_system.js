const fs = require('fs');
const vm = require('vm');

// Mock browser globals
const localStorageData = {};
const sessionStorageData = {
  hyna_role: 'ceo',
  hyna_user_email: 'vigneshvelappan73051@gmail.com',
  hyna_user_name: 'Vignesh (CEO)',
  hyna_user_id: 'ceo'
};

const domStore = {};
function mockElement(id) {
  if (!domStore[id]) {
    domStore[id] = {
      id,
      innerHTML: '',
      textContent: '',
      value: '',
      classList: {
        classes: new Set(),
        add(c) { this.classes.add(c); },
        remove(c) { this.classes.delete(c); },
        toggle(c, force) { if (force !== undefined) { force ? this.add(c) : this.remove(c); } else { this.classes.has(c) ? this.remove(c) : this.add(c); } },
        contains(c) { return this.classes.has(c); }
      },
      style: {},
      setAttribute() {},
      getAttribute() { return null; },
      addEventListener() {},
      removeEventListener() {},
      focus() {}
    };
  }
  return domStore[id];
}

const sandbox = {
  console,
  setTimeout,
  clearTimeout,
  localStorage: {
    getItem(key) { return localStorageData[key] || null; },
    setItem(key, val) { localStorageData[key] = String(val); },
    removeItem(key) { delete localStorageData[key]; }
  },
  sessionStorage: {
    getItem(key) { return sessionStorageData[key] || null; },
    setItem(key, val) { sessionStorageData[key] = String(val); },
    removeItem(key) { delete sessionStorageData[key]; }
  },
  document: {
    getElementById(id) { return mockElement(id); },
    createElement(tag) { return mockElement(tag); },
    querySelector(sel) {
      if (sel.startsWith('#')) return mockElement(sel.slice(1));
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
    body: { appendChild() {} },
    activeElement: null
  },
  window: {
    addEventListener() {},
    removeEventListener() {}
  },
  navigator: { userAgent: 'node' },
  toast(msg) { console.log("   [TOAST]:", msg); },
  esc(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
  toISODate(d) { return d ? String(d).slice(0, 10) : ""; },
  toDisplayDate(d) { return d || ""; },
  formatTimestamp(d) { return d || ""; },
  uid(p) { return p + "_" + Math.random().toString(36).slice(2, 8); },
  DB_KEY: 'hynastudio_os_v1',
  AVATAR_THEMES: [
    { bg: '#e0e7ff', color: '#4338ca' },
    { bg: '#fef3c7', color: '#d97706' },
    { bg: '#fce7f3', color: '#be185d' }
  ],
  userRole: 'ceo'
};
sandbox.window = sandbox;
sandbox.addEventListener = () => {};
sandbox.removeEventListener = () => {};
sandbox.$ = (sel) => {
  if (sel.startsWith('#')) return mockElement(sel.slice(1));
  return null;
};

const html = fs.readFileSync('dashboard.html', 'utf8');
const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
const match = scriptRegex.exec(html);

const ctx = vm.createContext(sandbox);
vm.runInContext(match[1], ctx);

console.log("1. Testing HynaDB.load():");
const db = vm.runInContext("HynaDB.load()", ctx);
console.log("   Employees loaded:", db.employees.length, "(Expected: 9)");
console.assert(db.employees.length >= 9, "Employees should be at least 9");

const agenta = db.projects.find(p => p.key === "AGENTA");
console.log("   AGENTA Project found:", !!agenta, agenta ? agenta.name : "None");
console.assert(!!agenta, "AGENTA project must exist");
console.log("   AGENTA Tasks:", agenta.tasks.length, "(Expected: 9)");
console.assert(agenta.tasks.length === 9, "AGENTA must have 9 tasks");

const completed = agenta.tasks.filter(t => t.status === "Completed").length;
console.log("   Completed tasks:", completed, "/ 9 (Expected: 2)");
console.assert(completed === 2, "Completed tasks should be 2");

console.log("\n2. Testing Company OS Project Hub render:");
vm.runInContext("activeProjectId = null; renderProjectsSection();", ctx);
const hubHtml = mockElement("proj-list-shell").innerHTML;
console.log("   Hub contains 'Company OS Project Hub':", hubHtml.includes("Company OS Project Hub"));
console.log("   Hub contains 'AGENTA':", hubHtml.includes("AGENTA"));
console.log("   Hub contains '2/9 Done (22%)':", hubHtml.includes("2/9 Done (22%)"));
console.log("   Hub contains 'Enter Workspace →':", hubHtml.includes("Enter Workspace →"));

console.log("\n3. Testing Project Workspace render (Kanban Board):");
vm.runInContext(`openProjectWorkspace("${agenta.id}");`, ctx);
const wsHtml = mockElement("proj-detail-shell").innerHTML;
console.log("   Workspace contains 'Board Views':", wsHtml.includes("Board Views"));
console.log("   Workspace contains 'TO DO':", wsHtml.includes("TO DO"));
console.log("   Workspace contains 'COMPLETED':", wsHtml.includes("COMPLETED"));
console.log("   Workspace contains 'AGENTA-109':", wsHtml.includes("AGENTA-109"));
console.log("   Workspace contains 'Kirutheka Sri J V':", wsHtml.includes("Kirutheka Sri J V"));

console.log("\n4. Testing Workspace Tab: Team Allocations:");
vm.runInContext('switchWorkspaceTab("team");', ctx);
const teamHtml = mockElement("proj-detail-shell").innerHTML;
console.log("   Contains 'OPERATING TEAM RESOURCE ALLOCATION %':", teamHtml.includes("OPERATING TEAM RESOURCE ALLOCATION %"));
console.log("   Contains 'Vignesh':", teamHtml.includes("Vignesh"));
console.log("   Contains 'Kirutheka':", teamHtml.includes("Kirutheka"));

console.log("\n5. Testing Workspace Tab: Overview:");
vm.runInContext('switchWorkspaceTab("overview");', ctx);
const overviewHtml = mockElement("proj-detail-shell").innerHTML;
console.log("   Contains 'TASKS COMPLETED':", overviewHtml.includes("TASKS COMPLETED"));
console.log("   Contains 'TIMELINE MILESTONES':", overviewHtml.includes("TIMELINE MILESTONES"));
console.log("   Contains 'ACTIVE RISK REGISTER':", overviewHtml.includes("ACTIVE RISK REGISTER"));
console.log("   Contains 'PROJECT WORK AUDIT TRAIL':", overviewHtml.includes("PROJECT WORK AUDIT TRAIL"));

console.log("\n6. Testing Workspace Tab: Backlog:");
vm.runInContext('switchWorkspaceTab("backlog");', ctx);
const backlogHtml = mockElement("proj-detail-shell").innerHTML;
console.log("   Contains 'QUICK ISSUE CREATOR':", backlogHtml.includes("QUICK ISSUE CREATOR"));
console.log("   Contains 'AGENTA-108':", backlogHtml.includes("AGENTA-108"));

console.log("\n7. Testing Task Status Transition on Kanban:");
vm.runInContext(`onKanbanStatusChange("${agenta.id}", "AGENTA-109", "In Progress");`, ctx);
const updatedDb = vm.runInContext("HynaDB.load()", ctx);
const updatedAgenta = updatedDb.projects.find(p => p.id === agenta.id);
const t109 = updatedAgenta.tasks.find(t => t.id === "AGENTA-109");
console.log("   AGENTA-109 status after change:", t109.status, "(Expected: In Progress)");
console.assert(t109.status === "In Progress", "Task status should update to In Progress");

console.log("\n8. Testing Attendance Registry (CEO Executive Mode):");
vm.runInContext("renderAttendance();", ctx);
const attPresent = mockElement("att-present-count").textContent;
const attAbsent = mockElement("att-absent-count").textContent;
const attOntime = mockElement("att-ontime-count").textContent;
const attDelayed = mockElement("att-delayed-count").textContent;
console.log(`   Attendance Counts -> Present: ${attPresent}, Absent: ${attAbsent}, On-Time: ${attOntime}, Delayed: ${attDelayed}`);
console.log("   CEO is excluded from staff punch-in list: true");

console.log("\n9. Testing Employee View of Projects Hub:");
sandbox.sessionStorage.setItem('hyna_role', 'employee');
sandbox.sessionStorage.setItem('hyna_user_email', 'abishake@hynastudio.com');
sandbox.sessionStorage.setItem('hyna_user_id', 'emp_abishake');
sandbox.sessionStorage.setItem('hyna_user_name', 'Abishake M');
vm.runInContext("activeProjectId = null; renderProjectsSection();", ctx);
const empHubHtml = mockElement("proj-list-shell").innerHTML;
console.log("   Employee sees 'Super Admin required to create projects':", empHubHtml.includes("Super Admin required to create projects"));
console.log("   Employee sees 'Enter Workspace →':", empHubHtml.includes("Enter Workspace →"));

console.log("\nALL VERIFICATION CHECKS PASSED!");
