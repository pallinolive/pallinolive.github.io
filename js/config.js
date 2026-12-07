/* Pallino Live · config.js — Collegamento a Firebase, indirizzo pubblico, nome del prodotto
   I file js/ si caricano in ordine da index.html e condividono le stesse variabili (script classici, non moduli:
   così la regia funziona anche aperta dal disco). L'ordine conta. */
/* ================= configurazione ================= */
const FIREBASE = {
  apiKey: "AIzaSyA-dQjwGq_btLA0r5kWGiGyRDFP_5RghRw",
  authDomain: "eg-biliardo-live.firebaseapp.com",
  databaseURL: "https://eg-biliardo-live-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "eg-biliardo-live",
  storageBucket: "eg-biliardo-live.firebasestorage.app",
  messagingSenderId: "175964490919",
  appId: "1:175964490919:web:3606b1b4b76c4c4e089f82"
};
/* indirizzo pubblico della pagina (serve solo quando la regia è aperta come file dal disco) */
const PUBLIC_URL = "https://enricogalli76.github.io/eg_billiards_regia/";
/* nome del prodotto: compare dove manca il circolo di riferimento (titoli delle pagine, piè di pagina) */
const PRODOTTO = {nome:"Pallino Live", regia:"Pallino Regia"};
/* il circolo di riferimento (nome, città, logo) non sta più qui: si sceglie in regia → Giocatori e squadre → Impostazioni
   (nodo org del database) e si carica all'avvio. Variabili riempite da js/org.js; finché non arrivano valgono questi valori neutri. */
const LOGO_NEUTRO = "img/pallino.svg";
let ORG = null;                                   /* nodo org: {csb: codice del circolo di riferimento, sigla} */
let CLUB = {name:"", short:"", city:""};          /* circolo di riferimento: squadra "di casa" delle gare nuove */
let CLUBCSB = "";                                 /* codice del circolo di riferimento ("" = nessuno) */
let LOGO_HOME = LOGO_NEUTRO, LOGO_56 = LOGO_NEUTRO, LOGO_96 = LOGO_NEUTRO;   /* logo del circolo, intero e ridotto per l'overlay */

