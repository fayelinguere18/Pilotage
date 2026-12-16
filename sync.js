/* Synchronisation de tes pages avec ton serveur Cloudflare. */
(function () {
  var API = "https://pilotage-sync.fayesokhnadiarra51.workers.dev";
  var KEYS = ["pilotage-vie-v1", "foi-2027-v1", "edu-2027-v1", "vie-2027-v1", "jour-2027-v1"];
  if (API.indexOf("TON-SERVEUR") > -1) return;
  var pass = localStorage.getItem("sync_pass");
  if (!pass) { pass = prompt("Mot de passe de synchronisation :"); if (pass) localStorage.setItem("sync_pass", pass); }
  if (!pass) return;
  var pend = {}, timer = null, set = Storage.prototype.setItem;
  try {
    var x = new XMLHttpRequest();
    x.open("GET", API + "/api/data", false);
    x.setRequestHeader("X-Pass", pass);
    x.send();
    if (x.status === 200) {
      var d = JSON.parse(x.responseText);
      KEYS.forEach(function (k) {
        if (d[k]) set.call(localStorage, k, d[k]);
        else if (localStorage.getItem(k)) pend[k] = localStorage.getItem(k);
      });
    } else if (x.status === 401) { localStorage.removeItem("sync_pass"); return; }
  } catch (e) { return; }
  function flush() {
    clearTimeout(timer); timer = null;
    Object.keys(pend).forEach(function (k) {
      var v = pend[k]; delete pend[k];
      fetch(API + "/api/data/" + k, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Pass": pass },
        body: JSON.stringify({ v: v }),
        keepalive: true
      }).catch(function () {});
    });
  }
  Storage.prototype.setItem = function (k, v) {
    set.call(this, k, v);
    if (KEYS.indexOf(k) < 0) return;
    pend[k] = v; clearTimeout(timer); timer = setTimeout(flush, 2500);
  };
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  if (Object.keys(pend).length) timer = setTimeout(flush, 1500);
})();
