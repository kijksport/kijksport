// Meld iets: de tekst die een tester via het deelmenu verstuurt (meestal naar de WhatsApp-groep KijkSport meldingen).
// Geen server: de app zet de melding alleen klaar; de tester kiest zelf de app en de ontvanger.
// Bewust niet in de melding: kijklijst, herinneringen, voorkeuren, logboek of een vast toestel-id.

export const KOP='KijkSport-melding';
export const MAX_FOTOS=3,MAX_ZIJDE=1600;
export const soortenMelding=[
 {id:'fout',naam:'Fout'},
 {id:'gegevens',naam:'Gegevens kloppen niet'},
 {id:'idee',naam:'Idee'},
 {id:'anders',naam:'Iets anders'},
] as const;
export type SoortMelding=typeof soortenMelding[number]['id'];
export type Context={id:string;label:string;waarde:string};
export type Concept={code:string;soort:SoortMelding;wat:string;stappen:string;uit:string[];evenement?:{id:string;titel:string;datum:string}};

/** Code per melding, op Nederlandse tijd: KS-ddmm-uumm. Zoeken op de code vindt de melding terug in WhatsApp. */
export function meldCode(d:Date):string{
 const p=Object.fromEntries(new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));
 return 'KS-'+p.day+p.month+'-'+p.hour+p.minute;
}
export const leegConcept=(d:Date):Concept=>({code:meldCode(d),soort:'fout',wat:'',stappen:'',uit:[]});
/** Bestandsnaam van een foto, met de code erin, zodat beeld en tekst bij elkaar te houden zijn. */
export const fotoNaam=(code:string,i:number)=>'KijkSport-'+code+'-'+(i+1)+'.jpg';
/** Nieuwe maat bij verkleinen: de langste zijde hooguit max, nooit groter dan het origineel. */
export function schaal(b:number,h:number,max=MAX_ZIJDE):{b:number;h:number}{
 const f=Math.min(1,max/Math.max(b,h,1));return {b:Math.max(1,Math.round(b*f)),h:Math.max(1,Math.round(h*f))};
}
/** Leest een bewaard concept. Wat niet klopt valt weg; null als er niets bruikbaars is. */
export function leesConcept(raw:string|null):Concept|null{
 try{const c=JSON.parse(raw||'null');if(!c||typeof c.code!=='string'||!/^KS-\d{4}-\d{4}$/.test(c.code))return null;
  const e=c.evenement;
  return {code:c.code,soort:soortenMelding.some(s=>s.id===c.soort)?c.soort:'fout',wat:typeof c.wat==='string'?c.wat:'',stappen:typeof c.stappen==='string'?c.stappen:'',uit:Array.isArray(c.uit)?c.uit.filter((x:unknown)=>typeof x==='string'):[],
   ...(e&&typeof e.id==='string'&&typeof e.titel==='string'&&typeof e.datum==='string'?{evenement:{id:e.id,titel:e.titel,datum:e.datum}}:{})};
 }catch{return null}
}
/** Systeem in gewone woorden, uit de browsernaam. Alleen het soort toestel en de versie, niets dat iemand herkenbaar maakt. */
export function systeem(ua:string,touch=0):string{
 const ios=ua.match(/(?:iPhone|CPU) OS (\d+)[_.](\d+)/);
 if(/iPhone/.test(ua)&&ios)return 'iPhone, iOS '+ios[1]+'.'+ios[2];
 if(/iPad/.test(ua)||(ua.includes('Macintosh')&&touch>1))return 'iPad'+(ios?', iPadOS '+ios[1]+'.'+ios[2]:'');
 const a=ua.match(/Android (\d+(?:\.\d+)?)/);if(a)return 'Android '+a[1];
 return /Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'Onbekend';
}
/** De tekst van de melding: kop met code, soort, wat er gebeurde, stappen, en de context die de tester heeft laten staan. */
export function meldTekst(c:Concept,context:Context[],fotos:number):string{
 const naam=soortenMelding.find(s=>s.id===c.soort)!.naam,ctx=context.filter(x=>!c.uit.includes(x.id)&&x.waarde);
 return [
  KOP+' '+c.code,
  'Soort: '+naam,
  ...(c.wat.trim()?['','Wat er gebeurde:',c.wat.trim()]:[]),
  ...(c.stappen.trim()?['','Stappen:',c.stappen.trim()]:[]),
  ...(ctx.length?['','Gegevens van de app:',...ctx.map(x=>x.label+': '+x.waarde)]:[]),
  ...(fotos?['','Foto\'s: '+fotos+' ('+Array.from({length:fotos},(_,i)=>fotoNaam(c.code,i)).join(', ')+')']:[]),
 ].join('\n');
}
