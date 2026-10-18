(function () {
  var STORE_KEY = "checkdue.properties.v1";
  var PRO_KEY = "checkdue.pro";
  var FREE_LIMIT = 1;
  var SOON_DAYS = 60;
  var CHECKS = [
    { key: "gas", label: "Gas safety check", years: 2 },
    { key: "elec", label: "Electrical safety check", years: 2 },
    { key: "smoke", label: "Smoke alarm check", years: 1 },
  ];

  // ---------- storage (browser storage can be unavailable; keep working in memory) ----------
  var memory = { props: [], pro: false };
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      memory.props = raw ? JSON.parse(raw) : [];
      memory.pro = localStorage.getItem(PRO_KEY) === "1";
    } catch (e) { /* in-memory only */ }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(memory.props)); } catch (e) {}
  }
  function setPro() {
    memory.pro = true;
    try { localStorage.setItem(PRO_KEY, "1"); } catch (e) {}
  }

  // ---------- dates (all YYYY-MM-DD, computed in UTC to avoid timezone drift) ----------
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  }
  function fmt(d) { return d.toISOString().slice(0, 10); }
  function todayUTC() {
    var n = new Date();
    return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  }
  function addYears(d, y) {
    var r = new Date(Date.UTC(d.getUTCFullYear() + y, d.getUTCMonth(), d.getUTCDate()));
    // 29 Feb + 1 year rolls into March; pull back to 28 Feb instead.
    if (r.getUTCMonth() !== d.getUTCMonth()) r = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), 0));
    return r;
  }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function nice(d) {
    return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }

  function statusFor(prop, check) {
    if (check.key === "gas" && !prop.hasGas) return { kind: "na", text: "No gas" };
    var last = parse(prop[check.key] && prop[check.key].date);
    if (!last) return { kind: "overdue", text: "No record: book a check", due: null };
    var due = addYears(last, check.years);
    var left = daysBetween(todayUTC(), due);
    if (left < 0) return { kind: "overdue", text: "Overdue by " + (-left) + " days", due: due };
    if (left <= SOON_DAYS) return { kind: "soon", text: "Due in " + left + " days", due: due };
    return { kind: "ok", text: "Next due " + nice(due), due: due };
  }

  // ---------- rendering ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    var list = document.getElementById("list");
    document.getElementById("empty").classList.toggle("hidden", memory.props.length > 0);
    document.getElementById("plan-badge").textContent = memory.pro ? "Pro" : "Free";
    document.getElementById("plan-badge").className = "badge " + (memory.pro ? "ok" : "na");
    document.querySelectorAll(".pro-only").forEach(function (el) { el.classList.toggle("hidden", !memory.pro); });
    document.getElementById("upsell").classList.toggle("hidden", memory.pro || memory.props.length < FREE_LIMIT);
    document.getElementById("today-line").textContent = "Today is " + nice(todayUTC()) + ".";

    list.innerHTML = memory.props.map(function (p) {
      var rows = CHECKS.map(function (c) {
        var st = statusFor(p, c);
        var rec = p[c.key] || {};
        var last = parse(rec.date);
        return "<tr><td>" + c.label + "</td><td>" + (last ? nice(last) : "—") + "</td><td>" +
          '<span class="badge ' + st.kind + '">' + esc(st.text) + "</span></td></tr>";
      }).join("");
      var preAgreement = p.agreement && p.agreement < "2021-03-29"
        ? '<p class="small notice">This agreement started before 29 March 2021. The 2-year gas and electrical check rules may not apply to it, though regular checks are still recommended.</p>'
        : "";
      return '<div class="card" style="margin-top:16px">' +
        '<div class="row" style="justify-content:space-between"><h3>' + esc(p.address) + "</h3>" +
        '<div class="row no-print">' +
        '<button class="btn small secondary" data-edit="' + p.id + '">Edit</button>' +
        (memory.pro ? '<button class="btn small secondary" data-print="' + p.id + '">Print record</button>' : "") +
        '<button class="btn small secondary" data-del="' + p.id + '">Delete</button></div></div>' +
        preAgreement +
        '<div class="table-scroll"><table><thead><tr><th>Check</th><th>Last done</th><th>Status</th></tr></thead><tbody>' +
        rows + "</tbody></table></div></div>";
    }).join("");
  }

  // ---------- editor ----------
  var dialog = document.getElementById("editor");
  var form = document.getElementById("prop-form");
  var editingId = null;
  var F = function (id) { return document.getElementById(id); };

  function openEditor(prop) {
    editingId = prop ? prop.id : null;
    F("editor-title").textContent = prop ? "Edit property" : "Add property";
    form.reset();
    var p = prop || { hasGas: true };
    F("f-address").value = p.address || "";
    F("f-agreement").value = p.agreement || "";
    F("f-hasgas").checked = p.hasGas !== false;
    ["gas", "elec", "smoke"].forEach(function (k) {
      var r = p[k] || {};
      F("f-" + k + "-date").value = r.date || "";
      F("f-" + k + "-notes").value = r.notes || "";
      F("f-" + k + "-who").value = r.who || "";
      if (F("f-" + k + "-lic")) F("f-" + k + "-lic").value = r.licence || "";
    });
    F("gas-fields").classList.toggle("hidden", !F("f-hasgas").checked);
    dialog.showModal();
  }

  F("f-hasgas").addEventListener("change", function () {
    F("gas-fields").classList.toggle("hidden", !this.checked);
  });

  form.addEventListener("submit", function () {
    var p = {
      id: editingId || String(Date.now()),
      address: F("f-address").value.trim(),
      agreement: F("f-agreement").value,
      hasGas: F("f-hasgas").checked,
    };
    ["gas", "elec", "smoke"].forEach(function (k) {
      p[k] = {
        date: F("f-" + k + "-date").value,
        who: F("f-" + k + "-who").value.trim(),
        licence: F("f-" + k + "-lic") ? F("f-" + k + "-lic").value.trim() : "",
        notes: F("f-" + k + "-notes").value.trim(),
      };
    });
    var idx = memory.props.findIndex(function (x) { return x.id === p.id; });
    if (idx >= 0) memory.props[idx] = p; else memory.props.push(p);
    save();
    render();
    checkdueEvent(idx >= 0 ? "property-edited" : "property-added");
  });

  F("cancel-btn").addEventListener("click", function () { dialog.close(); });

  F("add-btn").addEventListener("click", function () {
    if (!memory.pro && memory.props.length >= FREE_LIMIT) {
      checkdueEvent("limit-hit");
      document.getElementById("upsell").scrollIntoView({ behavior: "smooth" });
      return;
    }
    openEditor(null);
  });

  document.getElementById("list").addEventListener("click", function (e) {
    var t = e.target;
    var find = function (id) { return memory.props.find(function (x) { return x.id === id; }); };
    if (t.dataset.edit) openEditor(find(t.dataset.edit));
    if (t.dataset.print) printRecord(find(t.dataset.print));
    if (t.dataset.del && confirm("Delete this property and its records from this browser?")) {
      memory.props = memory.props.filter(function (x) { return x.id !== t.dataset.del; });
      save();
      render();
    }
  });

  // ---------- calendar (.ics) ----------
  function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function icsDate(d) { return fmt(d).replace(/-/g, ""); }
  function fold(line) {
    // RFC 5545: lines longer than 75 octets are folded.
    var out = [];
    while (line.length > 74) { out.push(line.slice(0, 74)); line = " " + line.slice(74); }
    out.push(line);
    return out.join("\r\n");
  }

  function buildICS() {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CheckDue VIC//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    var count = 0;
    memory.props.forEach(function (p) {
      CHECKS.forEach(function (c) {
        var st = statusFor(p, c);
        if (st.kind === "na" || !st.due) return;
        var day = st.kind === "overdue" ? todayUTC() : st.due;
        var next = new Date(day.getTime() + 86400000);
        var summary = (st.kind === "overdue" ? "OVERDUE: " : "Due: ") + c.label + " – " + p.address;
        lines.push(
          "BEGIN:VEVENT",
          "UID:checkdue-" + p.id + "-" + c.key + "-" + icsDate(st.due) + "@checkdue",
          "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + icsDate(day),
          "DTEND;VALUE=DATE:" + icsDate(next),
          fold("SUMMARY:" + icsEscape(summary)),
          fold("DESCRIPTION:" + icsEscape("Book a licensed tradesperson and record the result in CheckDue. Last check: " + p[c.key].date + ".")),
          "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P30D", fold("DESCRIPTION:" + icsEscape(summary)), "END:VALARM",
          "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P7D", fold("DESCRIPTION:" + icsEscape(summary)), "END:VALARM",
          "END:VEVENT"
        );
        count++;
      });
    });
    lines.push("END:VCALENDAR");
    return { text: lines.join("\r\n") + "\r\n", count: count };
  }

  function download(name, type, text) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  F("ics-btn").addEventListener("click", function () {
    var ics = buildICS();
    if (!ics.count) { alert("Add at least one check date first."); return; }
    download("checkdue-safety-checks.ics", "text/calendar", ics.text);
    checkdueEvent("ics-downloaded");
  });

  // ---------- Pro: export / import / print ----------
  F("export-btn").addEventListener("click", function () {
    download("checkdue-backup.json", "application/json", JSON.stringify({ version: 1, properties: memory.props }, null, 2));
  });

  F("csv-btn").addEventListener("click", function () {
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var rows = [["Address", "Agreement start", "Check", "Last done", "Done by", "Licence/registration", "Outstanding recommendations", "Status"]];
    memory.props.forEach(function (p) {
      CHECKS.forEach(function (c) {
        var r = p[c.key] || {};
        rows.push([p.address, p.agreement, c.label, r.date, r.who, r.licence, r.notes, statusFor(p, c).text]);
      });
    });
    download("checkdue-records.csv", "text/csv", rows.map(function (r) { return r.map(q).join(","); }).join("\r\n"));
  });

  F("import-file").addEventListener("change", function () {
    var file = this.files[0];
    if (!file) return;
    file.text().then(function (t) {
      var data = JSON.parse(t);
      if (!data || !Array.isArray(data.properties)) throw new Error("bad file");
      if (!confirm("Replace the " + memory.props.length + " properties in this browser with " + data.properties.length + " from the backup?")) return;
      memory.props = data.properties;
      save();
      render();
    }).catch(function () { alert("That doesn't look like a CheckDue backup file."); });
    this.value = "";
  });

  function printRecord(p) {
    var w = window.open("", "_blank");
    if (!w) { alert("Please allow pop-ups to print the record."); return; }
    var sections = CHECKS.map(function (c) {
      if (c.key === "gas" && !p.hasGas) return "<h2>" + c.label + "</h2><p>No gas installations or appliances at this property.</p>";
      var r = p[c.key] || {};
      var st = statusFor(p, c);
      return "<h2>" + c.label + "</h2><table>" +
        "<tr><th>Date of last check</th><td>" + esc(r.date ? nice(parse(r.date)) : "No record") + "</td></tr>" +
        "<tr><th>Carried out by</th><td>" + esc(r.who || "—") + "</td></tr>" +
        (c.key !== "smoke" ? "<tr><th>Licence / registration no.</th><td>" + esc(r.licence || "—") + "</td></tr>" : "") +
        "<tr><th>Outstanding recommendations</th><td>" + esc(r.notes || "None recorded") + "</td></tr>" +
        "<tr><th>Next due</th><td>" + esc(st.due ? nice(st.due) : "Book now") + "</td></tr></table>";
    }).join("");
    w.document.write('<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><title>Safety check record</title>' +
      "<style>body{font:14px/1.5 system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px;color:#000;background:#fff}" +
      "table{width:100%;border-collapse:collapse;margin-bottom:16px}th,td{border:1px solid #999;padding:6px 8px;text-align:left;vertical-align:top}th{width:40%;background:#f2f2f2}" +
      "h1{font-size:22px}h2{font-size:16px;margin-top:20px}</style></head><body>" +
      "<h1>Rental safety check record</h1><p><strong>Property:</strong> " + esc(p.address) + "<br><strong>Agreement start:</strong> " +
      esc(p.agreement ? nice(parse(p.agreement)) : "—") + "<br><strong>Printed:</strong> " + esc(nice(todayUTC())) + "</p>" +
      sections +
      '<p style="font-size:12px;color:#555">Prepared with CheckDue VIC from information entered by the rental provider. Not legal advice.</p>' +
      "</body></html>");
    w.document.close();
    w.focus();
    w.print();
    checkdueEvent("record-printed");
  }

  // ---------- boot ----------
  load();
  var params = new URLSearchParams(location.search);
  if (params.get("pro") === "welcome") {
    setPro();
    document.getElementById("pro-welcome").classList.remove("hidden");
    checkdueEvent("pro-activated");
    history.replaceState(null, "", location.pathname);
  }
  render();
})();
