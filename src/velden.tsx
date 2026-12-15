// Elke sport van bovenaf getekend: het veld, de baan, het bad of het bord, met de echte belijning.
// Maten zijn de gangbare reglementaire maten; ze dienen als tekening, niet als meetgegeven per stadion.
import {useEffect,useRef,useState,type ReactNode} from 'react';
import type {Event} from './core';
import {kalender} from './kalender';
import {useId} from 'react';
import data from './circuits.json';
import {track,type CircuitInfo} from './circuit';

export const circuits=data as unknown as Record<string,CircuitInfo>;
const aliases:[RegExp,string][]=[[/^lv26-/,'las-vegas'],[/^qa26-/,'qatar'],[/^ad26-/,'united-arab-emirates'],[/^br26/,'brazil'],[/^mx(?:q)?26/,'mexico'],[/^us26/,'united-states']];
/** Raceweekenden van 2027 (kalender-id) naar baanvorm. */
const weekend2027:Record<string,string>={e013:'bahrain',e014:'bahrain',e015:'saudi-arabia',e016:'australia',e017:'japan',e018:'china',e019:'miami',e020:'canada',e021:'monaco',e022:'portugal',e023:'great-britain',e024:'austria',e025:'belgium',e026:'hungary',e027:'italy',e028:'spain',e029:'azerbaijan',e030:'turkey',e031:'singapore',e032:'united-states',e033:'mexico',e034:'brazil',e035:'las-vegas',e036:'qatar',e037:'united-arab-emirates'};
/** Land van elk circuit (ISO-code), voor de vlag achter de baan. */
export const landVan:Record<string,string>={qatar:'qa',brazil:'br','united-arab-emirates':'ae','las-vegas':'us',mexico:'mx','united-states':'us',bahrain:'bh','saudi-arabia':'sa',australia:'au',japan:'jp',china:'cn',miami:'us',canada:'ca',monaco:'mc',portugal:'pt','great-britain':'gb',austria:'at',belgium:'be',hungary:'hu',italy:'it',spain:'es',azerbaijan:'az',turkey:'tr',singapore:'sg'};
export const landNaam:Record<string,string>={qa:'Qatar',br:'Brazilië',ae:'Verenigde Arabische Emiraten',us:'Verenigde Staten',mx:'Mexico',bh:'Bahrein',sa:'Saoedi-Arabië',au:'Australië',jp:'Japan',cn:'China',ca:'Canada',mc:'Monaco',pt:'Portugal',gb:'Groot-Brittannië',at:'Oostenrijk',be:'België',hu:'Hongarije',it:'Italië',es:'Spanje',az:'Azerbeidzjan',tr:'Turkije',sg:'Singapore'};
// Vlaggen uit flag-icons (MIT); alleen de landen met een circuit (F1, MotoGP, WEC).
const vlagBestanden=import.meta.glob('../node_modules/flag-icons/flags/4x3/{qa,br,ae,us,mx,bh,sa,au,jp,cn,ca,mc,pt,gb,at,be,hu,it,es,az,tr,sg,th,ar,fr,nl,de,cz,sm,my,id}.svg',{query:'?url',import:'default',eager:true}) as Record<string,string>;
/** Land van een MotoGP- of WEC-race, afgeleid uit titel en plaats. Volgorde telt: San Marino vóór Italië. */
const motorLanden:[RegExp,string][]=[[/San Marino|Misano/,'sm'],[/Thailand|Buriram/,'th'],[/Qatar|Lusail/,'qa'],[/Brazili|Goiânia|Interlagos|São Paulo/,'br'],[/Argentini/,'ar'],[/Verenigde Staten|Austin|Lone Star/,'us'],[/Spanje|Jerez|Catalon|Barcelona|Aragón|Valencia|Cheste/,'es'],[/Frankrijk|Le Mans/,'fr'],[/Itali|Mugello|Imola/,'it'],[/Nederland|Assen/,'nl'],[/Duitsland|Sachsenring/,'de'],[/Tsjechi|Brno/,'cz'],[/Groot-Brittanni|Silverstone/,'gb'],[/Oostenrijk|Spielberg/,'at'],[/Portugal|Portimão/,'pt'],[/Japan|Motegi|Fuji/,'jp'],[/Maleisi|Sepang/,'my'],[/Indonesi|Mandalika/,'id'],[/Australi|Adelaide|Phillip Island/,'au'],[/Bahrein|Bahrain/,'bh'],[/Spa-Francorchamps|Belgi/,'be']];
export function motorLand(e:Event){if(e.sport!=='motogp'&&e.sport!=='wec')return null;const t=e.title+' '+e.venue;return motorLanden.find(([r])=>r.test(t))?.[1]??null}
export const vlagUrl=(land:string)=>Object.entries(vlagBestanden).find(([k])=>k.endsWith('/'+land+'.svg'))?.[1]??null;
/** Baan van de eerstvolgende F1-race met een baankaart: voor plekken zonder eigen evenement, zoals de Sporten-tab. */
export function volgendeF1(vandaag=new Date().toISOString().slice(0,10)):{key:string;event:Event}|null{
 const es=(kalender as unknown as {events:Event[]}).events.filter(e=>e.sport==='f1'&&e.status!=='cancelled'&&e.end>=vandaag).sort((a,b)=>a.start.localeCompare(b.start));
 for(const e of es){const k=circuitKey(e);if(k)return {key:k,event:e}}return null;
}
/** Staande banen (veel hoger dan breed) liggen in het brede detailbeeld een kwartslag gedraaid: noorden wijst dan naar rechts. */
export function gedraaid(key:string|null,drempel=1.3){if(!key||!circuits[key])return false;const xs=circuits[key].points.map(q=>q[0]),ys=circuits[key].points.map(q=>q[1]);return (Math.max(...ys)-Math.min(...ys))/(Math.max(...xs)-Math.min(...xs))>drempel}
function draai(c:CircuitInfo):CircuitInfo{const xs=c.points.map(q=>q[0]),ys=c.points.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;return {...c,points:c.points.map(([x,y])=>[cx-(y-cy),cy+(x-cx)] as [number,number])}}
/** Soort F1-sessie uit de titel. Zonder losse sessie (heel raceweekend) geen laag. */
export type Sessie='vt'|'kwa'|'race'|'weekend';
export function sessieVan(e?:Event|null):Sessie{if(!e||!e.iso)return 'weekend';const t=e.title.toLowerCase();if(/vrije training/.test(t))return 'vt';if(/kwalificatie|shootout/.test(t))return 'kwa';return 'race'}
/** Daglicht op het circuit bij de start, uit de zonshoogte op die plek en dat moment: dag, schemer of nacht. */
export type Licht='dag'|'schemer'|'nacht';
export function zonshoogte(iso:string,lat:number,lon:number){const d=new Date(iso),dag=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,g=2*Math.PI/365*(dag-1+(d.getUTCHours()-12)/24);
 const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),eqt=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const tst=d.getUTCHours()*60+d.getUTCMinutes()+eqt+4*lon,ha=(tst/4-180)*Math.PI/180,la=lat*Math.PI/180;
 return Math.asin(Math.sin(la)*Math.sin(decl)+Math.cos(la)*Math.cos(decl)*Math.cos(ha))*180/Math.PI}
export function lichtVan(e:Event|null|undefined,c:CircuitInfo|null):Licht{if(!e?.iso||!c)return 'dag';const h=zonshoogte(e.iso,c.lat,c.lon);return h>6?'dag':h>-6?'schemer':'nacht'}
export function circuitKey(e:Event){if(e.sport!=='f1')return null;return weekend2027[e.id]??aliases.find(([p])=>p.test(e.id))?.[1]??null}

/** Ondergrond per sport: vloerkleur, tekstkleur op die vloer en een accent voor stippen en lijnen. */
export const veld:Record<string,{vloer:string;inkt:string;accent:string;plaat:string}>={
 f1:{vloer:'#26323c',inkt:'#fff',accent:'#ff4d5e',plaat:'Startopstelling op het rechte stuk'},
 motogp:{vloer:'#3b332b',inkt:'#fff',accent:'#ff8a1f',plaat:'Startopstelling op het rechte stuk'},
 wec:{vloer:'#1e2444',inkt:'#fff',accent:'#a995ff',plaat:'Rollende start, van dag naar nacht'},
 football:{vloer:'#1d7442',inkt:'#fff',accent:'#2fa862',plaat:'Veld, gebruikelijk 105 bij 68 meter'},
 tennis:{vloer:'#245c9e',inkt:'#fff',accent:'#3d8bdf',plaat:'Baan van 23,77 bij 10,97 meter'},
 cycling:{vloer:'#4d6b2c',inkt:'#fff',accent:'#e0a800',plaat:'Peloton en kopgroep op de weg'},
 swimming:{vloer:'#0f7da6',inkt:'#fff',accent:'#18a8cf',plaat:'Wedstrijdbad met acht banen, de snelsten in het midden'},
 speed:{vloer:'#dcedf6',inkt:'#10314c',accent:'#2a7fc2',plaat:'Baan van 400 meter met baanwissel'},
 short:{vloer:'#e6eff4',inkt:'#1c2452',accent:'#5d54c4',plaat:'Ovaal van 111,12 meter op 60 bij 30 meter ijs'},
 figure:{vloer:'#c9d3df',inkt:'#1f2b52',accent:'#c23a78',plaat:'IJsvloer van bovenaf: een acht met drie sprongen en een pirouette'},
 darts:{vloer:'#201c1a',inkt:'#fff',accent:'#e0523f',plaat:'Bord met twintig vakken, 20 bovenaan'},
 athletics:{vloer:'#b3432e',inkt:'#fff',accent:'#d9603f',plaat:'Atletiekbaan met acht banen'},
 gym:{vloer:'#d9c8a2',inkt:'#2c2414',accent:'#b08a3c',plaat:'Vloer van 12 bij 12 meter'},
 mma:{vloer:'#e3dacd',inkt:'#2a2331',accent:'#b06fc4',plaat:'Achthoekige kooi van bovenaf: een takedown en een submissie'},
 kickboxing:{vloer:'#e3dacd',inkt:'#2a2331',accent:'#d8a03a',plaat:'Ring van bovenaf: een lowkick van rood, een knie van blauw'},
 olympics:{vloer:'#a83f2c',inkt:'#fff',accent:'#d9603f',plaat:'Atletiekbaan met acht banen'},
 winter:{vloer:'#e9f1f6',inkt:'#12314d',accent:'#3f8fc9',plaat:'Skipiste met slalompoorten'},
 rugby:{vloer:'#27683a',inkt:'#fff',accent:'#3f9a58',plaat:'Veld van 100 meter met twee doelgebieden'},
 hockey:{vloer:'#1c57a3',inkt:'#fff',accent:'#3d86dd',plaat:'Strafcorner bij het doel: aangeven, stoppen en de sleeppush in het doel'},
};
const fallback={vloer:'#3a4450',inkt:'#fff',accent:'#8aa0b4',plaat:''};
export const vloer=(sport:string)=>veld[sport]||fallback;

