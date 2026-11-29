// Meld iets (1.8.4, KNTD-32): een melding klaarzetten en via het deelmenu van de telefoon delen, meestal in de WhatsApp-groep.
// Geen server en geen upload. Het concept blijft op dit toestel tot de tester het wist: de tekst in de gewone opslag,
// de verkleinde foto's in IndexedDB (de gewone opslag is klein en bevat de kijklijst).
import {useEffect,useRef,useState} from 'react';
import {Check,ChevronDown,Copy,ImagePlus,Trash2,Upload,X} from 'lucide-react';
import {opslag,kanaal} from './kanaal';
import {MAX_FOTOS,fotoNaam,leegConcept,leesConcept,meldTekst,schaal,soortenMelding,type Concept,type Context} from './melden-kern';

const SLEUTEL='kijksport-melding',DB=(kanaal==='test'?'proef-':'')+'kijksport-melding';
type Foto={blob:Blob;url:string};
export type Evenement={id:string;titel:string;datum:string};

// IndexedDB: één record 'concept' met de code en de foto's als ArrayBuffer (betrouwbaarder in Safari dan Blob).
function open():Promise<IDBDatabase>{return new Promise((ok,nee)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos');r.onsuccess=()=>ok(r.result);r.onerror=()=>nee(r.error)})}
async function metStore<T>(modus:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest|void):Promise<T|undefined>{
 const d=await open();try{return await new Promise<T|undefined>((ok,nee)=>{const t=d.transaction('fotos',modus),r=f(t.objectStore('fotos'));t.oncomplete=()=>ok(r?r.result as T:undefined);t.onerror=()=>nee(t.error);t.onabort=()=>nee(t.error)})}finally{d.close()}
}
async function bewaarFotos(code:string,fotos:Foto[]){const buf=await Promise.all(fotos.map(f=>f.blob.arrayBuffer()));await metStore('readwrite',s=>{s.put({code,fotos:buf},'concept')})}
async function leesFotos(code:string):Promise<Foto[]>{const r=await metStore<{code:string;fotos:ArrayBuffer[]}>('readonly',s=>s.get('concept'));if(!r||r.code!==code||!Array.isArray(r.fotos))return [];return r.fotos.slice(0,MAX_FOTOS).map(b=>{const blob=new Blob([b],{type:'image/jpeg'});return {blob,url:URL.createObjectURL(blob)}})}
async function wisFotos(){await metStore('readwrite',s=>{s.delete('concept')})}

/** Verkleint op het toestel en slaat opnieuw op als JPEG. Daarbij gaan EXIF-gegevens, ook de locatie, verloren. Mislukt het, dan geen foto: nooit het origineel. */
async function verklein(f:File):Promise<Blob>{
 const url=URL.createObjectURL(f);
 try{
  const img=new Image();img.src=url;await img.decode();
  const {b,h}=schaal(img.naturalWidth,img.naturalHeight),c=document.createElement('canvas');c.width=b;c.height=h;
  const g=c.getContext('2d');if(!g)throw Error('geen canvas');g.fillStyle='#fff';g.fillRect(0,0,b,h);g.drawImage(img,0,0,b,h);
  const blob=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.85));if(!blob||!blob.size)throw Error('leeg');return blob;
 }finally{URL.revokeObjectURL(url)}
}
const kb=(n:number)=>n<1e6?Math.round(n/1e3)+' kB':(n/1e6).toFixed(1).replace('.',',')+' MB';

