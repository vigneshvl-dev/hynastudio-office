const fs = require('fs');

console.log("Reading dashboard.html...");
let html = fs.readFileSync('/Users/mac/hynastudio-office/dashboard.html', 'utf8');

const oldAttSnippet = `      // Filter employees for feed: ONLY SHOW CURRENT EMPLOYEE IF NOT CEO!
      let visibleEmployees = allEmps;
      if (!isCeo) {
        visibleEmployees = allEmps.filter(e =>
          e.id === actor.id ||
          (e.email && (e.email || "").toLowerCase() === (actor.email || "").toLowerCase()) ||
          (e.name && (e.name || "").toLowerCase() === (actor.name || "").toLowerCase())
        );
        if (visibleEmployees.length === 0) {
          visibleEmployees = [{
            id: actor.id || "emp_me",
            name: actor.name || "Employee",
            designation: "Staff",
            department: "Operations",
            email: actor.email || ""
          }];
        }
      }

      let presentCount = 0;
      let ontimeCount = 0;
      let delayedCount = 0;

      allEmps.forEach(emp => {
        const log = logMap.get(emp.id) || logMap.get((emp.email || "").toLowerCase());
        if (log) {
          presentCount++;
          if (log.is_late) delayedCount++;
          else ontimeCount++;
        }
      });

      const totalEmployees = allEmps.length;
      const absentCount = totalEmployees - presentCount;`;

const newAttSnippet = `      // CEO tracks only staff members (CEO never needs to punch in); Employees track only themselves
      let visibleEmployees = allEmps;
      if (isCeo) {
        visibleEmployees = allEmps.filter(e =>
          (e.email || "").toLowerCase() !== "vigneshvelappan73051@gmail.com" &&
          (e.email || "").toLowerCase() !== "ceo@hynastudio.com" &&
          e.id !== "emp_vignesh" &&
          e.id !== "ceo"
        );
      } else {
        visibleEmployees = allEmps.filter(e =>
          e.id === actor.id ||
          (e.email && (e.email || "").toLowerCase() === (actor.email || "").toLowerCase()) ||
          (e.name && (e.name || "").toLowerCase() === (actor.name || "").toLowerCase())
        );
        if (visibleEmployees.length === 0) {
          visibleEmployees = [{
            id: actor.id || "emp_me",
            name: actor.name || "Employee",
            designation: "Staff",
            department: "Operations",
            email: actor.email || ""
          }];
        }
      }

      let presentCount = 0;
      let ontimeCount = 0;
      let delayedCount = 0;

      const staffToTrack = isCeo ? visibleEmployees : allEmps;
      staffToTrack.forEach(emp => {
        const log = logMap.get(emp.id) || logMap.get((emp.email || "").toLowerCase());
        if (log) {
          presentCount++;
          if (log.is_late) delayedCount++;
          else ontimeCount++;
        }
      });

      const totalEmployees = staffToTrack.length;
      const absentCount = totalEmployees - presentCount;`;

if (html.includes(oldAttSnippet)) {
  html = html.replace(oldAttSnippet, newAttSnippet);
  fs.writeFileSync('/Users/mac/hynastudio-office/dashboard.html', html);
  console.log("Updated renderAttendance to exclude CEO from attendance requirement and properly track staff adherence.");
} else {
  console.log("oldAttSnippet not found exactly, inspecting lines...");
}