type S={play:boolean;mini?:boolean;detail?:boolean};
const W='#f6f8f4';
/** Stip die langs een pad beweegt; zonder beweging staat hij stil op `at`. */
function Dot({at,path,dur,begin=0,play,children,...rest}:{at:[number,number];path:string;dur:number;begin?:number;play:boolean;children?:ReactNode}&React.SVGProps<SVGGElement>){
 return <g {...rest} transform={play?undefined:`translate(${at[0]} ${at[1]})`}>{children}{play&&<animateMotion path={path} dur={dur+'s'} begin={begin+'s'} repeatCount="indefinite"/>}</g>;
}
const stad=(x1:number,x2:number,y:number,r:number)=>`M${x1} ${y-r}H${x2}A${r} ${r} 0 0 1 ${x2} ${y+r}H${x1}A${r} ${r} 0 0 1 ${x1} ${y-r}Z`;

function Voetbal({play}:S){const pass='M112 196L204 104L296 182L236 226Z';return <>
 <rect width="400" height="300" fill="#1d7442"/>
 {Array.from({length:6},(_,i)=><rect key={i} x={21.5+i*59.5} y="34.5" width="29.75" height="231" fill="#228049"/>)}
 <g fill="none" stroke={W} strokeWidth="1.7">
  <rect x="21.5" y="34.5" width="357" height="231"/><path d="M200 34.5V265.5"/><circle cx="200" cy="150" r="31.1"/>
  <rect x="21.5" y="81.5" width="56.1" height="137.1"/><rect x="322.4" y="81.5" width="56.1" height="137.1"/>
  <rect x="21.5" y="118.85" width="18.7" height="62.3"/><rect x="359.8" y="118.85" width="18.7" height="62.3"/>
  <path d="M77.6 125.15A31.1 31.1 0 0 1 77.6 174.85M322.4 125.15A31.1 31.1 0 0 0 322.4 174.85"/>
  <path d="M21.5 137.6H15.5V162.4H21.5M378.5 137.6H384.5V162.4H378.5" strokeWidth="1.2"/>
  <path d="M21.5 38A3.5 3.5 0 0 0 25 34.5M375 34.5A3.5 3.5 0 0 0 378.5 38M378.5 262A3.5 3.5 0 0 0 375 265.5M25 265.5A3.5 3.5 0 0 0 21.5 262"/>
 </g>
 <g fill={W}><circle cx="200" cy="150" r="2"/><circle cx="58.9" cy="150" r="1.7"/><circle cx="341.1" cy="150" r="1.7"/></g>
 <path d={pass} fill="none" stroke={W} strokeWidth=".8" strokeDasharray="2 4" opacity=".45"/>
 <Dot at={[204,104]} path={pass} dur={9} play={play}><circle r="4.2" fill="#0d3a20" opacity=".35" cx="1.5" cy="2"/><circle r="4" fill="#fff" stroke="#14301f" strokeWidth=".8"/></Dot>
</>}

function Tennis({play}:S){const rally='M96 122L304 186L98 172L302 116Z';return <>
 <rect width="400" height="300" fill="#2b7a55"/>
 <rect x="69.3" y="89.7" width="261.4" height="120.6" fill="#245c9e"/>
 <g fill="none" stroke={W} strokeWidth="1.6">
  <rect x="69.3" y="89.7" width="261.4" height="120.6"/><path d="M69.3 104.8H330.7M69.3 195.2H330.7M129.6 104.8V195.2M270.4 104.8V195.2M129.6 150H270.4M69.3 150h4M330.7 150h-4"/>
 </g>
 <path d="M201.5 82V221" stroke="#0e2b4d" strokeWidth="3" opacity=".3"/><path d="M200 80V220" stroke={W} strokeWidth="2.4"/>
 <circle cx="200" cy="80" r="2.4" fill="#1b1b1b"/><circle cx="200" cy="220" r="2.4" fill="#1b1b1b"/>
 <Dot at={[304,186]} path={rally} dur={5.5} play={play}><circle r="3.4" cx="1.6" cy="2.4" fill="#0e2b4d" opacity=".35"/><circle r="3.4" fill="#d8f03c"/></Dot>
</>}

