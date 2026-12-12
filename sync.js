/* Synchronisation facultative avec ton serveur Node.js.
   Tant que API contient "TON-SERVEUR", rien n'est synchronisé : tout reste dans ton navigateur. */
(function () {
  var API = "https://TON-SERVEUR.exemple.com"; // <- remplace par l'adresse de ton serveur
  var KEYS = ["pilotage-vie-v1", "foi-2027-v1", "edu-2027-v1", "vie-2027-v1"];
  if (API.indexOf("TON-SERVEUR") > -1) return;
  var pass = localStorage.getItem("sync_pass");
  if (!pass) { pass = prompt("Mot de passe de synchronisation :"); if (pass) localStorage.setItem("sync_pass", pass); }
  if (!pass) return;
  try {
    var x = new XMLHttpRequest();
    x.open("GET", API + "/api/data", false);
    x.setRequestHeader("X-Pass", pass);
    x.send();
    if (x.status === 200) {
      var d = JSON.parse(x.responseText);
      KEYS.forEach(function (k) { if (d[k]) localStorage.setItem(k, d[k]); });
    } else if (x.status === 401) { localStorage.removeItem("sync_pass"); }
  } catch (e) {}
  var set = Storage.prototype.setItem, t = {};
  Storage.prototype.setItem = function (k, v) {
    set.call(this, k, v);
    if (KEYS.indexOf(k) < 0) return;
    clearTimeout(t[k]);
    t[k] = setTimeout(function () {
      fetch(API + "/api/data/" + k, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Pass": pass },
        body: JSON.stringify({ v: v }),
        keepalive: true
      }).catch(function () {});
    }, 800);
  };
})();
