/* Pallino Live · org.js — Circolo di riferimento (nodo org): nome, città e logo del circolo "di casa", titoli e piè di pagina,
   scheda ⚙ Impostazioni dell'anagrafica.
   I file js/ si caricano in ordine da index.html e condividono le stesse variabili (script classici, non moduli:
   così la regia funziona anche aperta dal disco). L'ordine conta. */
/* ================= circolo di riferimento =================
   org = {csb: codice del circolo (circoli/<csb>), sigla: nome breve} — scritto dalla regia, letto da tutte le pagine.
   Nome, città e logo vengono dal circolo stesso (circoli/<csb>: nome, citta, logo), così si cambiano in un posto solo (scheda Circoli).
   Senza org (o con csb vuoto) il sito è neutrale: titoli e piè di pagina mostrano PRODOTTO.nome, logo LOGO_NEUTRO.
   Il logo ridotto per l'overlay (LOGO_56, LOGO_96) si calcola nel browser: nella WebView del telefono un logo grande ridotto
   a 28 px veniva seghettato (vedi LEGGIMI, 11/11/2026). */
let orgReady = false, orgCirc = null, orgRefC = null, orgMsg = "", orgBusy = false;
const cityFmt = c => String(c||"").trim().replace(/\s*\(([A-Za-z]{2})\)\s*$/, " · $1");                     /* "Bologna (BO)" → "Bologna · BO" */
const cityBase = c => String(c||"").trim().replace(/\s*(\([A-Za-z]{2}\)|·\s*[A-Za-z]{2})\s*$/, "");           /* "Bologna · BO" → "Bologna" */
const siteName = () => CLUB.name || PRODOTTO.nome;
const footTxt = () => CLUB.name ? CLUB.name + (cityBase(CLUB.city) ? " · " + cityBase(CLUB.city) : "") : PRODOTTO.nome;
const footHTML = extra => `<div class="foot">${esc(footTxt())}${extra || ""}</div>`;

/* logo ridotto all'altezza h (riduzione a passi, più nitida), in PNG */
function logoRidotto(src, h, done){
  const im = new Image();
  im.onload = () => { const w0 = im.naturalWidth, h0 = im.naturalHeight; if(!w0 || !h0 || h0<=h) return done(src);
    const H = h, W = Math.max(1, Math.round(w0*h/h0)); let cur = im, cw = w0, ch = h0;
    while(ch > H*2){ const t = document.createElement("canvas"); t.width = Math.round(cw/2); t.height = Math.round(ch/2);
      t.getContext("2d").drawImage(cur, 0, 0, t.width, t.height); cur = t; cw = t.width; ch = t.height; }
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, W, H); try{ done(c.toDataURL("image/png")); }catch(e){ done(src); } };
  im.onerror = () => done(src);
  im.src = src;
}
function applyOrg(){
  const c = orgCirc || {};
  CLUBCSB = (ORG && ORG.csb) || "";
  CLUB = CLUBCSB ? {name:c.nome || "", short:String((ORG && ORG.sigla) || "").trim() || c.nome || "", city:cityFmt(c.citta)} : {name:"", short:"", city:""};
  const lg = CLUBCSB && c.logo ? c.logo : LOGO_NEUTRO;
  if(lg===LOGO_HOME) return;
  LOGO_HOME = LOGO_56 = LOGO_96 = lg;
  if(lg.startsWith("data:")){
    logoRidotto(lg, 56, u=>{ if(LOGO_HOME===lg){ LOGO_56 = u; orgRender(); } });
    logoRidotto(lg, 96, u=>{ if(LOGO_HOME===lg){ LOGO_96 = u; orgRender(); } });
  }
}
/* titoli delle pagine che dipendono dal circolo */
function orgTitle(){
  if(mode==="list") document.title = CLUB.name ? `${PRODOTTO.nome} · ${CLUB.name}` : PRODOTTO.nome;
  else if(mode==="giocs") document.title = "Giocatori · " + siteName();
  const fav = document.getElementById("favicon"); if(fav && LOGO_HOME!==LOGO_NEUTRO) fav.href = LOGO_HOME;
}
function orgRender(){
  orgTitle();
  if(mode==="anag") anRepaint();
  else if(["list","board","gioc","giocs","overlay","regiahome"].includes(mode)){
    if(mode==="regiahome" && document.activeElement && document.activeElement.closest && document.activeElement.closest("#newgara")) return;   /* non disturbare chi sta scrivendo una gara nuova */
    render();
  }
}
function orgDone(){ applyOrg(); orgReady = true; orgRender(); }
function watchOrg(){
  db.ref("org").on("value", s=>{
    ORG = s.val() || null; const k = (ORG && ORG.csb) || "";
    if(orgRefC && orgRefC.key!==k){ orgRefC.off(); orgRefC = null; orgCirc = null; }
    if(!k) return orgDone();
    if(orgRefC) return orgDone();
    orgRefC = db.ref("circoli/" + k);
    orgRefC.on("value", c=>{ orgCirc = c.val() || {}; orgDone(); }, ()=>{ orgCirc = {}; orgDone(); });
  }, ()=>{ ORG = null; orgDone(); });   /* nodo org non leggibile (regole non ancora pubblicate): sito neutrale */
}