/** Zwemmen: één wedstrijdbad met acht banen. De snelsten zwemmen in het midden (baan 4 en 5), de rest volgt in een pijlpunt. De gele lijn is de wereldrecordlijn uit de tv-uitzending. */
function Zwembad({play,mini,pool}:S&{pool?:number}){const kort=pool===25,x0=kort?115:30,w=kort?170:340,T=9,uit=[3,2,1,0,0,1,2,3],lag=[.95,.6,.35,0,.1,.25,.7,.85],muts=['#e33e3e','#f6f8f4','#2456b8','#e0a800','#e0a800','#16242b','#e33e3e','#f6f8f4'],F='Bricolage Grotesque Variable, sans-serif';
 const xs=x0+14,xe=x0+w-14,baan=(i:number)=>73+22*i;
 // Zelfde beweging voor iedereen: duik, dan in rechte lijn naar de keerwand, even stil, weg. De achterstand is een tijdsverschil.
 const beweeg=(y:number,begin:number)=>play&&<><animateMotion path={`M${xs} ${y}H${xe}`} dur={T+'s'} begin={(begin-T)+'s'} repeatCount="indefinite" calcMode="linear" keyPoints="0;.18;1;1" keyTimes="0;.08;.7;1"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.86;.94;1" dur={T+'s'} begin={(begin-T)+'s'} repeatCount="indefinite"/></>;
 return <>
 <rect width="400" height="300" fill="#d5e0e4"/>
 <rect x={x0-8} y="54" width={w+16} height="192" rx="4" fill="#eef3f5"/>
 <rect x={x0} y="62" width={w} height="176" fill="#0f86b3"/>
 {Array.from({length:8},(_,i)=>{const y=baan(i);return <path key={i} d={`M${x0+14} ${y}H${x0+w-14}M${x0+14} ${y-4}v8M${x0+w-14} ${y-4}v8`} stroke="#0a5876" strokeWidth="2.2" opacity=".75"/>})}
 {Array.from({length:7},(_,k)=>{const y=84+22*k;return <g key={k} strokeWidth="2.4"><path d={`M${x0} ${y}H${x0+w}`} stroke={W}/><path d={`M${x0+34} ${y}H${x0+w-34}`} stroke="#2456b8" strokeDasharray="4 3"/><path d={`M${x0} ${y}h34M${x0+w-34} ${y}h34`} stroke="#e33e3e" strokeDasharray="4 3"/></g>})}
 <rect x={x0+w-4} y="62" width="4" height="176" fill="#16242b" opacity=".55"/>
 {Array.from({length:8},(_,i)=>{const y=baan(i),mid=i===3||i===4;return <g key={i}><rect x={x0-17} y={y-7} width="14" height="14" rx="2" fill={mid?'#e0a800':W} stroke="#8fa3ab" strokeWidth=".6"/>{!mini&&<text x={x0-10} y={y+3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1b2a33" fontFamily={F}>{i+1}</text>}</g>})}
 <g transform={play?undefined:`translate(${x0+w*.62+10} 0)`}><path d="M0 58V242" stroke="#e0a800" strokeWidth="2"/>{!mini&&<><rect x="-14" y="38" width="28" height="15" rx="7.5" fill="#e0a800"/><text y="49" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1b2a33" fontFamily={F}>WR</text></>}
  {play&&<animateMotion path={`M${xs} 0H${xe}`} dur={T+'s'} begin={(-.4-T)+'s'} repeatCount="indefinite" calcMode="linear" keyPoints="0;.18;1;1" keyTimes="0;.08;.7;1"/>}</g>
 {muts.map((m,i)=>{const y=baan(i);return <g key={i} transform={play?undefined:`translate(${x0+w*.62-uit[i]*14} ${y})`}>{beweeg(0,lag[i])}<g transform={play?`translate(0 ${y})`:undefined}>
  <path d="M-22 0h-16" stroke="#d6f1fa" strokeWidth="2.6" strokeLinecap="round" opacity=".6"/><ellipse rx="6.5" ry="2.8" fill="#f2c9a5"/><circle cx="5" r="2.4" fill={m} stroke="#0a3a4d" strokeWidth=".5"/>
  {play&&<><circle cx="1" cy="-4.6" r="1.4" fill="#fff"><animate attributeName="opacity" values="1;0" dur=".5s" calcMode="discrete" repeatCount="indefinite"/></circle><circle cx="1" cy="4.6" r="1.4" fill="#fff"><animate attributeName="opacity" values="0;1" dur=".5s" calcMode="discrete" repeatCount="indefinite"/></circle></>}
 </g></g>})}
</>}

/** Kunstschaatsen: de ijsvloer van bovenaf. Een schaatser rijdt een acht met drie sprongen (de stippellijn is de vlucht) en eindigt met een pirouette in het midden. */
const acht='M200 150A72 72 0 1 0 344 150A72 72 0 1 0 200 150A72 72 0 1 1 56 150A72 72 0 1 1 200 150';
const sprongen=[{d:'M315.6 207.3A72 72 0 0 0 336 182.9',van:.141,tot:.17,naam:'Lutz',x:296,y:186,b:44},{d:'M281.3 78.6A72 72 0 0 0 249.6 81.5',van:.292,tot:.32,naam:'Flip',x:265,y:103,b:38},{d:'M94.7 213.9A72 72 0 0 1 70.5 193.4',van:.531,tot:.559,naam:'Axel',x:112,y:186,b:42}];
function Kunstschaatsen({play,mini}:S){const id=useId().replace(/:/g,''),T='12s',F='Bricolage Grotesque Variable, sans-serif';
 const tijd=(a:number)=>a.toFixed(3);
 const toon=(van:number)=>play&&<animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${tijd(van)};${tijd(van+.01)};1`} dur={T} repeatCount="indefinite"/>;
 const groei=[0,...sprongen.flatMap(s=>[s.van,(s.van+s.tot)/2,s.tot]),1];
 const chip=(x:number,y:number,b:number,t:string)=>!mini&&<g><rect x={x-b/2} y={y-9} width={b} height="18" rx="9" fill="#1f2b52"/><text x={x} y={y+4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily={F}>{t}</text></g>;
 return <>
 <defs><linearGradient id={'ijs'+id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f8fbfd"/><stop offset="1" stopColor="#dbe7f0"/></linearGradient>
  <mask id={'vlucht'+id} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300"><rect width="400" height="300" fill="#fff"/><g fill="none" stroke="#000" strokeWidth="9">{sprongen.map(s=><path key={s.naam} d={s.d}/>)}</g></mask></defs>
 <rect width="400" height="300" fill="#c9d3df"/>
 <g fill="#1f2b52" opacity=".8">{Array.from({length:9},(_,i)=><rect key={i} x={140+i*14} y="38" width="10" height="9" rx="2"/>)}</g>
 {!mini&&<text x="201" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1f2b52" opacity=".7" fontFamily={F}>JURY</text>}
 <rect x="20" y="56" width="360" height="188" rx="50" fill="#1f2b52"/><rect x="26" y="62" width="348" height="176" rx="45" fill={`url(#ijs${id})`}/>
 <path d={acht} fill="none" stroke="#9fb6c8" strokeWidth="1" strokeDasharray="1 4" opacity=".7"/>
 <g>{play&&<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.92;.99;1" dur={T} repeatCount="indefinite"/>}
  <path d={acht} fill="none" stroke="#c23a78" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="906" strokeDashoffset={play?906:0} mask={`url(#vlucht${id})`}>{play&&<animate attributeName="stroke-dashoffset" values="906;0;0" keyTimes="0;.8;1" dur={T} repeatCount="indefinite"/>}</path>
  {sprongen.map(s=><g key={s.naam} opacity={play?0:1}>{toon(s.van)}<path d={s.d} fill="none" stroke="#c23a78" strokeWidth="2" strokeDasharray="3 4"/>{chip(s.x,s.y,s.b,s.naam)}</g>)}
  <g opacity={play?0:1}>{toon(.8)}<path d="M200 154a4 4 0 1 1 0 -8a6 6 0 1 1 0 12a9 9 0 1 1 0 -18a12 12 0 1 1 0 24" fill="none" stroke="#c23a78" strokeWidth="1.4"/>{chip(200,105,64,'Pirouette')}
   <path d="M200 128l2 5.6l5.6 2l-5.6 2l-2 5.6l-2 -5.6l-5.6 -2l5.6 -2z" fill="#e0a800">{play&&<animateTransform attributeName="transform" type="rotate" values="0 200 135.6;0 200 135.6;900 200 135.6;900 200 135.6" keyTimes="0;.8;.92;1" dur={T} repeatCount="indefinite"/>}</path></g>
  <g transform={play?undefined:'translate(200 150)'}>{play&&<animateMotion path={acht} dur={T} repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;.8;1"/>}
   <circle r="5" fill="#c23a78" stroke="#fff" strokeWidth="1.6">{play&&<animate attributeName="r" values={groei.map((_,i)=>i>0&&i<groei.length-1&&(i-1)%3===1?'8.5':'5').join(';')} keyTimes={groei.map(tijd).join(';')} dur={T} repeatCount="indefinite"/>}</circle></g>
 </g>
 {!mini&&<g transform="translate(340 266)"><rect x="-32" y="-10" width="64" height="20" rx="6" fill="#1f2b52"/><path d="M-20 -2.5c-2.2 -3 -6.4 -1.2 -4.6 1.8l4.6 4.4l4.6 -4.4c1.8 -3 -2.4 -4.8 -4.6 -1.8z" fill="#c23a78"/><text x="6" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff" fontFamily={F}>Kiss &amp; Cry</text></g>}
</>}

function Langebaan({play}:S){const lap='M125 208.5H275A58.5 58.5 0 0 0 275 91.5L125 78.5A71.5 71.5 0 0 0 125 221.5H275A71.5 71.5 0 0 0 275 78.5L125 91.5A58.5 58.5 0 0 0 125 208.5Z';return <>
 <rect width="400" height="300" fill="#c9d6dd"/>
 <path d={stad(125,275,150,92)} fill="#f3f8fb" stroke="#1d4f86" strokeWidth="3"/>
 <path d={stad(125,275,150,78)} fill="#dcedf6"/><path d={stad(125,275,150,39)} fill="#eef4f6" stroke="#9fb7c4" strokeWidth="1"/>
 <g fill="none" stroke="#2a7fc2" strokeWidth="1.5"><path d={stad(125,275,150,78)}/><path d={stad(125,275,150,52)}/></g>
 <path d="M125 85H275A65 65 0 0 1 275 215H125A65 65 0 0 1 125 85" fill="none" stroke="#2a7fc2" strokeWidth="1.2" strokeDasharray="4 4"/>
 <path d="M125 72.5H275M125 98H275" stroke="#dcedf6" strokeWidth="3"/>
 <path d="M150 202V228" stroke="#e33e3e" strokeWidth="2"/><path d="M250 202V228" stroke="#10314c" strokeWidth="1.4"/>
 <Dot at={[190,208.5]} path={lap} dur={15} play={play}><circle r="5" fill="#e8642c" stroke="#fff" strokeWidth="1.2"/></Dot>
 <Dot at={[190,221.5]} path={lap} dur={15} begin={-7.35} play={play}><circle r="5" fill="#1d4f86" stroke="#fff" strokeWidth="1.2"/></Dot>
</>}

/** Shorttrack: tegen de klok in. Start naast elkaar op de lijn, daarna in één rij achter elkaar. */
function Shorttrack({play}:S){const x1=119.2,x2=280.8,r=44.8,kleur=['#e33e3e','#1c2452','#e0a800','#2b9a5f','#5d54c4'];
 const blok=(cx:number,s:number)=>Array.from({length:7},(_,i)=>{const a=(-90+i*30)*Math.PI/180;return <circle key={cx+'-'+i} cx={cx+s*Math.cos(a)*r} cy={150+Math.sin(a)*r} r="2.3" fill="#16181d"/>});
 // Ideale lijn: ovaal met straal 56 rond de blokjes, onderaan naar rechts (tegen de klok in).
 const R=56,yb=150+R,yt=150-R,ronde=2*(x2-x1)+2*Math.PI*R,D=7.5,start=150,T=1.6,gap=14;
 const rondje=(x:number)=>`M${x} ${yb}H${x2}A${R} ${R} 0 0 0 ${x2} ${yt}H${x1}A${R} ${R} 0 0 0 ${x1} ${yb}H${x}`;
 const baan=[186,196,206,216,226],plek=[1,0,2,4,3];
 return <>
 <rect width="400" height="300" fill="#c9d1dd"/>
 <rect x="26" y="60" width="348" height="180" rx="50" fill="#2b3f93"/><rect x="32" y="66" width="336" height="168" rx="45" fill="#e6eff4"/>
 <path d="M200 66V234" stroke="#e33e3e" strokeWidth="1.2" opacity=".5"/><circle cx="200" cy="150" r="20" fill="none" stroke="#2a7fc2" strokeWidth="1" opacity=".5"/>
 {blok(x2,1)}{blok(x1,-1)}
 <path d={`M${start-6} 181V231`} stroke="#1c2452" strokeWidth="1.6"/>
 {kleur.map((k,i)=>{const y=baan[i],X=start+110-plek[i]*gap,mid=(start+X)/2;
  return <g key={k} transform={play?undefined:`translate(${start} ${y})`}><circle r="4.2" fill={k} stroke="#fff" strokeWidth="1"/>
   {play&&<animateMotion path={`M${start} ${y}C${mid} ${y} ${mid} ${yb} ${X} ${yb}`} dur={T+'s'} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .6 1"/>}
   {play&&<animateMotion path={rondje(X)} dur={D+'s'} begin={T+'s'} repeatCount="indefinite"/>}</g>})}
</>}

const nummers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function Dartbord({play,mini}:S){const cx=200,cy=150;
 const wig=(i:number,r1:number,r2:number)=>{const a0=(-99+i*18)*Math.PI/180,a1=(-81+i*18)*Math.PI/180,P=(r:number,a:number)=>(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1);return `M${P(r1,a0)}L${P(r2,a0)}A${r2} ${r2} 0 0 1 ${P(r2,a1)}L${P(r1,a1)}A${r1} ${r1} 0 0 0 ${P(r1,a0)}Z`};
 // In de kleine tegel staat het bord iets kleiner en hoger, zodat "180" eronder past.
 return <>
 <rect width="400" height="300" fill="#201c1a"/><g transform={mini?`translate(${cx} 128) scale(.86) translate(${-cx} ${-cy})`:undefined}><circle cx={cx} cy={cy} r="133" fill="#131110"/>
 {nummers.map((n,i)=>{const zwart=i%2===0,ring=zwart?'#d8402f':'#2f9a5a',vlak=zwart?'#1a1716':'#eadfc4';return <g key={n}>
  <path d={wig(i,9.4,100)} fill={vlak}/><path d={wig(i,95.3,100)} fill={ring}/><path d={wig(i,58.2,62.9)} fill={ring}/>
  {!mini&&<text x={cx+116*Math.sin(i*18*Math.PI/180)} y={cy-116*Math.cos(i*18*Math.PI/180)+4.6} textAnchor="middle" fontSize="13" fontWeight="700" fill="#eadfc4">{n}</text>}
 </g>})}
 <g fill="none" stroke="#b9b3a6" strokeWidth=".5">{[100,95.3,62.9,58.2,9.4].map(r=><circle key={r} cx={cx} cy={cy} r={r}/>)}</g>
 <circle cx={cx} cy={cy} r="9.4" fill="#2f9a5a"/><circle cx={cx} cy={cy} r="3.7" fill="#d8402f"/>
 <Pijlen cx={cx} cy={cy} k={1} play={play} schaal={mini?1.1:1.5}/></g>
 {mini?<Honderdtachtig x={cx} y={273} grootte={28} play={play}/>:<Honderdtachtig x={367} y={150} grootte={30} play={play}/>}
</>}

function Wielrennen({play}:S){const weg='M-20 232C60 236 82 176 150 170S236 214 292 150S330 74 420 62';
 const renner=(i:number,voor:number,kleur:string,dy:number)=><Dot key={kleur+i} at={[150+voor*16-i*5,170+dy]} path={weg} dur={16} begin={-(voor*.62)+i*.16} play={play}><circle r="3.1" cy={dy} fill={kleur} stroke="#1d2a12" strokeWidth=".7"/></Dot>;
 return <>
 <rect width="400" height="300" fill="#4d6b2c"/>
 <path d="M0 0H170L120 120L0 150Z" fill="#5f7f33"/><path d="M170 0H400V40L250 110L120 120Z" fill="#c7a93a"/><path d="M0 300V250L140 240L210 300Z" fill="#3f5c26"/><path d="M210 300L250 220L400 150V300Z" fill="#6f8f3c"/>
 <path d={weg} fill="none" stroke="#e9e3cf" strokeWidth="27"/><path d={weg} fill="none" stroke="#50545b" strokeWidth="23"/>
 <path d={weg} fill="none" stroke="#f6f8f4" strokeWidth="1.2" strokeDasharray="7 9"/>
 {[0,1,2].map(i=>renner(i,5,i===0?'#ffd23f':'#f6f8f4',i===1?-4:i===2?4:0))}
 {Array.from({length:14},(_,i)=>renner(i,0,['#e33e3e','#2a7fc2','#f6f8f4','#ff8a1f','#2fa862'][i%5],[-6,0,6,-3,3][i%5]))}
</>}

function Startgrid({play,soort,doorzicht}:S&{soort:'f1'|'motogp'|'wec';doorzicht?:boolean}){const asfalt=soort==='wec'?'#3c4057':soort==='motogp'?'#55504a':'#4a5560',gras=soort==='wec'?'#1e2444':soort==='motogp'?'#3b332b':'#26323c';
 const vak:[number,number][]=soort==='motogp'?Array.from({length:12},(_,i)=>[300-Math.floor(i/3)*52-(i%3)*10,124+(i%3)*26]):soort==='wec'?Array.from({length:12},(_,i)=>[296-Math.floor(i/2)*40,134+(i%2)*32]):Array.from({length:12},(_,i)=>[300-i*22,i%2?166:134]);
 return <>
 <rect width="400" height="300" fill={gras} opacity={doorzicht?.25:1}/>
 <rect y="98" width="400" height="104" fill={asfalt} opacity={doorzicht?.65:1}/>
 <path d="M0 98H400M0 202H400" stroke={W} strokeWidth="2"/>
 <path d="M0 93H400" stroke="#e33e3e" strokeWidth="6" strokeDasharray="14 14"/><path d="M14 93H400" stroke={W} strokeWidth="6" strokeDasharray="14 14"/>
 <rect y="214" width="400" height="14" fill="#11161b" opacity=".5"/><path d="M0 214H400" stroke="#e0a800" strokeWidth="1.5"/>
 <g><path d="M330 98V202" stroke={W} strokeWidth="7"/><path d="M328.2 98V202M331.8 101.5V202" stroke="#111" strokeWidth="3.5" strokeDasharray="3.5 3.5"/></g>
 {vak.map(([x,y],i)=><g key={i}>{soort==='wec'?<rect x={x-22} y={y-6} width="20" height="12" rx="3.5" fill={['#e33e3e','#f6f8f4','#2a7fc2','#e0a800'][i%4]} stroke="#11161b" strokeWidth=".8"/>:<path d={`M${x-13} ${y-7}H${x}V${y+7}H${x-13}`} fill="none" stroke={W} strokeWidth="1.6"/>}</g>)}
 {soort==='wec'?<rect width="400" height="300" fill="#0a0d24" opacity={play?0:.25}>{play&&<animate attributeName="opacity" values="0;0;.55;.55;0" keyTimes="0;.3;.5;.8;1" dur="24s" repeatCount="indefinite"/>}</rect>
 :<g transform="translate(330 56)"><rect x="-52" y="-13" width="104" height="26" rx="6" fill="#11161b"/>{[0,1,2,3,4].map(i=><circle key={i} cx={-38+i*19} r="6.4" fill={play?'#3a2326':'#ff3b47'}>{play&&<animate attributeName="fill" values="#3a2326;#ff3b47;#3a2326" keyTimes={`0;${((i+1)/9).toFixed(3)};${(6.2/9).toFixed(3)}`} calcMode="discrete" dur="9s" repeatCount="indefinite"/>}</circle>)}</g>}
</>}

/** Vlag achter de baan: vaag, stil of wapperend (stroken die elk in eigen fase op en neer gaan). */
function Vlag({url,vb,wapper,sterkte=45}:{url:string;vb:number[];wapper:boolean;sterkte?:number}){ const op=sterkte/100;
 const id=useId().replace(/:/g,''),[x,y,w,h]=vb,n=18,sw=w/n,img=<image href={url} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice"/>;
 if(!wapper)return <g opacity={op}>{img}</g>;
 return <g opacity={op}><defs>{Array.from({length:n},(_,i)=><clipPath key={i} id={id+'s'+i}><rect x={x+i*sw-.4} y={y-30} width={sw+.8} height={h+60}/></clipPath>)}</defs>
  {Array.from({length:n},(_,i)=><g key={i} clipPath={`url(#${id}s${i})`}><g className="vlagstrook" style={{'--a':(2+i*.6)+'px',animationDelay:(-i*.16)+'s'} as React.CSSProperties}>{img}<rect x={x+i*sw} y={y-30} width={sw+.8} height={h+60} fill="#000" className="vlagschaduw" style={{animationDelay:(-i*.16)+'s'}}/></g></g>)}</g>;
}
const lucht:Record<Licht,[string,string]>={dag:['#3b4b58','#26323c'],schemer:['#5a3a52','#222a3b'],nacht:['#0b1222','#151e2d']};
/**
 * F1-circuit, eigen KijkSport-ontwerp (Broadcast 02): asfalt met witte rand, lucht naar het licht op het circuit bij de start,
 * en een laag per sessie: maatlat bij training, Q1-Q3 bij kwalificatie, vijf startlampen bij de race.
 * Beweging: een rode stip rijdt rondjes (in een tegel één ronde). Achter de stip verschijnen in de eerste ronde de sectorkleuren; die blijven staan (keuze maker, 28 nov).
 */
function Circuit({c,play,mini,detail,kompas,vlag,vb,reserve,sessie='weekend',licht='dag',laag,doorzicht}:S&{doorzicht?:boolean;c:CircuitInfo;detail?:boolean;kompas:[number,number];vlag?:{url:string;wapper:boolean}|null;vb:number[];reserve?:string;sessie?:Sessie;licht?:Licht;laag?:{y:number;h:number}|null}){
 const id=useId().replace(/:/g,'');
 const pts=c.points.map(([x,y])=>[x-40,y+37]),d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z',t=track(pts),m=c.markers;
 const deel=(a:number,b:number)=>{let s='';for(let f=a;f<b+.002;f+=.004){const p=t.at(Math.min(f,.9999));s+=(s?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)}return s};
 const sf=t.at(m?.startFinish??0),pijl=t.at((m?.startFinish??0)+.035);
 const grens=m?.sectors?[0,...m.sectors,1]:null,sk=['#ff4d5e','#4aa6ff','#ffd23f'];
 const labels=([] as {n:number;at:number}[]).map(k=>{const p=t.at(k.at);return {n:k.n,px:p.x,py:p.y,nx:p.nx,ny:p.ny,r:15}});
 for(let ronde=0;ronde<4;ronde++)labels.forEach((a,i)=>labels.forEach((b,j)=>{if(j<i&&Math.hypot(a.px+a.nx*a.r-b.px-b.nx*b.r,a.py+a.ny*a.r-b.py-b.ny*b.r)<14)a.r+=8}));
 const [x0,y0,w,h]=vb,[boven,onder]=lucht[licht],an=(c:string)=>play?c:undefined,L=9;
 // Sterren bij nacht: vaste plekken, zodat het beeld niet verspringt.
 const sterren=licht==='nacht'?Array.from({length:mini?14:26},(_,i)=>[x0-w*.4+((i*73)%97)/97*w*1.8,y0+((i*41)%59)/59*h*.9,(i%3)*.25+.5]):[];
 return <>
 <defs><linearGradient id={id+'l'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={boven}/><stop offset="1" stopColor={onder}/></linearGradient></defs>
 <rect x={x0-w} y={y0-h*.5} width={w*3} height={h*2} fill={`url(#${id}l)`} opacity={doorzicht?.3:1}/>
 {sterren.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".55"/>)}
 {licht!=='dag'&&<path className={an('f1-halo')} d={d} fill="none" stroke="#ffe2a8" strokeWidth={mini?26:22} strokeLinejoin="round" opacity={licht==='nacht'?.13:.07}/>}
 <path d={d} fill="none" stroke={W} strokeWidth={mini?11:9.5} strokeLinejoin="round"/><path d={d} fill="none" stroke="#2c3238" strokeWidth={mini?7:6.8} strokeLinejoin="round"/>
 {!mini&&grens&&sk.map((k,i)=><path key={k} d={deel(grens[i],grens[i+1])} pathLength={1} fill="none" stroke={k} strokeWidth="2" strokeLinecap="round" strokeDasharray={play?1:undefined} strokeDashoffset={play?1:undefined}>
  {play&&<animate attributeName="stroke-dashoffset" from="1" to="0" begin={(.3+L*grens[i]).toFixed(2)+'s'} dur={(L*(grens[i+1]-grens[i])).toFixed(2)+'s'} fill="freeze"/>}</path>)}
 <path d={`M${sf.x-sf.nx*7} ${sf.y-sf.ny*7}L${sf.x+sf.nx*7} ${sf.y+sf.ny*7}`} stroke="#111" strokeWidth="3.6"/><path d={`M${sf.x-sf.nx*7} ${sf.y-sf.ny*7}L${sf.x+sf.nx*7} ${sf.y+sf.ny*7}`} stroke={W} strokeWidth="3.6" strokeDasharray="2.3 2.3"/>
 {play?<g opacity="0"><set attributeName="opacity" to="1" begin=".3s" fill="freeze"/><circle r={mini?6:7} fill="#ff4d5e" opacity=".3"/><circle r={mini?3.4:4} fill="#ff4d5e" stroke={W} strokeWidth=".9"/><animateMotion path={d} dur={L+'s'} begin=".3s" calcMode="paced" repeatCount={mini?'1':'indefinite'} fill="freeze"/></g>
  :<circle cx={sf.x} cy={sf.y} r={mini?3.4:4} fill="#ff4d5e" stroke={W} strokeWidth=".9"/>}
 {!mini&&<path d="M-5-4L4 0L-5 4Z" fill={W} transform={`translate(${pijl.x+pijl.nx*12} ${pijl.y+pijl.ny*12}) rotate(${Math.atan2(pijl.dy,pijl.dx)*180/Math.PI})`}/>}
 {labels.map(l=><g key={l.n}><path d={`M${l.px+l.nx*5.5} ${l.py+l.ny*5.5}L${l.px+l.nx*(l.r-6.5)} ${l.py+l.ny*(l.r-6.5)}`} stroke={W} strokeWidth=".6" opacity=".7"/><circle cx={l.px+l.nx*l.r} cy={l.py+l.ny*l.r} r="6.6" fill="#18222a" stroke={W} strokeWidth=".8"/><text x={l.px+l.nx*l.r} y={l.py+l.ny*l.r+2.9} textAnchor="middle" fontSize="8.2" fontWeight="700" fill={W}>{l.n}</text></g>)}
 {mini&&sessie!=='weekend'&&<SessieBadge sessie={sessie} x={x0+6} y={y0+h-6}/>}
 {laag&&<SessieLaag sessie={sessie} x={x0} y={laag.y} w={w} h={laag.h} mini={!!mini} play={play} perKm={c.length?t.total/Number(c.length):0}/>}
 {reserve&&<text x={vb[0]+vb[2]/2} y={vb[1]+16} textAnchor="middle" fontSize={mini?12:10} fontWeight="700" fill={W} opacity=".85">{reserve}</text>}
 {!mini&&!detail&&!laag&&<g transform={`translate(${kompas[0]} ${kompas[1]})`}><circle r="13" fill="#18222a" stroke="#56646f" strokeWidth=".8"/><path d="M0-9L3.6 2H-3.6Z" fill="#ff4d5e"/><text y="9.5" textAnchor="middle" fontSize="7" fontWeight="700" fill={W}>N</text></g>}
</>}
/** In een tegel: de sessie als klein teken linksonder, zonder tekst. */
function SessieBadge({sessie,x,y}:{sessie:Sessie;x:number;y:number}){
 if(sessie==='race')return <g transform={`translate(${x} ${y-16})`}><rect width="58" height="16" rx="4" fill="#0d1116"/>{[0,1,2,3,4].map(i=><circle key={i} cx={8+i*10.5} cy="8" r="3.6" fill="#2a1a1e" stroke="#ff3347" strokeWidth="1.2"/>)}</g>;
 if(sessie==='kwa')return <g transform={`translate(${x} ${y-16})`}>{[0,1,2].map(i=><rect key={i} x={i*13} y={10-i*5} width="10" height={6+i*5} rx="1.5" fill={i===2?'#ff4d5e':'#f6f8f4'} opacity={i===2?1:.75}/>)}</g>;
 return <g transform={`translate(${x} ${y-8})`} stroke="#f6f8f4" strokeWidth="1.6" fill="none"><path d="M0 -4V4M0 0H44M44 -4V4"/><path d="M11 -2V2M22 -2V2M33 -2V2" strokeWidth="1"/></g>;
}
/** De laag per sessie, in een eigen strook boven (of in het detail onder) de baan. */
function SessieLaag({sessie,x,y,w,h,mini,play,perKm}:{sessie:Sessie;x:number;y:number;w:number;h:number;mini:boolean;play:boolean;perKm:number}){
 const mid=x+w/2,cy=y+h/2;
 if(sessie==='race'){const r=Math.min(h*.24,w*.045),gap=r*2.9,bx=mid-gap*2;
  return <g><rect x={bx-r*1.9} y={cy-r*1.75} width={gap*4+r*3.8} height={r*3.5} rx={r*.9} fill="#0d1116" stroke="#3a434c" strokeWidth=".8"/>
   {[0,1,2,3,4].map(i=><g key={i}>{play&&<circle className="f1-gloed" cx={bx+i*gap} cy={cy} r={r*1.7} fill="#ff3347" style={{animationDelay:(.6+i*.45)+'s',animationDuration:(3.4-.45*i)+'s'}}/>}
    <circle className={play?'f1-lamp':undefined} cx={bx+i*gap} cy={cy} r={r} fill="#2a1a1e" stroke="#ff3347" strokeWidth={mini?.8:1.1} style={play?{animationDelay:(.6+i*.45)+'s',animationDuration:(3.4-.45*i)+'s'}:undefined}/></g>)}</g>}
 if(sessie==='kwa'){const n=['Q1','Q2','Q3'],bw=Math.min(w*.17,mini?30:44),gap=bw*.18,bx=mid-(bw*3+gap*2)/2,bh=Math.min(h*.62,mini?16:20);
  return <g>{n.map((q,i)=><g key={q} className={play?'f1-q':undefined} style={play?{animationDelay:(1+i*.35)+'s'}:undefined}><rect x={bx+i*(bw+gap)} y={cy-bh/2} width={bw} height={bh} rx="3" fill={i===2?'#ff4d5e':'#0d1116'} stroke={i===2?'#ff4d5e':'#56646f'} strokeWidth=".8"/>
   <text x={bx+i*(bw+gap)+bw/2} y={cy+bh*.27} textAnchor="middle" fontSize={bh*.72} fontWeight="800" fill={W}>{q}</text></g>)}</g>}
 if(sessie==='vt'&&perKm>0){let km=1;while(perKm*km>w*.55&&km>.25)km/=2;const L=perKm*km,lx=mid-L/2;
  return <g className={play?'f1-maat':undefined} style={play?{transformOrigin:`${lx}px ${cy}px`}:undefined}><path d={`M${lx} ${cy-4}V${cy+4}M${lx} ${cy}H${lx+L}M${lx+L} ${cy-4}V${cy+4}`} stroke={W} strokeWidth="1.3" fill="none"/>
   {[.25,.5,.75].map(f=><path key={f} d={`M${lx+L*f} ${cy-2}V${cy+2}`} stroke={W} strokeWidth=".8"/>)}
   {!mini&&<text x={lx+L+6} y={cy+3.4} fontSize="10" fontWeight="700" fill={W}>{km>=1?km+' km':km*1000+' m'}</text>}</g>}
 return null;
}

function Rugby({play}:S){const pas='M262 104L236 128L210 152L184 176L158 200';return <>
 <rect width="400" height="300" fill="#27683a"/>
 {Array.from({length:6},(_,i)=><rect key={i} x="20" y={45+i*35} width="360" height="17.5" fill="#2c7341"/>)}
 <rect x="20" y="45" width="30" height="210" fill="#215a32"/><rect x="350" y="45" width="30" height="210" fill="#215a32"/>
 <g fill="none" stroke={W} strokeWidth="1.7"><rect x="20" y="45" width="360" height="210"/><path d="M50 45V255M350 45V255M200 45V255M116 45V255M284 45V255"/>
  <path d="M170 45V255M230 45V255M50 60H350M50 240H350M50 90H350M50 210H350" strokeWidth="1.1" strokeDasharray="6 9"/></g>
 <g stroke="#f2e9c9" strokeWidth="2.6"><path d="M50 141.6V158.4M350 141.6V158.4"/></g><g fill="#f2e9c9">{[[50,141.6],[50,158.4],[350,141.6],[350,158.4]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="2.6"/>)}</g>
 {[[262,104],[236,128],[210,152],[184,176],[158,200]].map(([x,y])=><circle key={x} cx={x+9} cy={y+2} r="3.6" fill="#f6f8f4" stroke="#163d22" strokeWidth=".8"/>)}
 <Dot at={[236,128]} path={pas+'L262 104'} dur={7} play={play}><ellipse rx="5.2" ry="3.2" transform="rotate(-40)" fill="#b9692c" stroke="#fff" strokeWidth="1"/></Dot>
</>}
// Hockey: nagespeelde strafcorner, ingezoomd op de cirkel (keuze maker 7 dec, variant B). Lus van 7 seconden:
// aangeven vanaf de achterlijn (10 m van de paal), stoppen buiten de cirkel, sleeppush, doelpunt; verdedigers sprinten uit zodra de bal gespeeld is.
const SC=7,sck=(...t:number[])=>t.map(x=>(x/SC).toFixed(4)).join(';');
const scSpelers:[number,number,number,number,number,number,string,string,number][]=[
 [383,201,376,196,.4,.9,'#ff8a1f','#fff',5.4],[311,163,313,161,1.4,1.7,'#ff8a1f','#fff',5.4],[313,141,318,146,2,2.5,'#ff8a1f','#fff',5.4],
 [320,112,330,118,.6,2,'#ff8a1f','#fff',5.4],[322,190,334,182,.6,2,'#ff8a1f','#fff',5.4],
 [385,126,330,148,.6,2.1,'#f6f8f4','#0e2f5c',5.4],[385,135,356,140,.6,2.3,'#f6f8f4','#0e2f5c',5.4],[385,165,354,164,.6,2.3,'#f6f8f4','#0e2f5c',5.4],[385,174,342,176,.6,2.4,'#f6f8f4','#0e2f5c',5.4],
 [375,150,370,148,.6,1.6,'#ffd23f','#0e2f5c',5.9]];
function ScLijn({d,t0,t1,t2,kleur,breed}:{d:string;t0:number;t1:number;t2:number;kleur:string;breed:number}){return <path d={d} fill="none" stroke={kleur} strokeWidth={breed} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100} opacity={0}>
 <animate attributeName="stroke-dashoffset" values="100;100;0;0" keyTimes={sck(0,t0,t1,SC)} dur={SC+'s'} repeatCount="indefinite"/>
 <animate attributeName="opacity" values="0;0;.9;.9;0;0" keyTimes={sck(0,t0-.01,t0,t2,Math.min(t2+.6,SC),SC)} dur={SC+'s'} repeatCount="indefinite"/></path>}
function Hockey({play,detail}:S){const bal=<><circle r="4.6" cx="1.4" cy="2" fill="#0b2a55" opacity=".4"/><circle r="4.3" fill="#fff" stroke="#0b2a55" strokeWidth=".6"/></>;return <>
 <rect width="400" height="300" fill="#143f78"/><rect x="21.75" y="42.75" width="356.5" height="214.5" fill="#1c57a3"/>
 <g fill="none" stroke={W} strokeWidth="1.7"><rect x="21.75" y="42.75" width="356.5" height="214.5"/><path d="M289 42.75V257.25"/>
  <path d="M378.25 85.9A57 57 0 0 0 321.25 142.9V157.1A57 57 0 0 0 378.25 214.1"/>
  <path d="M378.25 66.4A76.5 76.5 0 0 0 301.75 142.9V157.1A76.5 76.5 0 0 0 378.25 233.6" strokeWidth="1" strokeDasharray="3 6"/>
  <path d="M378.25 103.9v-3M378.25 196.1v3" strokeWidth="2.4"/></g>
 <circle cx="353.3" cy="150" r="1.8" fill={W}/>
 <path d="M378.25 142.9H385V157.1H378.25" fill="#0e2f5c" stroke={W} strokeWidth="1.3"/>
 {play&&<><rect x="378.9" y="143.6" width="5.4" height="12.8" fill="#ff8a1f" opacity="0"><animate attributeName="opacity" values="0;0;.95;0;0" keyTimes={sck(0,2.8,2.95,3.9,SC)} dur={SC+'s'} repeatCount="indefinite"/></rect>
  <ScLijn d="M378 198L316 158" t0={.6} t1={1.5} t2={2.4} kleur="#f6f8f4" breed={1.2}/><ScLijn d="M317 152L382 145.5" t0={2.5} t1={2.8} t2={4.6} kleur="#ff8a1f" breed={1.8}/></>}
 <g>{play&&<animate attributeName="opacity" values="1;1;0;0;1" keyTimes={sck(0,5.6,6.2,6.6,SC)} dur={SC+'s'} repeatCount="indefinite"/>}
  {scSpelers.map(([x0,y0,x1,y1,t0,t1,f,st,r],i)=><g key={i} transform={play?undefined:`translate(${x0} ${y0})`}><circle r={r} fill={f} stroke={st} strokeWidth="1"/>
   {play&&<animateMotion path={`M${x0} ${y0}L${x1} ${y1}`} dur={SC+'s'} repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes={sck(0,t0,t1,SC)}/>}</g>)}
  <g transform={play?undefined:'translate(378 198)'}>{bal}{play&&<animateMotion path="M378 198L316 158L317 152L382 145.5" dur={SC+'s'} repeatCount="indefinite" calcMode="linear" keyPoints="0;0;.474;.474;.517;.517;1;1" keyTimes={sck(0,.6,1.5,1.9,2.2,2.5,2.8,SC)}/>}</g></g>
 {play&&detail&&<g opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes={sck(0,.2,5.4,5.9,SC)} dur={SC+'s'} repeatCount="indefinite"/>
  <path d="M220 88h86l-6 15h-86z" fill="#f6f8f4"/><text x="258" y="99.5" textAnchor="middle" fontFamily="system-ui,sans-serif" fontWeight="800" fontStyle="italic" fontSize="9.5" fill="#0e2f5c">STRAFCORNER</text></g>}
</>}
function Piste({play}:S){const spoor='M60 20C150 50 60 92 150 112S250 120 220 168S330 200 300 244S350 280 380 300',poort:[number,number,string][]=[[108,58,'#e33e3e'],[112,100,'#2456b8'],[236,128,'#e33e3e'],[214,176,'#2456b8'],[322,212,'#e33e3e'],[296,252,'#2456b8']];return <>
 <rect width="400" height="300" fill="#e9f1f6"/><path d="M0 0H130C40 120 180 190 60 300H0Z" fill="#dbe7ef"/><path d="M400 0H330C250 90 400 150 330 300H400Z" fill="#dbe7ef"/>
 {[[30,60],[46,150],[20,236],[372,40],[384,130],[366,226]].map(([x,y])=><path key={x} d={`M${x} ${y-14}L${x+10} ${y+8}H${x-10}Z`} fill="#2f6b4d"/>)}
 <path d={spoor} fill="none" stroke="#b9cfdd" strokeWidth="3" strokeLinecap="round"/>
 {poort.map(([x,y,k])=><g key={y} stroke={k} strokeWidth="2.6" strokeLinecap="round"><path d={`M${x-11} ${y-6}V${y+6}M${x+11} ${y-6}V${y+6}`}/></g>)}
 <path d="M330 286H392" stroke="#e33e3e" strokeWidth="3" strokeDasharray="6 4"/>
 <Dot at={[150,112]} path={spoor} dur={9} play={play}><circle r="4.6" fill="#12314d" stroke="#fff" strokeWidth="1.3"/></Dot>
</>}
function Atletiek({play}:S){const baan=(r:number)=>`M125 ${150+r}H275A${r} ${r} 0 0 0 275 ${150-r}H125A${r} ${r} 0 0 0 125 ${150+r}Z`,kleur=['#ffd23f','#f6f8f4','#2456b8','#1d1d1f','#2fa862','#f6f8f4'];return <>
 <rect width="400" height="300" fill="#2b7a55"/><path d={stad(125,275,150,112)} fill="#b3432e"/><path d={stad(125,275,150,56)} fill="#2f8a5e"/>
 <g fill="none" stroke={W} strokeWidth="1">{[56,63,70,77,84,91,98,105,112].map(r=><path key={r} d={stad(125,275,150,r)}/>)}</g>
 <path d="M250 206V262" stroke={W} strokeWidth="2.4"/>
 <rect x="150" y="118" width="62" height="9" fill="#b3432e"/><rect x="212" y="116" width="26" height="13" fill="#e6d3a1"/>
 <path d="M160 190A46 46 0 0 1 240 190" fill="none" stroke={W} strokeWidth="1"/><path d="M200 190L168 150M200 190L232 150" stroke={W} strokeWidth=".8"/><circle cx="200" cy="190" r="3" fill="#b3432e" stroke={W} strokeWidth=".8"/>
 {kleur.map((k,i)=><Dot key={i} at={[150+i*9,150+59.5+i*7]} path={baan(59.5+i*7)} dur={11+i*.55} begin={-i*.9} play={play}><circle r="3.4" fill={k} stroke="#5a1f14" strokeWidth=".8"/></Dot>)}
</>}
function Turnvloer(){return <><rect width="400" height="300" fill="#8f9aa3"/><rect x="85" y="35" width="230" height="230" fill="#3a66ad"/><rect x="100" y="50" width="200" height="200" fill="#d9c8a2" stroke={W} strokeWidth="3"/><path d="M100 50L300 250" stroke="#c5b288" strokeWidth="1.2" strokeDasharray="5 5"/></>}
/** Sporthalvloer: de lijnen van meerdere sporten door elkaar, zoals in elke gymzaal. */
/** Testbeeld voor een dag zonder uitzendingen: kleurbalken met Geen uitzending. */
export function Testbeeld(){const b=['#f4f6f2','#ffd23f','#33d1d1','#33d17a','#d14fd1','#ff4d5e','#2f5bd9'];return <svg className="testbeeld" viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#11161b"/>{b.map((c,i)=><rect key={c} x={i*400/7} y="0" width={400/7+.5} height="150" fill={c}/>)}{['#2f5bd9','#11161b','#d14fd1','#11161b','#33d1d1','#11161b','#f4f6f2'].map((c,i)=><rect key={i} x={i*400/7} y="150" width={400/7+.5} height="22" fill={c}/>)}<rect x="0" y="172" width="400" height="48" fill="#11161b"/><rect x="95" y="58" width="210" height="44" rx="8" fill="#11161b"/><text x="200" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#f4f6f2" style={{fontStretch:'85%'}}>GEEN UITZENDING</text></svg>}
export function Hallijnen(){return <g fill="none" strokeWidth="2"><rect x="20" y="24" width="360" height="252" stroke="#f6f8f4"/><path d="M200 24V276" stroke="#f6f8f4"/><circle cx="200" cy="150" r="34" stroke="#f6f8f4"/><rect x="62" y="60" width="276" height="180" stroke="#e0a800"/><path d="M62 150H338M154 60V240M246 60V240" stroke="#e0a800"/><path d="M20 80A72 72 0 0 1 20 220M380 80A72 72 0 0 0 380 220" stroke="#e33e3e"/><rect x="20" y="108" width="62" height="84" stroke="#e33e3e"/><rect x="318" y="108" width="62" height="84" stroke="#e33e3e"/><rect x="104" y="42" width="192" height="216" stroke="#2456b8"/><path d="M104 114H296M104 186H296" stroke="#2456b8"/></g>}
/** Kickboksring van bovenaf: canvas, vier touwen, hoekkussens rood, blauw en twee neutrale hoeken. Stilstaand, net als de kooi. */
/** Vechtsporten (Glory en MMA): zelfde lichte stijl als zwemmen en kunstschaatsen, met één gedeelde achtergrondtint.
 * Twee vechters van bovenaf (rood en blauw) draaien om elkaar heen; bij een actie verschijnt het label, zoals een tv-bijschrift. */
const VT='#e3dacd',VI='#2a2331',VF='Bricolage Grotesque Variable, sans-serif';
function Vechter({kleur,spiegel}:{kleur:string;spiegel?:boolean}){return <g transform={spiegel?'scale(-1.4 1.4)':'scale(1.4)'}>
 <ellipse rx="7.5" ry="12.5" fill="#e9c4a2" stroke="#8a5d40" strokeWidth=".6"/>
 <rect x="-6.5" y="-9" width="9" height="18" rx="4" fill={kleur} opacity=".9"/>
 <circle cx="3" r="5.6" fill="#7a4a2c" stroke="#3b2414" strokeWidth=".5"/>
 <circle cx="10.5" cy="-7" r="4.3" fill={kleur} stroke="#1b1620" strokeWidth=".7"/><circle cx="9.5" cy="7.5" r="4.3" fill={kleur} stroke="#1b1620" strokeWidth=".7"/></g>}
/** Tijdvenster [van,tot] als opacity-animatie; stil beeld: zichtbaar als `stil`. */
function Venster({van,tot,T,play,stil,children}:{van:number;tot:number;T:number;play:boolean;stil:boolean;children:ReactNode}){const f=(a:number)=>Math.max(0,Math.min(1,a)).toFixed(3);
 return <g opacity={play?0:stil?1:0}>{play&&<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(van)};${f(van+.015)};${f(tot-.015)};${f(tot)};1`} dur={T+'s'} repeatCount="indefinite"/>}{children}</g>}
function Bijschrift({x,y,t,kleur}:{x:number;y:number;t:string;kleur:string}){const b=t.length*6.6+22;return <g><rect x={x-b/2} y={y-10} width={b} height="20" rx="10" fill={VI}/><circle cx={x-b/2+10} cy={y} r="3.6" fill={kleur}/><text x={x+5} y={y+4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily={VF}>{t}</text></g>}
function Treffer({x,y}:{x:number;y:number}){return <path transform={`translate(${x} ${y})`} d="M0 -8L2.2 -2.6L8 -3L3.4 .8L6 6.4L0 3L-6 6.4L-3.4 .8L-8 -3L-2.2 -2.6Z" fill="#e0a800" stroke="#fff" strokeWidth=".8"/>}

/** Glory: ring van bovenaf met vier touwen en een rode en blauwe hoek. Rood geeft een lowkick, blauw antwoordt met een knie. */
function Ring({play,mini}:S){const T=10,a=112,b=288,t=66,o=242,cx=200,cy=154,R='#d8343c',B='#2b6fc0';
 const hoek=[[a,t,R],[b,o,B],[b,t,W],[a,o,W]] as const;
 // Draaien om elkaar heen: de hele paar-groep draait om het midden; de vechters kijken elkaar altijd aan.
 const draai='0;35;35;-20;-20;0';const kt='0;.28;.44;.58;.74;1';
 const afstand=(teken:number)=>`${teken*48} 0;${teken*48} 0;${teken*35} 0;${teken*48} 0;${teken*35} 0;${teken*48} 0;${teken*48} 0`,akt='0;.26;.3;.42;.62;.72;1';
 return <>
 <rect width="400" height="300" fill={VT}/>
 <rect x={a-20} y={t-20} width={b-a+40} height={o-t+40} rx="6" fill={VI}/>
 <rect x={a} y={t} width={b-a} height={o-t} fill="#f4efe6"/>
 <rect x={a+18} y={t+18} width={b-a-36} height={o-t-36} fill="none" stroke="#e2d8c8" strokeWidth="1.2"/>
 <circle cx={cx} cy={cy} r="24" fill="none" stroke="#d8a03a" strokeWidth="1.4" opacity=".55"/>
 {[0,1,2,3].map(i=>{const d=-10+i*3.4;return <rect key={i} x={a+d} y={t+d} width={b-a-2*d} height={o-t-2*d} fill="none" stroke={i===0?'#d8a03a':'#fbf8f2'} strokeWidth="2.2"/>})}
 {hoek.map(([x,y,k],i)=><rect key={i} x={x-12} y={y-12} width="16" height="16" rx="3" transform={`translate(${x<cx?-2:6} ${y<cy?-2:6})`} fill={k} stroke={VI} strokeWidth="1.5"/>)}
 <g transform={`translate(${cx} ${cy}) rotate(${play?0:28})`}>{play&&<animateTransform attributeName="transform" type="rotate" values={draai} keyTimes={kt} dur={T+'s'} repeatCount="indefinite" additive="sum"/>}
  <g transform={play?undefined:'translate(-35 0)'}>{play&&<animateTransform attributeName="transform" type="translate" values={afstand(-1)} keyTimes={akt} dur={T+'s'} repeatCount="indefinite"/>}<Vechter kleur={R}/></g>
  <g transform={play?undefined:'translate(35 0)'}>{play&&<animateTransform attributeName="transform" type="translate" values={afstand(1)} keyTimes={akt} dur={T+'s'} repeatCount="indefinite"/>}<Vechter kleur={B} spiegel/></g>
  <Venster van={.27} tot={.43} T={T} play={play} stil><path d="M-28 13Q-2 36 24 14" fill="none" stroke={R} strokeWidth="2.4" strokeDasharray="4 3" strokeLinecap="round"/><Treffer x={27} y={15}/></Venster>
  <Venster van={.61} tot={.73} T={T} play={play} stil={false}><path d="M26 5L-17 3" fill="none" stroke={B} strokeWidth="2.4" strokeDasharray="4 3" strokeLinecap="round"/><Treffer x={-20} y={3}/></Venster>
 </g>
 {!mini&&<><Venster van={.27} tot={.43} T={T} play={play} stil><Bijschrift x={cx} y={34} t="Lowkick" kleur={R}/></Venster>
  <Venster van={.61} tot={.73} T={T} play={play} stil={false}><Bijschrift x={cx} y={34} t="Knie" kleur={B}/></Venster>
  <g transform="translate(200 280)"><rect x="-34" y="-9" width="68" height="18" rx="5" fill={VI}/><text y="3.8" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily={VF}>RONDE 1 · 3:00</text></g></>}
</>}

/** MMA: achthoekige kooi van bovenaf. Blauw duikt in voor een takedown en drukt rood tegen de kooi; daarna een submissie. */
function Kooi({play,mini}:S){const T=11,cx=200,cy=152,r=118,R='#d8343c',B='#2b6fc0';
 const hoek=(i:number,rr:number)=>{const g=(22.5+i*45)*Math.PI/180;return [cx+rr*Math.cos(g),cy+rr*Math.sin(g)] as const};
 const acht=(rr:number)=>'M'+Array.from({length:8},(_,i)=>hoek(i,rr).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';
 // Fase 1 draaien, fase 2 takedown (blauw naar rood, samen naar de kooi), fase 3 submissie tegen de kooi, dan terug.
 const kt='0;.25;.34;.44;.78;.88;1';
 const rood=`-46 0;-46 0;-46 0;-86 0;-86 0;-46 0;-46 0`,blauw=`46 0;46 0;-8 0;-58 0;-62 0;46 0;46 0`;
 return <>
 <rect width="400" height="300" fill={VT}/>
 <path d={acht(r+12)} fill={VI}/>
 <path d={acht(r)} fill="#eef0f1" stroke="#fbfbfa" strokeWidth="2"/>
 <path d={acht(r-3)} fill="none" stroke="#9aa3ab" strokeWidth="1" strokeDasharray="2 3"/>
 <circle cx={cx} cy={cy} r="30" fill="none" stroke="#b06fc4" strokeWidth="1.4" opacity=".55"/>
 {Array.from({length:8},(_,i)=>{const [x,y]=hoek(i,r+6);return <circle key={i} cx={x} cy={y} r="4.8" fill={i===0?B:i===4?R:'#4a4352'} stroke="#fbfbfa" strokeWidth="1"/>})}
 <g transform={`translate(${cx} ${cy}) rotate(${play?0:-8})`}>{play&&<animateTransform attributeName="transform" type="rotate" values="0;40;0;-8;-8;0;0" keyTimes={kt} dur={T+'s'} repeatCount="indefinite" additive="sum"/>}
  <g transform={play?undefined:'translate(-86 0)'}>{play&&<animateTransform attributeName="transform" type="translate" values={rood} keyTimes={kt} dur={T+'s'} repeatCount="indefinite"/>}<Vechter kleur={R}/></g>
  <Venster van={.25} tot={.44} T={T} play={play} stil={false}><path d="M28 0L-26 0" fill="none" stroke={B} strokeWidth="2.4" strokeDasharray="4 3" strokeLinecap="round"/><path d="M-26 0l7 -4.5v9z" fill={B}/></Venster>
  <g transform={play?undefined:'translate(-62 0)'}>{play&&<animateTransform attributeName="transform" type="translate" values={blauw} keyTimes={kt} dur={T+'s'} repeatCount="indefinite"/>}<Vechter kleur={B} spiegel/></g>
  <Venster van={.46} tot={.78} T={T} play={play} stil><circle cx="-74" cy="0" r="30" fill="none" stroke="#b06fc4" strokeWidth="2">{play&&<animate attributeName="r" values="24;34;24" dur="1.2s" repeatCount="indefinite"/>}</circle></Venster>
 </g>
 {!mini&&<><Venster van={.25} tot={.45} T={T} play={play} stil={false}><Bijschrift x={cx} y={20} t="Takedown" kleur={B}/></Venster>
  <Venster van={.46} tot={.78} T={T} play={play} stil><Bijschrift x={cx} y={20} t="Submissie" kleur={B}/></Venster>
  <g transform="translate(200 286)"><rect x="-34" y="-9" width="68" height="18" rx="5" fill={VI}/><text y="3.8" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily={VF}>RONDE 1 · 5:00</text></g></>}
</>}
function Sporthal(){return <><rect width="400" height="300" fill="#c69a5a"/>{Array.from({length:10},(_,i)=><path key={i} d={`M0 ${15+i*30}H400`} stroke="#b88a4a" strokeWidth="1"/>)}<Hallijnen/></>}

/** Het veld van een sport. `detail` toont extra aanduidingen (sectoren, kompas); `mini` laat fijne details weg. */
export function Veld({sport,event,play=false,mini,detail,className,vlag='uit',vlagSterkte=45}:{sport:string;event?:Event|null;play?:boolean;mini?:boolean;detail?:boolean;className?:string;vlag?:'uit'|'stil'|'wapperend';vlagSterkte?:number}){
 const ref=useRef<SVGSVGElement>(null),[ronde,setRonde]=useState(0);
 // F1: de eenmalige beweging begint opnieuw zodra de tekening weer in beeld komt.
 useEffect(()=>{const el=ref.current;if(!el||!play||sport!=='f1'||!('IntersectionObserver'in window))return;let uit=false;const io=new IntersectionObserver(([x])=>{if(x.isIntersecting&&uit)setRonde(n=>n+1);uit=!x.isIntersecting});io.observe(el);return()=>io.disconnect()},[play,sport]);
 // Buiten beeld staat de animatie stil.
 useEffect(()=>{const el=ref.current;if(!el||!play||!('IntersectionObserver'in window))return;const io=new IntersectionObserver(([x])=>{try{x.isIntersecting?el.unpauseAnimations():el.pauseAnimations()}catch{/* geen SMIL */}});io.observe(el);return()=>io.disconnect()},[play]);
 // F1 zonder eigen evenement (zoals de Sporten-tab): de baan van de eerstvolgende race, in het klein.
 const res=!event&&sport==='f1'?volgendeF1():null;
 const key=event?circuitKey(event):res?.key??null,c=key?((detail&&gedraaid(key))||(mini&&gedraaid(key,1.05))?draai(circuits[key]):circuits[key]):null,p={play,mini};
 const reserve=res&&c?'Volgende race: '+c.location:undefined;
 const ses=c&&event?sessieVan(event):'weekend',lt=c?lichtVan(event,circuits[key!]):'dag';let laag:{y:number;h:number}|null=null;
 // Circuits krijgen een eigen uitsnede rond de baan, zodat ook een smalle baan het beeld vult.
 let vb='0 0 400 300',kompas:[number,number]=[372,30],vbn=[0,0,400,300];
 if(sport==='hockey'){vb='212 82 180 135';vbn=[212,82,180,135]}
 if(c){const xs=c.points.map(q=>q[0]-40),ys=c.points.map(q=>q[1]+37),m=mini?16:detail?12:26;
  // In het detailscherm staat de baaninfo in beeld: ruimte vrijhouden boven (circuitnaam) en onder (sectoren en baangegevens).
  const boven=detail?40:reserve?22:0,onder=0;
  // Ruimte voor de sessielaag: boven de baan, in het detail onder de baan (boven staat daar de circuitnaam).
  const lh=ses!=='weekend'&&!mini?(detail?30:34):0;
  const x=Math.min(...xs)-m,y=Math.min(...ys)-m-boven-(detail?0:lh),w=Math.max(...xs)+m-x,h=Math.max(...ys)+m+onder+(detail?lh:0)-y;vb=`${x} ${y} ${w} ${h}`;vbn=[x,y,w,h];
  if(lh)laag=detail?{y:y+h-lh-6,h:lh}:{y:y+(reserve?22:0)+4,h:lh};
  const yb=y+boven,yo=y+h-onder;
  // Kompas in de hoek die het verst van de baan ligt; rechtsboven alleen als het niet anders kan (daar staat in het detailscherm de sluitknop).
  const hoeken:[number,number][]=[[x+16,yo-16],[x+w-16,yo-16],[x+16,yb+16],[x+w-16,yb+16]],vrij=(q:[number,number])=>Math.min(...xs.map((v,i)=>Math.hypot(v-q[0],ys[i]-q[1])));
  kompas=detail?hoeken.reduce((a,b)=>vrij(b)>vrij(a)+4?b:a):[x+w-16,y+16]}
 const mland=!c&&event?motorLand(event):null;
 const vurl=detail&&vlag!=='uit'?(c?vlagUrl(landVan[key!]):mland?vlagUrl(mland):null):null;
 const body=c?<Circuit key={ronde} c={c} detail={detail} kompas={kompas} vb={vbn} reserve={reserve} vlag={null} doorzicht={!!vurl} sessie={ses} licht={lt} laag={laag} {...p}/>:sport==='f1'||sport==='motogp'||sport==='wec'?<Startgrid soort={sport} doorzicht={!!vurl} {...p}/>:sport==='football'?<Voetbal {...p}/>:sport==='tennis'?<Tennis {...p}/>:sport==='swimming'?<Zwembad pool={event?.pool} {...p}/>:sport==='speed'?<Langebaan {...p}/>:sport==='short'?<Shorttrack {...p}/>:sport==='figure'?<Kunstschaatsen {...p}/>:sport==='darts'?<Dartbord {...p}/>:sport==='cycling'?<Wielrennen {...p}/>:sport==='athletics'||sport==='olympics'?<Atletiek {...p}/>:sport==='rugby'?<Rugby {...p}/>:sport==='hockey'?<Hockey {...p} detail={detail}/>:sport==='winter'?<Piste {...p}/>:sport==='gym'?<Turnvloer/>:sport==='mma'?<Kooi {...p}/>:sport==='kickboxing'?<Ring {...p}/>:<Sporthal/>;
 const svg=<svg ref={ref} className={'veld '+(className||'')} viewBox={vb} preserveAspectRatio={c||sport==='darts'?'xMidYMid meet':'xMidYMid slice'} style={{background:vurl?'transparent':c?'#26323c':vloer(sport).vloer}} aria-hidden="true" focusable="false">{body}</svg>;
 // Vlag als eigen laag over het hele vlak, de baan erboven.
 if(vurl)return <div className="veld-stapel" style={c?undefined:{background:vloer(sport).vloer}}><svg className="vlag-laag" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Vlag url={vurl} vb={[0,0,400,300]} wapper={vlag==='wapperend'} sterkte={vlagSterkte}/></svg>{svg}</div>;
 return svg;
}
/** Wat de tekening laat zien, in woorden. */
export function plaat(sport:string,event?:Event|null){const key=event?circuitKey(event):null;if(key)return circuits[key].name+', noorden boven'+(circuits[key].markers?.sectors?'. De drie kleuren zijn de tijdsectoren van een ronde, zoals in de tv-beelden: rood sector 1, blauw sector 2, geel sector 3':'');if(sport==='swimming'&&event?.pool===25)return'Kortebaanbad van 25 meter';if(sport==='swimming')return'Wedstrijdbad van 50 meter met acht banen';return vloer(sport).plaat}

/** KijkSport-logo voor op een flight: rode stopwatchring met witte afspeelknop. */
function LogoKlein({r=7}:{r?:number}){return <g><circle r={r} fill="#15161a" stroke="#ff3d4f" strokeWidth={r*.28}/><rect x={-r*.22} y={-r*1.55} width={r*.44} height={r*.42} rx={r*.1} fill="#ff3d4f"/><path d={`M${-r*.32} ${-r*.46}L${r*.5} 0L${-r*.32} ${r*.46}Z`} fill="#f3f2ec"/></g>}
/** Een pijl met de punt op (0,0), langs +x naar achteren: punt, barrel, shaft en een flight met het logo. */
function Pijl({hoek}:{hoek:number}){return <g>
 <path d="M0 0L10 0" stroke="#d9dedb" strokeWidth="1.6" strokeLinecap="round"/>
 <rect x="9" y="-3.6" width="28" height="7.2" rx="3" fill="#8f9a96"/>{[13,17,21,25,29,33].map(x=><path key={x} d={`M${x} -3.4V3.4`} stroke="#5f6966" strokeWidth="1"/>)}
 <path d="M37 0H56" stroke="#eef3ef" strokeWidth="2.4"/>
 <path d="M50 0L62 -15H88L79 0L88 15H62Z" fill="#15161a" stroke="#ff3d4f" strokeWidth="1.2" strokeLinejoin="round"/>
 <g transform={`translate(70 0) rotate(${-hoek})`}><LogoKlein r={7.5}/></g>
</g>}
/**
 * "180" zoals op tv, zodra de derde pijl in het bord zit (zelfde ritme van 8 s als Pijlen: derde pijl op 3,0 s,
 * de eerste verdwijnt vanaf 6,72 s). Zonder beweging staat de tekst er gewoon.
 */
function Honderdtachtig({x,y,grootte,play}:{x:number;y:number;grootte:number;play:boolean}){
 const t=<text textAnchor="middle" fontSize={grootte} fontWeight="800" fill="#ff3d4f" fontFamily="Bricolage Grotesque Variable, sans-serif" letterSpacing="1" dy={grootte*.35}>180</text>;
 return <g transform={`translate(${x} ${y})`}>{play?<g opacity="0">
  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.374;.39;.82;.85;1" dur="8s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="scale" values="1.25;1.25;1;1" keyTimes="0;.374;.41;1" dur="8s" repeatCount="indefinite"/>{t}</g>:t}</g>;
}
/** Drie pijlen met het logo op de flights. Ze vliegen een voor een in de triple 20 van een bord met middelpunt cx,cy en schaal k. */
function Pijlen({cx,cy,k,play,schaal=1.28}:{cx:number;cy:number;k:number;play:boolean;schaal?:number}){
 const pijlen:[number,number,number][]=[[cx-6*k,cy-59*k,112],[cx+6*k,cy-61*k,96],[cx,cy-56*k,134]],dur=8;
 return <>
  {pijlen.map(([x,y,h],i)=>{const b=(i*1.1).toFixed(2)+'s';return <g key={i} transform={`translate(${x} ${y}) rotate(${h})`}>
   <g opacity={play?0:1}>
    {play&&<><animateTransform attributeName="transform" type="translate" values="150 0;0 0;0 0" keyTimes="0;.1;1" calcMode="spline" keySplines=".5 0 1 1;0 0 1 1" dur={dur+'s'} begin={b} repeatCount="indefinite" additive="sum"/>
     <animateTransform attributeName="transform" type="scale" values="1.5;1;1" keyTimes="0;.1;1" dur={dur+'s'} begin={b} repeatCount="indefinite" additive="sum"/>
     <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.04;.84;.92;1" dur={dur+'s'} begin={b} repeatCount="indefinite"/></>}
    <g transform={`scale(${schaal})`}><Pijl hoek={h}/></g></g></g>})}

 </>;
}
/**
 * Dartbord in de hoek van een kaart. De pijlen vliegen een voor een in de triple 20, steken stil
 * en verdwijnen weer. Met drie pijlen in het bord verschijnt "180" onder het bord (rechts is de kaart te smal).
 * Zonder beweging steken ze stil in het bord.
 */
export function DartsHoek({play}:{play:boolean}){
 const ref=useRef<SVGSVGElement>(null),cx=130,cy=112,k=.8;
 useEffect(()=>{const el=ref.current;if(!el||!play||!('IntersectionObserver'in window))return;const io=new IntersectionObserver(([x])=>{try{x.isIntersecting?el.unpauseAnimations():el.pauseAnimations()}catch{/* geen SMIL */}});io.observe(el);return()=>io.disconnect()},[play]);
 const wig=(i:number,r1:number,r2:number)=>{const a0=(-99+i*18)*Math.PI/180,a1=(-81+i*18)*Math.PI/180,P=(r:number,a:number)=>(cx+r*k*Math.cos(a)).toFixed(1)+' '+(cy+r*k*Math.sin(a)).toFixed(1);return `M${P(r1,a0)}L${P(r2,a0)}A${r2*k} ${r2*k} 0 0 1 ${P(r2,a1)}L${P(r1,a1)}A${r1*k} ${r1*k} 0 0 0 ${P(r1,a0)}Z`};
  return <svg ref={ref} className="darts-hoek" viewBox="0 0 230 264" aria-hidden="true" focusable="false">
  <circle cx={cx} cy={cy+3} r={134*k} fill="#000" opacity=".25"/><circle cx={cx} cy={cy} r={133*k} fill="#131110"/>
  {nummers.map((n,i)=>{const zwart=i%2===0,ring=zwart?'#d8402f':'#2f9a5a',vlak=zwart?'#1a1716':'#eadfc4';return <g key={n}><path d={wig(i,9.4,100)} fill={vlak}/><path d={wig(i,95.3,100)} fill={ring}/><path d={wig(i,58.2,62.9)} fill={ring}/>
   <text x={cx+116*k*Math.sin(i*18*Math.PI/180)} y={cy-116*k*Math.cos(i*18*Math.PI/180)+4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#eadfc4">{n}</text></g>})}
  <g fill="none" stroke="#b9b3a6" strokeWidth=".5">{[100,95.3,62.9,58.2,9.4].map(r=><circle key={r} cx={cx} cy={cy} r={r*k}/>)}</g>
  <circle cx={cx} cy={cy} r={9.4*k} fill="#2f9a5a"/><circle cx={cx} cy={cy} r={3.7*k} fill="#d8402f"/>
  <Pijlen cx={cx} cy={cy} k={k} play={play}/>
  <Honderdtachtig x={118} y={244} grootte={26} play={play}/>
 </svg>;
}
