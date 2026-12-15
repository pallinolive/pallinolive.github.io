/* Anteprime dei link (WhatsApp, Facebook, Telegram…)
   Legge l'indice pubblico delle gare da Firebase e scrive una paginetta per gara in g/<codice>/index.html,
   con titolo, descrizione e immagine propri; chi apre la paginetta viene portato subito a ?gara=<codice>.
   Gira nell'azione di GitHub "Anteprime dei link" (.github/workflows/anteprime.yml).
   Dal 15/12/2026 anche per le installazioni in sottocartella (istanze.json): <id>/g/<codice>/ dal loro progetto Firebase.
   Uso locale: node .github/scripts/anteprime.mjs [cartella del sito] [--file indice.json] [--oggi AAAA-MM-GG]
   (con --file solo la copia principale) */
import fs from "node:fs";
import path from "node:path";

const DB_PRINCIPALE = "https://pallino-live-default-rtdb.europe-west1.firebasedatabase.app";
const SITO_PRINCIPALE = "https://live.pallino.org/";
const IMG = SITO_PRINCIPALE + "img/icona-512.png";
let DB = DB_PRINCIPALE, SITO = SITO_PRINCIPALE, PRODOTTO = "Pallino Live";
let NOME_SITO = PRODOTTO;   /* "Pallino Live · <circolo di riferimento>" se in regia è scelto un circolo (nodo org) */

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); if(i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const FILE = opt("--file"), OGGI = opt("--oggi") || new Date().toLocaleDateString("sv-SE", {timeZone: "Europe/Rome"});
const ROOT = path.resolve(args[0] || ".");

const okData = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
const okOra = o => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(o || ""));
const okId = id => /^[a-z0-9][a-z0-9-]{0,199}$/.test(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const dt = d => new Date(d + "T12:00:00Z");
const giorno = d => { const x = dt(d); return `${GIORNI[x.getUTCDay()]} ${x.getUTCDate()} ${MESI[x.getUTCMonth()]}`; };
const giornoBreve = d => { const x = dt(d); return `${x.getUTCDate()} ${MESI[x.getUTCMonth()]}`; };

/* stesso criterio dell'app (statoOf in js/util.js): dopo la data di fine la gara è conclusa */
const statoOf = g => g.stato !== "finita" && okData(g.fine) && OGGI > g.fine ? "finita" : g.stato;

function quando(g, stato){
  if(!okData(g.data)) return "";
  if(okData(g.fine) && g.fine > g.data) return `dal ${giornoBreve(g.data)} al ${giornoBreve(g.fine)}`;
  return giorno(g.data) + (stato === "programmata" && okOra(g.ora) ? ` · ore ${g.ora}` : "");
}
const competizione = t => String(t || "").replace(/^Campionato Regionale a Squadre di /i, "Campionato a squadre di ");

function testi(g){
  const stato = statoOf(g), q = quando(g, stato);
  const etichetta = stato === "live" ? "🔴 In diretta" : stato === "finita" ? "Risultato finale" : "In programma";
  if(g.tipo === "torneo"){
    const titolo = g.titolo || "Gara";
    const conto = g.totale ? `${g.fatti || 0} incontri su ${g.totale} conclusi` : "";
    const esito = g.vincitore ? (g.vincitore.includes(" · ") ? `🏆 Vincitori: ${g.vincitore}` : `🏆 Vince ${g.vincitore}`) : stato === "live" ? conto : "";
    return {titolo, descr: [etichetta, esito, g.sottotitolo, q].filter(Boolean).join(" · ")};
  }
  /* campionati a squadre: a sinistra chi gioca in casa (in trasferta l'avversario) */
  const p = Array.isArray(g.punti) ? g.punti : [0, 0], tr = !!g.trasferta;
  const [L, R] = tr ? [g.ospite, g.casa] : [g.casa, g.ospite], [pl, pr] = tr ? [p[1], p[0]] : [p[0], p[1]];
  const titolo = stato === "programmata" ? `${L} – ${R}` : `${L} ${pl || 0}–${pr || 0} ${R}`;
  return {titolo, descr: [etichetta, [competizione(g.titolo), g.sottotitolo].filter(Boolean).join(", "), q].filter(Boolean).join(" · ")};
}

function pagina(id, g){
  const {titolo, descr} = testi(g), url = `${SITO}g/${id}/`, dest = `${SITO}?gara=${id}`;
  /* niente meta refresh e niente canonical: i lettori delle anteprime li seguirebbero e tornerebbero ai testi generici */
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descr)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(NOME_SITO)}">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(descr)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/img/favicon.png">
<script>location.replace(${JSON.stringify(dest)} + location.hash);</script>
<style>body{background:#070d18;color:#e8eef7;font:18px system-ui,sans-serif;text-align:center;padding:40px 16px}a{color:#f2c14e}</style>
</head>
<body>
<p>${esc(titolo)}</p>
<p><a href="${esc(dest)}">Apri il tabellone della gara</a></p>
</body>
</html>
`;
}

async function leggiIndice(){
  if(FILE) return JSON.parse(fs.readFileSync(FILE, "utf8"));
  const r = await fetch(`${DB}/indice.json`, {signal: AbortSignal.timeout(30000)});
  if(!r.ok) throw new Error(`Firebase ha risposto ${r.status}`);
  return r.json();
}

/* circolo di riferimento: nodo org → circoli/<csb>/nome (solo il nome; se non si legge, resta il nome del prodotto) */
async function leggiNomeSito(){
  if(FILE) return PRODOTTO;
  try{
    const o = await (await fetch(`${DB}/org.json`, {signal: AbortSignal.timeout(15000)})).json();
    if(!o || !o.csb) return PRODOTTO;
    const n = await (await fetch(`${DB}/circoli/${encodeURIComponent(o.csb)}/nome.json`, {signal: AbortSignal.timeout(15000)})).json();
    return typeof n === "string" && n.trim() ? `${PRODOTTO} · ${n.trim()}` : PRODOTTO;
  }catch(e){ return PRODOTTO; }
}
async function genera(OUT){
NOME_SITO = await leggiNomeSito();
const indice = await leggiIndice();
/* per sicurezza: con una risposta vuota o strana non si cancella nulla */
if(!indice || typeof indice !== "object" || !Object.keys(indice).length) throw new Error("indice vuoto o non valido: nessuna modifica");

const voluti = new Map();
for(const [id, g] of Object.entries(indice)){
  if(!okId(id) || !g || typeof g !== "object") continue;
  const vis = g.vis || (g.prova ? "prova" : "pub");
  if(vis === "prova" || g.prova) continue;   /* gare di prova: solo regia, niente paginetta (il link porta comunque alla gara, via 404.html) */
  voluti.set(id, pagina(id, g));
}

fs.mkdirSync(OUT, {recursive: true});
let scritte = 0, tolte = 0;
for(const [id, html] of voluti){
  const f = path.join(OUT, id, "index.html");
  if(fs.existsSync(f) && fs.readFileSync(f, "utf8") === html) continue;
  fs.mkdirSync(path.dirname(f), {recursive: true});
  fs.writeFileSync(f, html);
  scritte++;
}
for(const d of fs.readdirSync(OUT, {withFileTypes: true})){
  if(d.isDirectory() && !voluti.has(d.name)){ fs.rmSync(path.join(OUT, d.name), {recursive: true, force: true}); tolte++; }
}
console.log(`[${SITO}] gare nell'indice: ${Object.keys(indice).length} · paginette: ${voluti.size} · aggiornate: ${scritte} · tolte: ${tolte} · oggi: ${OGGI}`);
}

/* copia principale, poi le installazioni in sottocartella: un errore in una non ferma le altre */
const copie = [{db: DB_PRINCIPALE, sito: SITO_PRINCIPALE, nome: "Pallino Live", out: path.join(ROOT, "g")}];
if(!FILE){
  let ist = [];
  try{ ist = JSON.parse(fs.readFileSync(path.join(ROOT, "istanze.json"), "utf8")).istanze || []; }catch(e){ console.warn("istanze.json non letto:", e.message); }
  for(const i of ist) copie.push({db: i.firebase.databaseURL, sito: `${SITO_PRINCIPALE}${i.id}/`, nome: i.nome || "Pallino Live", out: path.join(ROOT, i.id, "g")});
}
let errori = 0;
for(const c of copie){
  DB = c.db; SITO = c.sito; PRODOTTO = c.nome;
  try{ await genera(c.out); }catch(e){ errori++; console.error(`[${c.sito}] ${e.message}`); }
}
if(errori === copie.length) process.exit(1);
