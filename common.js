(function () {
  var cfg = window.CHECKDUE_CONFIG || {};

  // Cookieless analytics, only when configured.
  if (cfg.goatcounterCode) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + cfg.goatcounterCode + ".goatcounter.com/count");
    document.head.appendChild(s);
  }

  window.checkdueEvent = function (name) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: "event-" + name, title: name, event: true });
    }
  };

  window.checkdueBuy = function () {
    window.checkdueEvent("buy-click");
    if (cfg.paymentLink) {
      window.location.href = cfg.paymentLink;
    } else {
      alert("Payments aren't switched on yet. Join the waitlist on the home page and you'll hear first.");
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-contact]").forEach(function (el) {
      if (cfg.contactEmail) {
        el.innerHTML = '<a href="mailto:' + cfg.contactEmail + '">' + cfg.contactEmail + "</a>";
      }
    });
  });
})();
