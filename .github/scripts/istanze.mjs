/* Installazioni di Pallino Live in sottocartella (dal 15/12/2026)
   Per ogni voce di istanze.json scrive la cartella <id>/ partendo dai file della copia principale, senza duplicare il codice:
   - <id>/index.html            = index.html con i percorsi verso ../css, ../js, ../img e window.ISTANZA prima di config.js
   - <id>/manifest.webmanifest  = app installabile della copia (nome dell'istanza, icone comuni)
   - <id>/regia/                = app "solo regia" della copia (chiave del browser separata)
   e aggiorna l'elenco delle istanze in 404.html (link /<id>/g/<codice>/ e indirizzi sbagliati restano nella copia giusta).
   Le paginette delle anteprime (<id>/g/) le scrive anteprime.mjs. Le cartelle di istanze tolte dall'elenco NON vengono
   cancellate: vanno tolte a mano.
   Uso: node .github/scripts/istanze.mjs [cartella del sito] */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.argv[2] || ".");
const SITO = "https://live.pallino.org/";
const leggi = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const AVVISO = "<!-- Pagina generata da .github/scripts/istanze.mjs a partire da quella della copia principale: non modificarla qui. -->";

const { istanze = [] } = JSON.parse(leggi("istanze.json"));
const okId = id => /^[a-z0-9][a-z0-9-]{0,40}$/.test(id) && !["g", "js", "css", "img", "regia", "strumenti"].includes(id);
let scritti = 0;

function scrivi(rel, testo){
  const f = path.join(ROOT, rel);
  if(fs.existsSync(f) && fs.readFileSync(f, "utf8") === testo) return;
  fs.mkdirSync(path.dirname(f), {recursive: true});
  fs.writeFileSync(f, testo);
  scritti++;
}
function sostituisci(t, a, b, file){
  if(!t.includes(a)) throw new Error(`${file}: non trovo ${JSON.stringify(a)}`);
  return t.split(a).join(b);
}

const index = leggi("index.html"), man = JSON.parse(leggi("manifest.webmanifest"));
const regia = leggi("regia/index.html"), manR = JSON.parse(leggi("regia/manifest.webmanifest"));

for(const ist of istanze){
  if(!okId(ist.id)) throw new Error(`istanze.json: id non valido "${ist.id}"`);
  if(!ist.firebase || !ist.firebase.databaseURL) throw new Error(`istanze.json: manca la configurazione Firebase di "${ist.id}"`);
  const nome = ist.nome || `Pallino Live ${ist.id}`;
  const cfg = {id: ist.id, nome, url: `${SITO}${ist.id}/`, firebase: ist.firebase};

  /* pagina principale */
  let t = index;
  t = sostituisci(t, 'href="css/', 'href="../css/', "index.html");
  t = sostituisci(t, 'src="js/', 'src="../js/', "index.html");
  t = sostituisci(t, 'href="img/', 'href="../img/', "index.html");
  t = sostituisci(t, '<meta charset="utf-8">', `<meta charset="utf-8">\n${AVVISO}\n<script>window.ISTANZA = ${JSON.stringify(cfg)};</script>`, "index.html");
  t = sostituisci(t, `content="Pallino Live"`, `content="${nome}"`, "index.html");   /* titolo dell'app sulla schermata Home */
  scrivi(`${ist.id}/index.html`, t);

  scrivi(`${ist.id}/manifest.webmanifest`, JSON.stringify({...man, name: nome, short_name: nome,
    icons: man.icons.map(i => ({...i, src: "../" + i.src}))}, null, 2));

  /* app solo regia */
  let r = regia;
  r = sostituisci(r, 'href="../img/', 'href="../../img/', "regia/index.html");
  r = sostituisci(r, '"regia2p.ultima"', JSON.stringify(`${ist.id}:regia2p.ultima`), "regia/index.html");
  r = sostituisci(r, '<meta charset="utf-8">', `<meta charset="utf-8">\n${AVVISO}`, "regia/index.html");
  r = sostituisci(r, 'content="Pallino Regia"', `content="Regia ${nome}"`, "regia/index.html");
  scrivi(`${ist.id}/regia/index.html`, r);
  scrivi(`${ist.id}/regia/manifest.webmanifest`, JSON.stringify({...manR, name: `Regia ${nome}`, short_name: `Regia ${nome}`,
    icons: manR.icons.map(i => ({...i, src: "../" + i.src}))}, null, 2));
}

/* elenco delle istanze nella pagina 404 */
const p404 = leggi("404.html"), re = /\/\*ISTANZE\*\/.*?\/\*FINE\*\//;
if(!re.test(p404)) throw new Error("404.html: segnaposto /*ISTANZE*/…/*FINE*/ non trovato");
scrivi("404.html", p404.replace(re, `/*ISTANZE*/${JSON.stringify(istanze.map(i => i.id))}/*FINE*/`));

console.log(`Istanze: ${istanze.map(i => i.id).join(", ") || "nessuna"} · file aggiornati: ${scritti}`);
