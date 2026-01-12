// ====================
// FIREBASE CONFIG
// ====================
const firebaseConfig = {
  apiKey: "AIzaSyD6W2CE-Bn6miWzu8PE5lYQq3_2xSX-MLs",
  authDomain: "lavanderialuzi.firebaseapp.com",
  projectId: "lavanderialuzi",
  storageBucket: "lavanderialuzi.appspot.com",
  messagingSenderId: "474056559950",
  appId: "1:474056559950:web:cc4f6c8c19dad64e1da21f"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ====================
// COSTANTI GESTORE
// ====================
const MATRICOLA_GESTORE = "7077575";

// ====================
// ELEMENTI HTML
// ====================
const giornoInput = document.getElementById("giornoPrenotazione");
const macchinaSelect = document.getElementById("macchina");
const slotSelect = document.getElementById("slot");
const outputPrenotazione = document.getElementById("outputPrenotazione");
const listaPrenotazioniDiv = document.getElementById("listaPrenotazioni");
const grigliaMacchine = document.getElementById("grigliaMacchine");
const matricolaInput = document.getElementById("matricolaInput");
const salvaMatricolaBtn = document.getElementById("salvaMatricola");
const feedbackMatricola = document.getElementById("feedbackMatricola");
const prenotaBtn = document.getElementById("prenotaBtn");
const selectLingua = document.getElementById("selectLingua");
let lingua = "it";

// ====================
// DATI MACCHINE
// ====================
const macchine = {
  "Lavatrice 1": { tipo: "lavatrice", durata: 50 },
  "Lavatrice 2": { tipo: "lavatrice", durata: 50 },
  "Lavatrice 3": { tipo: "lavatrice", durata: 50 },
  "Lavatrice 4": { tipo: "lavatrice", durata: 50 },
  "Asciugatrice 5": { tipo: "asciugatrice", durata: 40 },
  "Asciugatrice 6": { tipo: "asciugatrice", durata: 40 }
};

// ====================
// TESTI MULTILINGUA
// ====================
const testi = {
  it: {
    matricola:"Matricola universitaria",
    salva:"Salva",
    prenota:"Prenota",
    nessunaPrenotazione:"Nessuna prenotazione.",
    avviata:"Avviata",
    lavatriceAvviata:"Lavatrice avviata",
    asciugatriceAvviata:"Asciugatrice avviata",
    confermaAnnulla:"Vuoi annullare questa prenotazione?",
    slotOccupato:"⚠️ Slot già prenotato!",
    titoloAccount:"Benvenuto",
    labelGiorno:"Seleziona giorno:",
    labelMacchina:"Macchina:",
    labelSlot:"Slot orario:",
    titoloPrenota:"Prenotazioni",
    titoloMiePrenotazioni:"Le mie prenotazioni",
    titoloStatoMacchine:"Stato macchine"
  },
  en: {
    matricola:"University ID",
    salva:"Save",
    prenota:"Book",
    nessunaPrenotazione:"No bookings.",
    avviata:"Started",
    lavatriceAvviata:"Washing machine started",
    asciugatriceAvviata:"Dryer started",
    confermaAnnulla:"Do you want to cancel this booking?",
    slotOccupato:"⚠️ Slot already booked!",
    titoloAccount:"Welcome",
    labelGiorno:"Select date:",
    labelMacchina:"Machine:",
    labelSlot:"Time slot:",
    titoloPrenota:"Bookings",
    titoloMiePrenotazioni:"My bookings",
    titoloStatoMacchine:"Machine status"
  },
  mn: {
    matricola:"Их сургуулийн дугаар",
    salva:"Хадгалах",
    prenota:"Захиалах",
    nessunaPrenotazione:"Захиалга байхгүй.",
    avviata:"Эхэлсэн",
    lavatriceAvviata:"Угаалгын машин эхэлсэн",
    asciugatriceAvviata:"Хатаагч эхэлсэн",
    confermaAnnulla:"Энэ захиалгыг цуцлах уу?",
    slotOccupato:"⚠️ Эдгээр цагийн зай аль хэдийн захиалагдсан!",
    titoloAccount:"Тавтай морил",
    labelGiorno:"Огноо сонгох:",
    labelMacchina:"Машин:",
    labelSlot:"Цагийн зай:",
    titoloPrenota:"Захиалгууд",
    titoloMiePrenotazioni:"Миний захиалгууд",
    titoloStatoMacchine:"Машинуудын төлөв"
  },
  ar: {
    matricola:"الرقم الجامعي",
    salva:"حفظ",
    prenota:"حجز",
    nessunaPrenotazione:"لا توجد حجوزات.",
    avviata:"بدأت",
    lavatriceAvviata:"تم تشغيل الغسالة",
    asciugatriceAvviata:"تم تشغيل النشافة",
    confermaAnnulla:"هل تريد إلغاء هذا الحجز؟",
    slotOccupato:"⚠️ الوقت محجوز بالفعل!",
    titoloAccount:"مرحباً",
    labelGiorno:"اختر التاريخ:",
    labelMacchina:"الآلة:",
    labelSlot:"الوقت:",
    titoloPrenota:"الحجوزات",
    titoloMiePrenotazioni:"حجوزاتي",
    titoloStatoMacchine:"حالة الآلات"
  }
};

// ====================
// FUNZIONI UTILI
// ====================
function getMatricola(){ return localStorage.getItem("matricola"); }
function setMatricola(val){ localStorage.setItem("matricola",val); }
function isGestore(){ return getMatricola()===MATRICOLA_GESTORE; }

function formattaOra(minuti){ 
  const h=Math.floor(minuti/60); 
  const m=minuti%60; 
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`; 
}

function generaSlot(durata){
  const slots=[]; 
  let minuti=9*60; 
  const fine=23*60; 
  const oggi=new Date(); 
  const oggiStr=oggi.toISOString().split("T")[0];
  while(minuti+durata<=fine){
    const slotText=formattaOra(minuti)+" – "+formattaOra(minuti+durata);
    if(giornoInput.value===oggiStr){ 
      const oraMinuti=oggi.getHours()*60+oggi.getMinutes(); 
      if(minuti+durata<=oraMinuti){minuti+=durata; continue;} 
    }
    slots.push(slotText); minuti+=durata;
  }
  return slots;
}

function generaCodice(macchina){ return macchina+"-"+Math.floor(1000+Math.random()*9000); }

// ====================
// INIZIALIZZAZIONE MACCHINE SELECT
// ====================
macchinaSelect.innerHTML="";
for(let key in macchine){ 
  const opt=document.createElement("option"); 
  opt.value=key; 
  opt.textContent=key; 
  macchinaSelect.appendChild(opt); 
}

// ====================
// GIORNO MINIMO
// ====================
const oggiStr=new Date().toISOString().split("T")[0];
giornoInput.min=oggiStr; 
giornoInput.value=oggiStr;

// ====================
// SALVA MATRICOLA
// ====================
salvaMatricolaBtn.addEventListener("click",()=>{
  const val=matricolaInput.value.trim();
  if(!val){ 
    feedbackMatricola.textContent=testi[lingua].matricola+"!"; 
    return; 
  }
  setMatricola(val); 
  feedbackMatricola.textContent="✅ "+testi[lingua].salva+"!";
  aggiornaMiePrenotazioni();
});

// ====================
// AGGIORNA SLOT DISPONIBILI
// ====================
async function aggiornaSlotDisponibili(){
  const macchina=macchinaSelect.value; 
  const giorno=giornoInput.value;
  const snapshot=await db.collection("prenotazioni").where("macchina","==",macchina).where("giorno","==",giorno).get();
  const prenotati=snapshot.docs.map(doc=>doc.data().slot);
  const slots=generaSlot(macchine[macchina].durata);
  slotSelect.innerHTML="";
  slots.forEach(s=>{
    const opt=document.createElement("option");
    opt.value=s; 
    opt.textContent=prenotati.includes(s)?s+" (occupato)":s;
    if(prenotati.includes(s) && !isGestore()) opt.disabled=true;
    slotSelect.appendChild(opt);
  });
  aggiornaStatoMacchine();
}

// ====================
// PRENOTA
// ====================
prenotaBtn.addEventListener("click",async()=>{
  const matricola=getMatricola();
  if(!matricola){ outputPrenotazione.textContent="⚠️ "+testi[lingua].matricola+"!"; return; }
  const macchina=macchinaSelect.value; 
  const slot=slotSelect.value; 
  const giorno=giornoInput.value;
  const snapshot=await db.collection("prenotazioni")
    .where("macchina","==",macchina)
    .where("giorno","==",giorno)
    .where("slot","==",slot)
    .get();
  if(!snapshot.empty && !isGestore()){ 
    outputPrenotazione.textContent=testi[lingua].slotOccupato; 
    aggiornaSlotDisponibili(); 
    return; 
  }
  const codice=generaCodice(macchina);
  await db.collection("prenotazioni").add({
    macchina, slot, giorno, matricola, codice, stato:"prenotata", avviata:false, creata_il:firebase.firestore.FieldValue.serverTimestamp()
  });
  outputPrenotazione.textContent=`✅ ${testi[lingua].prenota}!\nMacchina: ${macchina}\nSlot: ${slot}\nGiorno: ${giorno}\nCodice: ${codice}`;
  aggiornaSlotDisponibili(); 
  aggiornaMiePrenotazioni();
});

// ====================
// LE MIE PRENOTAZIONI
// ====================
function aggiornaMiePrenotazioni(){
  const matricola=getMatricola(); 
  const gestore=isGestore();
  let query=db.collection("prenotazioni");
  if(!gestore) query=query.where("matricola","==",matricola);
  query.orderBy("giorno").get().then(snapshot=>{
    listaPrenotazioniDiv.innerHTML="";
    if(snapshot.empty){ 
      listaPrenotazioniDiv.textContent=testi[lingua].nessunaPrenotazione; 
      return; 
    }
    snapshot.docs.forEach(doc=>{
      const data=doc.data(); 
      const div=document.createElement("div"); 
      div.className="prenotazione";

      const info=document.createElement("span"); 
      info.textContent=`${data.macchina} | ${data.slot} | ${data.giorno}`;

      const avviaBtn=document.createElement("button");
      const [inizio, fine]=data.slot.split(" – ").map(t=>{ const [h,m]=t.split(":"); return parseInt(h)*60+parseInt(m); });
      const minutiAttuali=(new Date()).getHours()*60+(new Date()).getMinutes();

      if(gestore || (minutiAttuali>=inizio && minutiAttuali<=fine && !data.avviata)) avviaBtn.disabled=false;
      else avviaBtn.disabled=true;

      avviaBtn.textContent=data.avviata?testi[lingua].avviata:(macchine[data.macchina].tipo==="lavatrice"?testi[lingua].lavatriceAvviata:testi[lingua].asciugatriceAvviata);
      avviaBtn.addEventListener("click",async()=>{
        await doc.ref.update({avviata:true}); 
        aggiornaStatoMacchine(); 
        aggiornaMiePrenotazioni();
      });

      const annullaBtn=document.createElement("button"); 
      annullaBtn.textContent="Annulla";
      annullaBtn.addEventListener("click",async()=>{
        if(confirm(testi[lingua].confermaAnnulla)){
          await doc.ref.delete(); 
          aggiornaSlotDisponibili(); 
          aggiornaMiePrenotazioni();
        }
      });

      div.appendChild(info); 
      div.appendChild(avviaBtn); 
      div.appendChild(annullaBtn);

      if(gestore){
        const resetBtn=document.createElement("button"); 
        resetBtn.textContent="🔄 Reset Avvio";
        resetBtn.addEventListener("click",async()=>{
          await doc.ref.update({avviata:false}); 
          aggiornaStatoMacchine(); 
          aggiornaMiePrenotazioni();
        });
        div.appendChild(resetBtn);
      }

      listaPrenotazioniDiv.appendChild(div);
    });
  }).catch(err=>console.error(err));
}

// ====================
// STATO MACCHINE
// ====================
async function aggiornaStatoMacchine(){
  const oggi=new Date().toISOString().split("T")[0];
  const snapshot=await db.collection("prenotazioni").where("giorno","==",oggi).get();
  grigliaMacchine.innerHTML="";
  for(let key in macchine){
    const div=document.createElement("div"); 
    const prenotata=snapshot.docs.some(doc=>doc.data().macchina===key && doc.data().avviata);
    div.className=prenotata?"macchina avviata":"macchina libera";
    div.textContent=key; 
    grigliaMacchine.appendChild(div);
  }
}

// ====================
// AGGIORNA TESTI
// ====================
function aggiornaTesti(){
  document.getElementById("labelMatricola").textContent = testi[lingua].matricola;
  document.getElementById("salvaMatricola").textContent = testi[lingua].salva;
  document.getElementById("prenotaBtn").textContent = testi[lingua].prenota;
  document.getElementById("titoloAccount").textContent = testi[lingua].titoloAccount;
  document.getElementById("labelGiorno").textContent = testi[lingua].labelGiorno;
  document.getElementById("labelMacchina").textContent = testi[lingua].labelMacchina;
  document.getElementById("labelSlot").textContent = testi[lingua].labelSlot;
  document.getElementById("titoloPrenota").textContent = testi[lingua].titoloPrenota;
  document.getElementById("titoloMiePrenotazioni").textContent = testi[lingua].titoloMiePrenotazioni;
  document.getElementById("titoloStatoMacchine").textContent = testi[lingua].titoloStatoMacchine;
}

// ====================
// CAMBIO LINGUA
// ====================
selectLingua.addEventListener("change",()=>{
  lingua = selectLingua.value; 
  aggiornaTesti();
  aggiornaMiePrenotazioni(); 
  aggiornaSlotDisponibili();
});

// ====================
// EVENTI
// ====================
giornoInput.addEventListener("change",aggiornaSlotDisponibili);
macchinaSelect.addEventListener("change",aggiornaSlotDisponibili);

// ====================
// MENU LATERALE
// ====================
document.querySelectorAll(".menu-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".menu-btn").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    const target=btn.getAttribute("data-target");
    document.querySelectorAll(".section").forEach(sec=>sec.classList.remove("active-section"));
    document.getElementById(target).classList.add("active-section");
  });
});

// ====================
// INIZIALIZZA
// ====================
aggiornaTesti();
aggiornaSlotDisponibili();
aggiornaMiePrenotazioni();
aggiornaStatoMacchine();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
    .then(() => console.log("Service Worker registrato"))
    .catch(err => console.error("SW errore", err));
}
