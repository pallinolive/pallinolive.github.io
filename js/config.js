/* Tabellone Live · config.js — Collegamento a Firebase, indirizzo pubblico, logo e dati del circolo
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
const LOGO_HOME = "img/logo.png";
const CLUB = {name:"Biliardo Seconda Passione", short:"Seconda Passione", city:"Bologna · BO"};

