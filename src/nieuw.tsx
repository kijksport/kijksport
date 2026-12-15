// Welkomstscherm na een update, zoals Apple dat in de eigen apps doet: kort wat er nieuw is, één knop om verder te gaan.
// Verschijnt één keer per versie, alleen voor wie de app al gebruikte. Nieuwe gebruikers slaan het over.
import {useEffect,useRef,type CSSProperties} from 'react';
import {opslag} from './kanaal';
import {Bookmark,History,Target,Sparkles,CalendarClock,MapPin,Flag,SlidersHorizontal,Users,Tv,Footprints,type LucideIcon} from 'lucide-react';
import packageInfo from '../package.json';

type Punt={icoon:LucideIcon;kleur:string;titel:string;tekst:string};
/** Nieuwste versie bovenaan. Houd het kort: hoogstens vier punten per versie, in gewone woorden. */
export const versies:{versie:string;punten:Punt[]}[]=[
 {versie:'1.9.8',punten:[
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Alleen de zender',tekst:'Bij een uitzending staat nu alleen de naam van de zender.'},
  {icoon:Sparkles,kleur:'#ff3d4f',titel:'Darts: 180',tekst:'Zitten alle drie de pijlen in de triple 20, dan verschijnt 180 bij het dartbord.'}]},
 {versie:'1.9.7',punten:[
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Opent vlotter',tekst:'De app start sneller, ook bij slecht bereik. Wat je ziet en kunt instellen blijft hetzelfde.'}]},
 {versie:'1.9.6',punten:[
  {icoon:Target,kleur:'var(--rood)',titel:'Uitgelicht kijkt vooruit',tekst:'Is er vandaag niets meer op tv, dan zie je bij Uitgelicht wat er daarna komt. Zo staat er niet twee keer hetzelfde bovenaan.'},
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'WK darts: middag en avond apart',tekst:'Elke speeldag heeft nu twee momenten: de middagsessie en de avondsessie om 20.00 uur, elk met de Nederlanders die dan spelen.'}]},
 {versie:'1.9.5',punten:[
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'Vandaag op volgorde van uitzending',tekst:'Toernooien staan nu op de tijd van hun uitzending van die dag. Wat al bezig is, staat dus boven wat later begint.'},
  {icoon:Target,kleur:'var(--rood)',titel:'Uitgelicht: wat nu op tv is',tekst:'Is er iets bezig met een uitzending, dan staat dat bij Uitgelicht. Daarna komt pas het eerstvolgende moment.'},
  {icoon:Flag,kleur:'var(--ok)',titel:'24 uur van Daytona',tekst:'Met Max Verstappen, eind januari op Ziggo Sport. Je vindt hem bij WEC, als optie 24 uur van Daytona (IMSA).'},
  {icoon:Footprints,kleur:'var(--ok)',titel:'Atletiek: alleen het stadion',tekst:'Veldlopen is eruit. Bij atletiek staan alleen wedstrijden in het stadion.'},
  {icoon:Sparkles,kleur:'var(--rood)',titel:'Nieuwe tekeningen voor Glory en MMA',tekst:'Ring en kooi in dezelfde lichte stijl als zwemmen en schaatsen. Twee vechters draaien om elkaar heen; bij een actie zie je wat er gebeurt.'}]},
 {versie:'1.9.4',punten:[
  {icoon:Sparkles,kleur:'var(--rood)',titel:'Kickboksen: Glory',tekst:'Nieuwe sport onder Overig, met Glory. Zet hem aan bij Sporten. Collision 10 in Arnhem staat erin: de voorrondes op Veronica, de hele avond op KIJK.'},
  {icoon:SlidersHorizontal,kleur:'var(--focus)',titel:'Wielrennen in drie delen',tekst:'Kies los voor de voorjaarsklassiekers, de grote rondes en het WK, en baanwielrennen. Er staan meer klassiekers in, en het EK en WK op de baan.'},
  {icoon:Tv,kleur:'var(--ok)',titel:'Veronica / KIJK',tekst:'Nieuwe kijkdienst bij Mijn kijkdiensten.'}]},
 {versie:'1.9.3',punten:[
  {icoon:Tv,kleur:'var(--focus)',titel:'Hockey: strafcorner',tekst:'De hockeytekening speelt nu een strafcorner na: aangeven, stoppen, sleeppush en doelpunt. Je ziet hem in de details en bij Uitgelicht; het label STRAFCORNER staat alleen in de details. Met Beperk beweging of de pauzeknop staat hij stil.'}]},
 {versie:'1.9.2',punten:[
  {icoon:Tv,kleur:'var(--focus)',titel:'Hockey: Pro League',tekst:'Onder Sporten > Hockey staat nu de Pro League. De wedstrijden van Oranje in Valencia staan erin, met de NOS als zender. Bij voetbal en hockey zie je de competitie naast de sport.'},
  {icoon:CalendarClock,kleur:'var(--rood)',titel:'Rustiger tijdenbord',tekst:'Het witte kader om de tijden van vandaag is weg. Wat al voorbij is, staat vager. In de details van een toernooi zie je nu ook alle uitzenddagen.'},
  {icoon:SlidersHorizontal,kleur:'var(--ok)',titel:'HBO Max Sport',tekst:'Nieuwe kijkdienst voor HBO Max met de Sport add-on, zoals voor live UFC. Je weergave gaat nu ook mee als je je selectie deelt.'}]},
 {versie:'1.9.1',punten:[
  {icoon:Sparkles,kleur:'var(--rood)',titel:'Kunstschaatsen',tekst:'Nieuwe sport: de Grand Prix-finale, het EK en het WK. Je ziet een schaatser een acht rijden, met sprongen en een pirouette.'},
  {icoon:Tv,kleur:'var(--focus)',titel:'Zwemmen in één bad',tekst:'Eén wedstrijdbad met de snelsten in het midden, zoals op tv. Bij de kijkdiensten staat nu ook YouTube.'}]},
 {versie:'1.8.9',punten:[
  {icoon:SlidersHorizontal,kleur:'var(--focus)',titel:'Keuken Kampioen Divisie',tekst:'Onder Sporten > Voetbal kun je nu ook de Keuken Kampioen Divisie (Eerste Divisie) aanzetten. Standaard staat hij uit.'}]},
 {versie:'1.8.8',punten:[
  {icoon:Tv,kleur:'var(--rood)',titel:'Bezig staat bij Nu',tekst:'Een wedstrijd die al begonnen is, blijft onder Nu staan zolang hij volgens de planning duurt, met Nu bezig erbij. Daarna schuift hij naar boven.'}]},
 {versie:'1.8.3',punten:[
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'Uitgelicht kijkt vooruit',tekst:'Wat al voorbij is, staat niet meer bij Uitgelicht. Ook in het rijtje sessies van een raceweekend zie je alleen wat nog komt.'}]},
 {versie:'1.8.2',punten:[
  {icoon:Flag,kleur:'var(--rood)',titel:'Rode stip over het circuit',tekst:'Bij Formule 1 rijdt een rode stip rondjes. In de eerste ronde kleuren de sectoren achter de stip in.'},
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Shorttrack zoals in het echt',tekst:'De schaatsers starten naast elkaar op de lijn, gaan daarna achter elkaar rijden en schaatsen tegen de klok in.'}]},
 {versie:'1.8.1',punten:[
  {icoon:MapPin,kleur:'var(--rood)',titel:'Baangegevens bij alle circuits',tekst:'Baanlengte, eerste Grand Prix en ronderecord staan nu bij elk circuit, ook als het aantal ronden nog niet bekend is.'},
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'Raceweekend klopt weer',tekst:'Bij een raceweekend staan alleen de sessies van dat weekend, niet meer die van hetzelfde circuit een jaar later.'}]},
 {versie:'1.8.0',punten:[
  {icoon:MapPin,kleur:'var(--rood)',titel:'Sectoren op bijna alle circuits',tekst:'23 van de 24 Formule 1-banen tonen nu de drie sectoren en de start/finish, overgenomen uit de baankaarten van de F1-app.'},
  {icoon:Flag,kleur:'var(--focus)',titel:'Vlag ook bij MotoGP en WEC',tekst:'In de details staat de vlag van het land nu ook achter MotoGP- en WEC-races.'},
  {icoon:SlidersHorizontal,kleur:'var(--ok)',titel:'Vlag-instelling bij Weergave',tekst:'Vlag aan, uit of wapperend en het schuifje voor de zichtbaarheid staan nu bovenaan bij Weergave in Sporten.'}]},
 {versie:'1.7.9',punten:[
  {icoon:Flag,kleur:'var(--rood)',titel:'Formule 1 in een nieuw jasje',tekst:'Elke sessie heeft een eigen beeld: een maatlat bij de training, Q1 tot Q3 bij de kwalificatie en vijf startlampen bij de race. De lucht volgt het licht op het circuit, van dag tot nacht.'},
  {icoon:Tv,kleur:'var(--focus)',titel:'Circuit in de lijst',tekst:'Bij Formule 1 staat de baan nu ook klein in elke kaart van Vandaag.'},
  {icoon:SlidersHorizontal,kleur:'var(--ok)',titel:'Vlag zo zichtbaar als je wilt',tekst:'Bij Formule 1 in Sporten stel je met een schuifje in hoe goed je de vlag achter het circuit ziet.'},
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'Agenda opent op de maand',tekst:'De Agenda begint nu met het maandoverzicht.'}]},
 {versie:'1.7.7',punten:[
  {icoon:History,kleur:'var(--ok)',titel:'Gezien',tekst:'Afgelopen evenementen verdwijnen uit je kijklijst naar een ingeklapt lijstje Gezien onderaan. In de Agenda staan ze gewoon op hun datum.'}]},
 {versie:'1.7.6',punten:[
  {icoon:MapPin,kleur:'var(--rood)',titel:'Staande banen liggen nu dwars',tekst:'Lange, smalle circuits zoals Jeddah en Montréal liggen een kwartslag gedraaid, zodat ze het beeld vullen. Het kompas wijst dan naar rechts.'},
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Status zonder knopvorm',tekst:'De status bij een evenement is een stip met tekst; het was nooit een knop.'}]},
 {versie:'1.7.5',punten:[
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Kortere, duidelijkere teksten',tekst:'Werkaantekeningen uit de beginfase zijn weg. Status, controledatum en bron staan op één regel.'},
  {icoon:Flag,kleur:'var(--rood)',titel:'Groter circuit met vlag',tekst:'Baan en vlag vullen het hele beeld; de baaninfo staat er direct onder.'}]},
 {versie:'1.7.3',punten:[
  {icoon:Flag,kleur:'var(--rood)',titel:'Circuit met vlag en info in beeld',tekst:'Baanlengte, ronden, record en de sectorkleuren staan nu in de baankaart, met de vlag van het land erachter.'},
  {icoon:MapPin,kleur:'var(--focus)',titel:'Volgende circuit in Sporten',tekst:'Bij Formule 1 zie je in de Sporten-tab de baan van de eerstvolgende race.'},
  {icoon:Tv,kleur:'var(--let)',titel:'Testbeeld op lege dagen',tekst:'Staat er niets op tv, dan zie je een testbeeld.'}]},
 {versie:'1.7.2',punten:[
  {icoon:MapPin,kleur:'var(--rood)',titel:'Alle circuits van 2027',tekst:'Elk F1-raceweekend van 2027 heeft nu een eigen baantekening.'},
  {icoon:SlidersHorizontal,kleur:'var(--focus)',titel:'Overzichtelijke Sporten-tab',tekst:'Sporten zijn ingeklapt. Met Sober zet je in één keer alle tekeningen en feiten uit.'},
  {icoon:Users,kleur:'var(--ok)',titel:'Nieuw colofon',tekst:'Wie KijkSport hebben gemaakt, met links naar ChatGPT en Claude.'}]},
 {versie:'1.7.1',punten:[
  {icoon:CalendarClock,kleur:'var(--focus)',titel:'Hele wedstrijd in je agenda',tekst:'Races en wedstrijden staan nu van begin tot (geschat) einde in je agenda. Toernooien van meerdere dagen blokkeren je agenda niet.'},
  {icoon:MapPin,kleur:'var(--rood)',titel:'Circuits bij de F1 van 2027',tekst:'Bij elk raceweekend van 2027 staat nu het circuit, met bron.'},
  {icoon:Flag,kleur:'var(--let)',titel:'Uitleg bij de circuitkleuren',tekst:'Onder de tekening staat wat de rode, blauwe en gele delen zijn: de drie tijdsectoren.'}]},
 {versie:'1.7.0',punten:[
  {icoon:Bookmark,kleur:'var(--rood)',titel:'Je kijklijst blijft bewaard',tekst:'Bij een nieuwe versie blijven je kijklijst en voorkeuren staan. Klopt één onderdeel niet meer, dan valt alleen dat weg.'},
  {icoon:History,kleur:'var(--ok)',titel:'Automatische reservekopie',tekst:'KijkSport bewaart zelf de laatste standen op dit toestel. Terugzetten kan via de informatieknop, onder Back-up.'},
  {icoon:Target,kleur:'var(--let)',titel:'Rustiger dartspijlen',tekst:'De pijlen vliegen nog steeds het bord in, maar trillen niet meer na.'},
  {icoon:Sparkles,kleur:'var(--focus)',titel:'Wat is nieuw',tekst:'Na elke update zie je voortaan op dit scherm kort wat er veranderd is.'}]},
];
const KEY='kijksport-gezien';
const nr=(v:string)=>v.split('.').map(Number).reduce((a,b)=>a*1000+(b||0),0);

/** Of het scherm bij deze start moet verschijnen. Bij een nieuwe gebruiker wordt de versie meteen als gezien genoteerd. */
export function nieuwTonen(status:'nieuw'|string):boolean{
 try{const gezien=opslag().getItem(KEY);if(gezien===packageInfo.version)return false;if(status==='nieuw'){opslag().setItem(KEY,packageInfo.version);return false}return versies.some(v=>v.versie===packageInfo.version)}catch{return false}
}
/** De punten sinds de laatst geziene versie, hoogstens vijf. Zonder eerdere notitie alleen die van deze versie. */
function punten(){let gezien:string|null=null;try{gezien=opslag().getItem(KEY)}catch{/* geen opslag */}
 const lijst=versies.filter(v=>nr(v.versie)<=nr(packageInfo.version)&&(gezien?nr(v.versie)>nr(gezien):v.versie===packageInfo.version));
 return (lijst.length?lijst:versies.slice(0,1)).flatMap(v=>v.punten).slice(0,5)}

export function Nieuw({open,onClose}:{open:boolean;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current;if(!d)return;if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close()},[open]);
 const klaar=()=>{try{opslag().setItem(KEY,packageInfo.version)}catch{/* dan verschijnt het scherm de volgende keer opnieuw */}onClose()};
 return <dialog ref={ref} className="nieuw" aria-labelledby="nieuw-titel" onCancel={e=>{e.preventDefault();klaar()}}>{open&&<div className="nieuw-inhoud">
  <header><img src={import.meta.env.BASE_URL+'icon-192.png'} alt="" width="72" height="72"/><h2 id="nieuw-titel">Nieuw in KijkSport</h2><p>Versie {packageInfo.version}</p></header>
  <ul>{punten().map((p,i)=>{const I=p.icoon;return <li key={p.titel} style={{'--i':i} as CSSProperties}><span className="nieuw-icoon" style={{color:p.kleur}}><I size={30} strokeWidth={2.2} aria-hidden="true"/></span><span><b>{p.titel}</b><span>{p.tekst}</span></span></li>})}</ul>
  <button className="knop vol" autoFocus onClick={klaar}>Ga verder</button>
 </div>}</dialog>;
}