export function Melden({open:openNu,onClose,basis,evenement}:{open:boolean;onClose:()=>void;basis:Context[];evenement?:Evenement|null}){
 const ref=useRef<HTMLDialogElement>(null),kies=useRef<HTMLInputElement>(null);
 const[c,setC]=useState<Concept>(()=>{try{return leesConcept(opslag().getItem(SLEUTEL))||leegConcept(new Date())}catch{return leegConcept(new Date())}});
 const[fotos,setFotos]=useState<Foto[]>([]),[fotosGeladen,setFotosGeladen]=useState(false),[bezig,setBezig]=useState(false);
 const[tekstOk,setTekstOk]=useState<boolean|null>(null),[fotosOk,setFotosOk]=useState<boolean|null>(null);
 const[melding,setMelding]=useState(''),[gedeeld,setGedeeld]=useState<''|'wa'|'tekst'|'fotos'|'gekopieerd'|'mislukt'>('');
 useEffect(()=>{const d=ref.current;if(!d)return;if(openNu&&!d.open)d.showModal();else if(!openNu&&d.open)d.close()},[openNu]);
 // Bij openen vanuit een evenement: dat evenement in de melding, en de soort op Gegevens als er nog niets is ingevuld.
 useEffect(()=>{if(openNu&&evenement)setC(x=>({...x,evenement,soort:x.wat.trim()?x.soort:'gegevens',uit:x.uit.filter(i=>i!=='evenement')}))},[openNu,evenement]);
 useEffect(()=>{if(openNu){setMelding('');setGedeeld('')}},[openNu]);
 // Foto's van een eerder concept terughalen.
 useEffect(()=>{let weg=false;leesFotos(c.code).then(f=>{if(!weg)setFotos(f)}).catch(()=>{}).finally(()=>{if(!weg)setFotosGeladen(true)});return()=>{weg=true}},[]);// eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{try{opslag().setItem(SLEUTEL,JSON.stringify(c));setTekstOk(true)}catch{setTekstOk(false)}},[c]);
 useEffect(()=>{if(!fotosGeladen)return;let weg=false;(fotos.length?bewaarFotos(c.code,fotos):wisFotos()).then(()=>{if(!weg)setFotosOk(true)},()=>{if(!weg)setFotosOk(false)});return()=>{weg=true}},[fotos,fotosGeladen,c.code]);

 const ctx:Context[]=[...basis.slice(0,2),...(c.evenement?[{id:'evenement',label:'Evenement',waarde:c.evenement.titel+' ('+c.evenement.datum+', '+c.evenement.id+')'}]:[]),...basis.slice(2)];
 const tekst=meldTekst(c,ctx,fotos.length),leeg=!c.wat.trim()&&!c.stappen.trim()&&!fotos.length;
 const zet=(f:Partial<Concept>)=>{setC(x=>({...x,...f}));setGedeeld('')};

 async function voegToe(lijst:FileList|null){
  const bestanden=[...(lijst||[])].filter(f=>f.type.startsWith('image/')||/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name));if(!bestanden.length)return;
  const plek=MAX_FOTOS-fotos.length,te=bestanden.slice(0,plek);setBezig(true);setMelding('');
  const nieuw:Foto[]=[];let mis=0;
  for(const f of te){try{const blob=await verklein(f);nieuw.push({blob,url:URL.createObjectURL(blob)})}catch{mis++}}
  setFotos(x=>[...x,...nieuw].slice(0,MAX_FOTOS));setBezig(false);setGedeeld('');
  setMelding([mis?(mis===1?'Eén foto kon niet worden verwerkt en is niet toegevoegd. Kies een andere.':mis+' foto\'s konden niet worden verwerkt en zijn niet toegevoegd.'):'',bestanden.length>plek?'Er passen hooguit '+MAX_FOTOS+' foto\'s bij een melding.':''].filter(Boolean).join(' '));
 }
 function verwijder(i:number){setFotos(x=>{URL.revokeObjectURL(x[i].url);return x.filter((_,j)=>j!==i)});setGedeeld('')}
 const bestanden=()=>fotos.map((f,i)=>new File([f.blob],fotoNaam(c.code,i),{type:'image/jpeg',lastModified:Date.now()}));
 // Delen zonder iets eerst af te wachten: de telefoon opent het deelmenu alleen direct na een tik.
 // Tekst en foto's gaan apart: de iPhone deelt geen afbeelding en tekst tegelijk naar WhatsApp (WebKit-bug 251500);
 // gecombineerd kwam er in WhatsApp niets aan (melding maker 29 nov). Daarom eerst de tekst, dan de foto's, naar hetzelfde gesprek.
 async function deel(){
  setMelding('');
  try{
   if(navigator.share){await navigator.share({text:tekst});setGedeeld('tekst')}
   else{await navigator.clipboard.writeText(tekst);setGedeeld('gekopieerd')}
  }catch(err){
   if((err as Error).name==='AbortError'){setMelding('Delen geannuleerd. Je melding staat er nog.');return}
   try{await navigator.clipboard.writeText(tekst);setGedeeld('gekopieerd')}catch{setGedeeld('mislukt')}
  }
 }
 async function kopieer(){try{await navigator.clipboard.writeText(tekst);setMelding('Tekst gekopieerd. Plak hem in hetzelfde gesprek.')}catch{setMelding('Kopiëren lukte niet. Open Bekijk de tekst, houd de tekst vast en kies Kopieer.')}}
 async function deelFotos(){const files=bestanden();setMelding('');try{if(navigator.canShare?.({files})){await navigator.share({files});setGedeeld('fotos')}else setMelding('Deze telefoon kan foto\'s niet vanuit de app delen. Stuur ze vanuit Foto\'s naar hetzelfde gesprek.')}catch(err){if((err as Error).name==='AbortError')setMelding('Foto\'s delen geannuleerd. Ze staan er nog.');else setMelding('Delen van de foto\'s lukte niet. Stuur ze vanuit Foto\'s naar hetzelfde gesprek.')}}
 function wis(){if(!confirm('Deze melding wissen? Tekst en foto\'s verdwijnen van dit toestel.'))return;fotos.forEach(f=>URL.revokeObjectURL(f.url));setFotos([]);setC(leegConcept(new Date()));setGedeeld('');setMelding('Melding gewist.')}

 const bewaard=tekstOk===false||fotosOk===false?<p className="melden-bewaard fout" role="status">Bewaren op dit toestel lukte niet{fotosOk===false&&tekstOk!==false?' voor de foto\'s':''}. Alles staat nog in dit scherm; deel het nu of kopieer de tekst.</p>
  :!leeg&&tekstOk&&(fotosOk||!fotos.length)?<p className="melden-bewaard" role="status"><Check size={15}/>Concept bewaard op dit toestel.</p>:null;
 const na={wa:fotos.length?'WhatsApp is geopend met de tekst. Kies de groep en tik op verstuur. Kom daarna terug voor 2. Deel of bewaar de foto\'s.':'WhatsApp is geopend met de tekst. Kies de groep en tik op verstuur.',tekst:fotos.length?'Tekst klaargezet. Tik nu op 2. Deel of bewaar de foto\'s.':'Klaargezet in de app die je koos.',fotos:'Foto\'s klaargezet in de app die je koos.',gekopieerd:'Delen kan hier niet; de tekst is gekopieerd. Plak hem in WhatsApp.',mislukt:'Delen en kopiëren lukten niet. Open Bekijk de tekst, houd de tekst vast en kies Kopieer.'};
 const wa=encodeURIComponent(tekst);

 return <dialog ref={ref} className="blad smal melden" onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose()}}><div className="blad-inhoud">
  <div className="blad-top"><h2>Meld iets</h2><button className="rond" aria-label="Sluit Meld iets" onClick={onClose}><X/></button></div>
  <p>Klopt er iets niet of heb je een idee? Zet het hier klaar en deel het met Marco, het liefst in de WhatsApp-groep <b>KijkSport meldingen</b>.</p>
  <div className="keuzerij" role="group" aria-label="Soort melding">{soortenMelding.map(s=><button key={s.id} aria-pressed={c.soort===s.id} onClick={()=>zet({soort:s.id})}>{s.naam}</button>)}</div>
  {c.evenement&&<p className="melden-evenement"><span><small>Over</small><b>{c.evenement.titel}</b></span><button className="tekstknop" onClick={()=>zet({evenement:undefined})}>Haal weg</button></p>}
  <label className="melden-veld">Wat is er aan de hand?<textarea rows={4} value={c.wat} onChange={e=>zet({wat:e.target.value})} placeholder="Bijvoorbeeld: de zender klopt niet, of het beeld blijft hangen."/></label>
  <label className="melden-veld">Hoe kwam je daar? <small>Mag leeg blijven.</small><textarea rows={2} value={c.stappen} onChange={e=>zet({stappen:e.target.value})} placeholder="Bijvoorbeeld: Vandaag, Uitgelicht, tik op Details."/></label>
  <section className="melden-fotos" aria-labelledby="melden-fotos-titel"><h3 id="melden-fotos-titel">Foto's <small>{fotos.length} van {MAX_FOTOS}</small></h3>
   {fotos.length>0&&<ul>{fotos.map((f,i)=><li key={f.url}><img src={f.url} alt={'Foto '+(i+1)}/><span>{kb(f.blob.size)}</span><button className="rond klein" aria-label={'Verwijder foto '+(i+1)} onClick={()=>verwijder(i)}><Trash2 size={15}/></button></li>)}</ul>}
   <button className="knop" disabled={bezig||fotos.length>=MAX_FOTOS} onClick={()=>kies.current?.click()}><ImagePlus size={18}/>{bezig?'Bezig met verkleinen…':'Foto toevoegen'}</button>
   <input hidden ref={kies} type="file" accept="image/*" multiple onChange={e=>{voegToe(e.target.files);e.target.value=''}}/>
   <small>Uit Foto's, met de camera of uit Bestanden, ook een schermafbeelding. De app verkleint elke foto op dit toestel; de locatie gaat er daarbij af.</small></section>
  <details className="hulp melden-ctx"><summary><h3>Gaat mee met de melding</h3><ChevronDown size={18} aria-hidden="true"/></summary><div>
   <p className="klein">Helpt om de fout terug te vinden. Vink weg wat je niet wilt meesturen. Je kijklijst en voorkeuren gaan nooit mee.</p>
   <ul>{ctx.map(x=><li key={x.id}><label><input type="checkbox" checked={!c.uit.includes(x.id)} onChange={()=>zet({uit:c.uit.includes(x.id)?c.uit.filter(i=>i!==x.id):[...c.uit,x.id]})}/><span><b>{x.label}</b><small>{x.waarde}</small></span></label></li>)}</ul></div></details>
  <details className="hulp melden-tekst"><summary><h3>Bekijk de tekst</h3><ChevronDown size={18} aria-hidden="true"/></summary><div><textarea readOnly rows={8} value={tekst} onFocus={e=>e.currentTarget.select()}/><p className="klein">Code {c.code}. Zoek daarop in WhatsApp om de melding terug te vinden.</p></div></details>
  {bewaard}
  {melding&&<p className="inline-melding" role="status">{melding}</p>}
  {gedeeld&&<p className="melden-na" role="status">{na[gedeeld]}</p>}
  {/* WhatsApp via de eigen link van WhatsApp (whatsapp://send, terugval wa.me): het deelmenu leverde in WhatsApp niets af (melding maker 29 nov). */}
  <div className="acties melden-delen">
   <a className={'knop vol'+(leeg||bezig?' uit':'')} aria-disabled={leeg||bezig} href={leeg?undefined:'whatsapp://send?text='+wa} onClick={e=>{if(leeg||bezig){e.preventDefault();return}setMelding('');setGedeeld('wa')}}><Upload size={17}/>{fotos.length?'1. Stuur tekst via WhatsApp':'Stuur via WhatsApp'}</a>
   {fotos.length>0&&<button className={'knop'+(gedeeld==='wa'||gedeeld==='tekst'?' vol':'')} disabled={bezig} onClick={deelFotos}><ImagePlus size={17}/>2. Deel of bewaar de foto's</button>}</div>
  {!leeg&&<p className="klein">WhatsApp ging niet open? <a href={'https://wa.me/?text='+wa} target="_blank" rel="noreferrer" onClick={()=>setGedeeld('wa')}>Probeer deze link</a>, of <button className="tekstknop inline" onClick={deel}>deel via een andere app</button>.{fotos.length>0&&<> Foto's: kies in het deelmenu WhatsApp, of <b>Bewaar afbeelding</b> en voeg ze in WhatsApp toe met de +.</>}</p>}
  {!leeg&&<div className="acties"><button className="tekstknop" onClick={kopieer}><Copy size={15}/>Kopieer tekst</button><button className="tekstknop" onClick={wis}><Trash2 size={15}/>Wis melding</button></div>}
  <p className="klein">De app verstuurt zelf niets: jij kiest in WhatsApp de ontvanger en tikt op verstuur. Of het bericht aankomt, ziet de app niet.</p>
 </div></dialog>;
}