/* ---- scheda ⚙ Impostazioni (anagrafica) ---- */
function anOrgHTML(){
  const cur = (ORG && ORG.csb) || "";
  const opts = `<option value="">— nessuno (sito neutrale) —</option>` + csbSorted().map(([k,c])=>`<option value="${esc(k)}"${k===cur ? " selected" : ""}>${esc(c.nome || k)}${c.citta ? " · " + esc(c.citta) : ""}</option>`).join("");
  return `<section class="panel"><h2>Circolo di riferimento</h2>
    <p class="hint">È il circolo “di casa”: nelle gare nuove le sue squadre giocano in casa, e il suo nome, la città e il logo compaiono nell'elenco delle gare,
    nei piè di pagina e nell'overlay. Senza circolo di riferimento il sito mostra solo il nome ${esc(PRODOTTO.nome)}.</p>
    <div class="row"><label>Circolo<select id="org-csb">${opts}</select></label>
      <label>Nome breve<input id="org-sigla" value="${esc((ORG && ORG.sigla) || "")}" placeholder="es. il nome corto del circolo" maxlength="30" autocomplete="off"></label></div>
    <p class="hint">Il nome breve compare sul tabellone quando la squadra di casa si chiama come il circolo. Nome, città e logo sono quelli del circolo:
    si cambiano nella scheda Circoli (il logo anche incollandolo).</p>
    <div class="lgr">${logoImg(cur ? LOGO_HOME : "", cur ? csbName(cur) : PRODOTTO.nome)}<span class="hint">${cur ? (LOGO_HOME===LOGO_NEUTRO ? "Il circolo non ha ancora un logo: si usa quello di " + esc(PRODOTTO.nome) + "." : "Logo del circolo") : ""}</span></div>
    ${orgMsg ? `<p class="hint ok">${esc(orgMsg)}</p>` : ""}
    <div class="btns"><span class="sp1"></span><button data-orgsave${orgBusy ? " disabled" : ""}>${orgBusy ? "Salvataggio…" : "Salva"}</button></div></section>
  <section class="panel"><h2>Gare già salvate</h2>
    <p class="hint">Le gare a squadre create prima dell'08/12/2026 non hanno il logo della squadra di casa: lo prendevano dal circolo di riferimento
    (nel sito neutrale compare il logo di ${esc(PRODOTTO.nome)}). Questo pulsante copia in ogni gara il logo della squadra di casa preso dall'anagrafica
    (della squadra o del suo circolo); se non c'è, mette l'iniziale. Prima conviene caricare i loghi mancanti nelle schede Circoli e Squadre.
    Le gare con modifiche non pubblicate aperte in regia vanno pubblicate prima.</p>
    ${fixMsg ? `<p class="hint ok">${esc(fixMsg)}</p>` : ""}
    <div class="btns"><span class="sp1"></span><button data-orgfix${fixBusy ? " disabled" : ""}>${fixBusy ? "Aggiornamento…" : "Completa la squadra di casa nelle gare"}</button></div></section>`;
}
/* gare vecchie: home.logo (o home.badge) e home.sq dalla squadra di casa dell'anagrafica */
let fixMsg = "", fixBusy = false;
async function orgFixHome(){
  fixBusy = true; fixMsg = ""; render();
  try{
    const all = (await db.ref("gare").once("value")).val() || {}, up = {}; let n = 0, senza = [];
    Object.entries(all).forEach(([id, st])=>{
      const f = FORMULE[st && st.formula]; if(!f || f.torneo || !st.home || st.home.logo) return;
      const k = st.home.sq || findSq(st.home.name, campOf(st.formula)) || (SQUADRE && SQUADRE[slug(st.home.name)] ? slug(st.home.name) : "");
      const lg = k ? sqLogoSrc(k) : "";
      if(k && !st.home.sq) up[`gare/${id}/home/sq`] = k;
      if(lg) up[`gare/${id}/home/logo`] = lg;
      else { if(!st.home.badge) up[`gare/${id}/home/badge`] = String(st.home.name || "?").trim().charAt(0).toUpperCase(); senza.push(st.home.name); }
      n++;
    });
    if(!n){ fixMsg = "Niente da fare: tutte le gare a squadre hanno già il logo della squadra di casa."; }
    else { await dbWrite(up);
      fixMsg = `Aggiornate ${n} gare.` + (senza.length ? ` Senza logo nell'anagrafica (messa l'iniziale): ${[...new Set(senza)].join(", ")}.` : ""); }
  }catch(err){ fixMsg = "Aggiornamento non riuscito (" + ((err && (err.code || err.message)) || "?") + ")"; }
  fixBusy = false; render();
}
async function orgSave(){
  const k = ($("#org-csb") || {}).value || "", sg = String(($("#org-sigla") || {}).value || "").trim();
  orgBusy = true; orgMsg = ""; render();
  try{ await dbWrite({org: k ? (sg ? {csb:k, sigla:sg} : {csb:k}) : null}); orgMsg = "Salvato ✓"; }
  catch(err){ orgMsg = err && err.code==="PERMISSION_DENIED" ? "Firebase rifiuta la scrittura: nelle regole del database manca il nodo org (vedi LEGGIMI)" : "Salvataggio non riuscito (" + ((err && (err.code || err.message)) || "?") + ")"; }
  orgBusy = false; render();
}
app.addEventListener("click", e=>{ if(mode!=="anag" || anTab!=="x") return;
  if(e.target.closest("[data-orgsave]")) orgSave();
  if(e.target.closest("[data-orgfix]") && !fixBusy) orgFixHome(); });
