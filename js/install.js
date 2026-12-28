"use strict";
// "Install the game": only when the page comes from a web address (a file opened from the disk cannot be installed).
const WEB = /^https?:$/.test(location.protocol) && isSecureContext;
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
let offer = null;  // the browser's own install question, when it has one

const installHow = () => IOS ? ["ចុចប៊ូតុង Share (ចែករំលែក) ក្នុង Safari", "រើស «Add to Home Screen» (បន្ថែមទៅអេក្រង់ដើម)", "ចុច «Add»"]
  : /Android/.test(navigator.userAgent) ? ["ចុចម៉ឺនុយ ⋮ របស់ Browser", "រើស «Install app» ឬ «Add to Home screen»"]
    : ["Chrome ឬ Edge៖ ចុចរូបដំឡើងនៅខាងស្តាំអាសយដ្ឋាន ឬម៉ឺនុយ ⋮ រួច «Install»", "Safari លើ Mac៖ File រួច «Add to Dock»"];
function installButton() { $("installbtn").hidden = !WEB || installed(); }

$("installbtn").onclick = async () => {
  if (offer) { const o = offer; offer = null; o.prompt(); await o.userChoice; return; }
  $("installsteps").replaceChildren(...installHow().map(t => el("li", "", t))); $("install").hidden = false; stop();
};
$("installok").onclick = () => { $("install").hidden = true; };
addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; installButton(); });
addEventListener("appinstalled", () => { offer = null; $("installbtn").hidden = true; $("install").hidden = true; });
if (WEB && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
installButton();
