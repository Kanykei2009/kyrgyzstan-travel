// Adds the root entry page and a 404 page to the static export in ./out.
// "/" picks the visitor's language (saved choice → browser language → English).
import { writeFileSync } from "node:fs";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const locales = ["ky", "ru", "en", "zh", "ko", "ja", "ar", "fr", "it", "de", "es", "tr", "hi", "pt", "nl"];
const page = (title) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><script>
(function(){var L=${JSON.stringify(locales)},b=${JSON.stringify(base)};
var c=(document.cookie.match(/(?:^|; )KT_LOCALE=([^;]+)/)||[])[1];
var n=(navigator.languages||[navigator.language||"en"]).map(function(x){return String(x).slice(0,2).toLowerCase()});
var l=L.indexOf(c)>=0?c:(n.filter(function(x){return L.indexOf(x)>=0})[0]||"en");
var rest=location.pathname.slice(b.length).replace(/^\\/+/,"");var first=rest.split("/")[0];
location.replace(b+"/"+(L.indexOf(first)>=0?first+"/":!rest?l+"/":l+"/"+rest));})();
</script></head><body><a href="${base}/en/">Kyrgyzstan Travel</a></body></html>`;
writeFileSync("out/index.html", page("Kyrgyzstan Travel"));
// Unknown paths: "/map" → "/{lang}/map/", "/{lang}/unknown" → "/{lang}/".
writeFileSync("out/404.html", page("Kyrgyzstan Travel"));
writeFileSync("out/.nojekyll", "");
console.log("static export: wrote index.html, 404.html");
