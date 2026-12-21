/* Pallino Live · formule.js — Incontri dei campionati a squadre (Base, Eccellenza) e tipi di torneo
   I file js/ si caricano in ordine da index.html e condividono le stesse variabili (script classici, non moduli:
   così la regia funziona anche aperta dal disco). L'ordine conta. */
/* Formule di gara: per una nuova competizione a squadre basta aggiungerne una qui.
   pts = punti squadra per l'incontro vinto; step = cambio in staffetta; opts = specialità scelta all'acchito */
const FORMULE = {
  /* base = ordine della 1ª giornata (22/10/2026): resta solo per le gare già create, non si sceglie più */
  base: {nome:"Campionato Regionale a Squadre di Base", vecchia:true, matches:[
    {kind:"Singolo",  spec:"Italiana",   target:100, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"Filotto 60", target:600, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"Goriziana",  target:400, h:[""], a:[""], pts:1},
    {kind:"Coppia",   spec:"Italiana",   target:120, h:["",""], a:["",""], pts:1},
    {kind:"Coppia",   spec:"Filotto 60", target:800, h:["",""], a:["",""], pts:1},
    {kind:"Staffetta",spec:"Italiana",   target:180, step:60, h:["","",""], a:["","",""], pts:2}
  ]},
  /* dalla 2ª giornata: si gioca due incontri alla volta, gli ultimi due sono Coppia Italiana e Staffetta */
  base2: {nome:"Campionato Regionale a Squadre di Base", matches:[
    {kind:"Singolo",  spec:"Italiana",   target:100, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"Filotto 60", target:600, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"Goriziana",  target:400, h:[""], a:[""], pts:1},
    {kind:"Coppia",   spec:"Filotto 60", target:800, h:["",""], a:["",""], pts:1},
    {kind:"Coppia",   spec:"Italiana",   target:120, h:["",""], a:["",""], pts:1},
    {kind:"Staffetta",spec:"Italiana",   target:180, step:60, h:["","",""], a:["","",""], pts:2}
  ]},
  /* torneo: gli incontri non sono fissi, li scrive la regia (finestra "Incontri del torneo") */
  /* tabellone: batterie da 8 (3 turni) + finali (con eventuali partite dell'acqua); gli incontri si seguono in diretta a scelta */
  tabellone: {nome:"Torneo con batterie e finali", torneo:true, tab:true, matches:[]},
  torneo: {nome:"Torneo a incontri liberi (senza tabellone)", torneo:true, matches:[]},
  /* partite singole: uno o pochi incontri di un torneo (anche di altri), senza tabellone; di solito visibili solo con il link */
  singole: {nome:"Partite singole", torneo:true, singole:true, matches:[]},
  eccellenza: {nome:"Campionato Regionale a Squadre di Eccellenza", matches:[
    {kind:"Singolo",  spec:"Filotto 60", target:600, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"5 Birilli",  target:120, h:[""], a:[""], pts:1},
    {kind:"Singolo",  spec:"Goriziana",  target:500, h:[""], a:[""], pts:1},
    {kind:"Coppia",   spec:"", target:0, opt:-1, opts:[{spec:"5 Birilli",target:130},{spec:"Goriziana",target:500},{spec:"Filotto 60",target:800}], h:["",""], a:["",""], pts:1},
    {kind:"Staffetta",spec:"5 Birilli",  target:250, step:50, h:["","","","",""], a:["","","","",""], pts:1}
  ]}
};


/* Nuova gara (dal 21/12/2026): prima la specialità, poi la categoria della gara. Ogni categoria usa una delle FORMULE qui sopra.
   nofin: true/false = batterie senza/con finali (fisso), "scelta" = spunta "Senza finali" nel modulo.
   Carambola: incontri scritti a mano per turno (# Girone 1, # Quarti di finale…) con la formula "torneo";
   partita = distanza proposta, dist = distanze del regolamento FISBB 2026/2027, hcap = handicap (vantaggio scritto in ogni incontro).
   "Torneo a incontri liberi" non si sceglie più per la stecca: resta per le gare già create e come motore della carambola. */
const CATEGORIE = {
  stecca: {nome:"Stecca (birilli)", cat:[
    {k:"istituzionale", nome:"Prova Istituzionale", f:"tabellone", nofin:true},
    {k:"libera", nome:"Gara libera territoriale", f:"tabellone", nofin:false},
    {k:"eccellenza", nome:"Campionato Regionale a Squadre di Eccellenza", f:"eccellenza"},
    {k:"base", nome:"Campionato Regionale a Squadre di Base", f:"base2"},
    {k:"eliminazione", nome:"Torneo a eliminazione diretta", f:"tabellone", nofin:"scelta"},
    {k:"singole", nome:"Partite singole", f:"singole"}]},
  carambola: {nome:"Carambola", cat:[
    {k:"zonale", nome:"Gara di Circuito Zonale", f:"torneo", partita:{spec:"3 Sponde", target:20, rip:30},
      dist:"Distanze (punti/riprese): gironi 15/25, 20/30 o 25/35 · fase finale a gironi 20/30, 25/35 o 30/40 · eliminazione diretta 25/35, 30/40 o 40/50. Senza handicap."},
    {k:"coppa", nome:"Coppa Italia", f:"torneo", partita:{spec:"3 Sponde", target:30, rip:35}, hcap:true,
      dist:"Distanze (punti/riprese): 25/30, 30/35, 30/40 o 35/40. Con handicap: il vantaggio di ogni incontro si scrive in regia, sull'incontro."},
    {k:"ranking", nome:"Gara Nazionale Ranking", f:"torneo", partita:{spec:"3 Sponde", target:20, rip:30},
      dist:"Distanze (punti/riprese): come il circuito zonale (gironi 15/25–25/35, fase finale 20/30–30/40, eliminazione 25/35–40/50); nella formula a turni anche incontri a set. Senza handicap."}]}
};
const catOf = (disc, k) => ((CATEGORIE[disc] || {}).cat || []).find(c=>c.k===k) || null;
/* categoria di una gara: quella salvata, altrimenti dedotta dalla formula (gare create prima del 21/12/2026) */
function catDi(st){
  if(st && st.disc && catOf(st.disc, st.cat)) return {disc:st.disc, c:catOf(st.disc, st.cat)};
  const f = st && st.formula, nofin = !!(st && st.tab && st.tab.nofin);
  const k = /^base/.test(f) ? "base" : f==="eccellenza" ? "eccellenza" : f==="singole" ? "singole" : "eliminazione";
  return {disc:"stecca", c:catOf("stecca", k), nofin};
}
