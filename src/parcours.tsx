// KijkSport 1.10 (test): Formule 1 in de stijl van Parcours (0.12.2), binnen Speelveld.
// Alleen F1 gebruikt deze onderdelen; de andere sporten houden de Speelveld-tekeningen.
// Baangegevens, sectoren en start/finish komen uit circuits.json van Speelveld (dezelfde banen als 1.9.3).
// Bochtnummers staan er bewust niet in: de maker koos op 28 nov voor sectoren in plaats van bochtnummers.
import React,{useEffect,useId,useRef,useState} from 'react';
import {Pause,Play,Maximize2} from 'lucide-react';
import {type Event,time,label} from './core';
import {track,km} from './circuit';
import {circuits,circuitKey} from './velden';
import './parcours.css';

type Style=React.CSSProperties&Record<`--${string}`,string|number>;
const ROOD='#ff3d4f';

function useNu(ms:number){const[n,setN]=useState(Date.now);useEffect(()=>{const t=window.setInterval(()=>setN(Date.now()),ms);return()=>clearInterval(t)},[ms]);return n}

/** Beweging loopt alleen als het beeld zichtbaar is, beweging aan staat en er niet op pauze is gedrukt. */
function useLoopt<T extends HTMLElement>(play:boolean){
 const ref=useRef<T>(null);const[zicht,setZicht]=useState(true),[pauze,setPauze]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el||typeof IntersectionObserver==='undefined')return;const io=new IntersectionObserver(([e])=>setZicht(e.isIntersecting),{threshold:.05});io.observe(el);return()=>io.disconnect()},[]);
 return {ref,loopt:zicht&&play&&!pauze,pauze,setPauze};
}

const pad=(pts:number[][])=>pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ')+' Z';

/** Komeet: kop met drie vervagende staarten over hetzelfde pad (pathLength 1). */
function Komeet({d}:{d:string}){
 return <g className="pc-komeet">
  <path d={d} pathLength="1" className="t3" strokeDasharray="0.18 0.82"/>
  <path d={d} pathLength="1" className="t2" strokeDasharray="0.09 0.91"/>
  <path d={d} pathLength="1" className="t1" strokeDasharray="0.04 0.96"/>
  <path d={d} pathLength="1" className="kop" strokeDasharray="0.008 0.992"/>
 </g>;
}

/** De baan, noorden boven. Met sectoren, start/finish en (groot) de rijrichting, zoals in Parcours. */
export function PcBaan({id,groot=false}:{id:string;groot?:boolean}){
 const uid=useId().replace(/:/g,'');
 const c=circuits[id],pts=c.points,d=pad(pts),t=track(pts),m=c.markers;
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),r=groot?26:16;
 const box=[Math.min(...xs)-r,Math.min(...ys)-r,Math.max(...xs)-Math.min(...xs)+r*2,Math.max(...ys)-Math.min(...ys)+r*2].map(v=>Math.round(v)).join(' ');
 const sf=m?.startFinish!==undefined?t.at(m.startFinish):null;
 const grens=m?.sectors?.length?[0,...m.sectors,1]:null;
 const hoek=(p:{dx:number;dy:number})=>Math.atan2(p.dy,p.dx)*180/Math.PI;
 const pijl=sf&&groot?t.at((m!.startFinish||0)+0.025):null;
 return <svg viewBox={box} className="pc-svg" aria-hidden="true">
  <defs><pattern id={'pc-ruit-'+uid} width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#f3f2ec"/><rect width="1.5" height="1.5" fill="#0e0f12"/><rect x="1.5" y="1.5" width="1.5" height="1.5" fill="#0e0f12"/></pattern></defs>
  <path d={d} className="pc-rand"/>
  <path d={d} className="pc-weg"/>
  {grens?grens.slice(0,-1).map((a,i)=>{const b=grens[i+1];return <path key={i} d={d} pathLength="1" className={'pc-sector s'+(i+1)} strokeDasharray={`${b-a} ${1-(b-a)}`} strokeDashoffset={-a}/>}):<path d={d} pathLength="1" className="pc-lijn"/>}
  <Komeet d={d}/>
  {sf&&<g transform={`translate(${sf.x} ${sf.y}) rotate(${hoek(sf)})`}><rect className="pc-sf" x="-2.25" y="-8" width="4.5" height="16" fill={`url(#pc-ruit-${uid})`}/></g>}
  {pijl&&<path className="pc-pijl" d="M-4 -4 L3 0 L-4 4" transform={`translate(${pijl.x+pijl.nx*13} ${pijl.y+pijl.ny*13}) rotate(${hoek(pijl)})`}/>}
 </svg>;
}

const Kompas=()=><span className="pc-kompas" title="Noorden boven"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 L13.5 11 L10 9.4 L6.5 11 Z" className="naald"/><path d="M10 18 L13.5 11 L10 12.6 L6.5 11 Z" className="staart"/></svg><b>N</b></span>;

/** Tekening naast de starttijd in Uitgelicht. Tikken opent de details. Zonder baankaart: de Speelveld-tekening als terugval. */
export function PcMini({event,play,onOpen,terugval}:{event:Event;play:boolean;onOpen:()=>void;terugval?:React.ReactNode}){
 const {ref,loopt,pauze,setPauze}=useLoopt<HTMLDivElement>(play);const key=circuitKey(event);
 return <div ref={ref} className="pc-mini" data-loopt={loopt}>
  <button className="pc-mini-open" onClick={onOpen} aria-label={(key?'Bekijk het circuit van ':'Bekijk details van ')+event.title}>
   <span className="pc-scene" aria-hidden="true">{key?<><PcBaan id={key}/><Kompas/></>:<span className="pc-terugval">{terugval}</span>}</span>
   <span className="pc-hint" aria-hidden="true"><Maximize2 size={12}/>{key?'Baan':'Groter'}</span>
  </button>
  {play&&<button className="pc-mini-pauze" aria-label={pauze?'Laat bewegen':'Zet beweging stil'} onClick={()=>setPauze(p=>!p)}>{pauze?<Play size={12}/>:<Pause size={12}/>}</button>}
 </div>;
}

/** Kleine baankaart voor een lijstkaart of tegel: één ronde, daarna stil. */
export function PcTegel({event,id,play=false}:{event?:Event|null;id?:string|null;play?:boolean}){
 const {ref,loopt}=useLoopt<HTMLSpanElement>(play);const key=id??(event?circuitKey(event):null);if(!key)return null;
 return <span ref={ref} className={"pc-tegel"+(play?"":" stil")} data-loopt={loopt}><span className="pc-scene"><PcBaan id={key}/></span></span>;
}

/** Tegels met baanlengte, ronden en ronderecord (wat bekend is). */
export function PcFeiten({event}:{event:Event}){
 const k=circuitKey(event),c=k?circuits[k]:null;if(!c?.length)return null;
 return <dl className="pc-feiten">
  <div><dt>Baan</dt><dd>{km(c.length)}</dd></div>
  {c.laps?<div><dt>Ronden</dt><dd>{c.laps}</dd></div>:c.firstGp?<div><dt>Eerste GP</dt><dd>{c.firstGp}</dd></div>:null}
  {c.record&&<div><dt>Ronderecord</dt><dd>{c.record.time}</dd></div>}
 </dl>;
}

function Cijfers({v}:{v:string}){
 return <span className="pc-cijfers">{[...v].map((ch,i)=><span className="pc-cijfer" key={i}><span className="strook" style={{'--n':ch} as Style}>{'0123456789'.split('').map(n=><span key={n}>{n}</span>)}</span></span>)}</span>;
}

/** Aftelling als kilometerteller tot de geplande start. Zegt niets over de werkelijke stand. */
export function PcAftellen({iso,eind}:{iso:string;eind?:number}){
 const nu=useNu(1000),over=Math.floor((Date.parse(iso)-nu)/1000);
 if(over<=0&&eind&&nu<eind)return <p className="pc-tel bezig"><i/>Nu bezig</p>;
 if(over<=0)return <p className="pc-tel voorbij">Geplande starttijd is voorbij</p>;
 const d=Math.floor(over/86400),h=Math.floor(over%86400/3600),m=Math.floor(over%3600/60),s=over%60;
 const delen:[number,string][]=[...(d?[[d,'d']] as [number,string][]:[]),[h,'u'],[m,'min'],[s,'s']];
 const gesproken=(d?d+(d===1?' dag, ':' dagen, '):'')+h+' uur en '+m+' minuten tot de geplande start';
 return <div className={'pc-tel'+(over<3600?' laatste':'')} role="timer" aria-label={gesproken}>
  <span className="pc-tel-nog" aria-hidden="true">nog</span>
  {delen.map(([v,u])=><span className="pc-eenheid" key={u} aria-hidden="true"><Cijfers v={String(v).padStart(u==='d'?1:2,'0')}/><small>{u}</small></span>)}
  {over<3600&&<span className="pc-vlagje" aria-hidden="true"><i/>laatste uur</span>}
 </div>;
}

const kortSessie=(t:string)=>{const m=t.match(/vrije training\s*(\d)/i);return m?'VT'+m[1]:/sprintkwalificatie|sprint shootout/i.test(t)?'SQ':/sprint/i.test(t)?'Sprint':/kwalificatie/i.test(t)?'Kwal.':/test/i.test(t)?'Test':'Race'};

/** Het raceweekend uit de kalender als route met haltes. 'Geweest' betekent: geplande start voorbij. */
export function PcWeekend({event,sessies,now,onSelect}:{event:Event;sessies:Event[];now:number;onSelect:(e:Event)=>void}){
 if(sessies.length<2)return null;
 return <div className="pc-weekend"><h3>Raceweekend volgens de kalender</h3><ol>{sessies.map(s=>{const was=!!s.iso&&Date.parse(s.iso)<now;return <li key={s.id} className={(was?'was':'')+(s.id===event.id?' deze':'')}><button onClick={()=>onSelect(s)} aria-label={s.title+', '+label(s.start,{weekday:'long'})+(s.iso?' '+time(s.iso):'')+(was?', geplande start voorbij':'')}><i/><b>{kortSessie(s.title)}</b><span>{label(s.start,{weekday:'short'})} {s.iso?time(s.iso):''}</span></button></li>})}</ol></div>;
}

/** Ronderecord: tijd zichtbaar; coureur en jaar bij aanwijzen, tikken of vasthouden. */
function Record({rec}:{rec:{time:string;driver:string;year:number}}){
 const[open,setOpen]=useState(false),muis=useRef(false);
 return <div className="pc-rec">
  <button type="button" className="pc-rec-knop" aria-expanded={open} aria-label={'Ronderecord '+rec.time+'. '+rec.driver+', '+rec.year} onClick={()=>{if(!muis.current)setOpen(o=>!o)}} onBlur={()=>setOpen(false)}
   onPointerDown={e=>{muis.current=e.pointerType==='mouse'}} onPointerEnter={e=>{if(e.pointerType==='mouse')setOpen(true)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(false)}}>
   <b>{rec.time}</b><small>Wie en wanneer?</small>
  </button>
  {open&&<span role="tooltip" className="pc-rec-tip"><b>{rec.driver}</b>{rec.year}</span>}
 </div>;
}

/** Groot podium in de details: de baan met de baaninformatie ernaast, daaronder legenda en weekend. */
export function PcPodium({event,play,sessies,now,onSelect,toonBaan}:{event:Event;play:boolean;sessies:Event[];now:number;onSelect:(e:Event)=>void;toonBaan:boolean}){
 const {ref,loopt,pauze,setPauze}=useLoopt<HTMLElement>(play);
 const key=circuitKey(event),c=key?circuits[key]:null;
 const rijen:[string,React.ReactNode][]=c?[...(c.length?[['Baanlengte',km(c.length)]] as [string,string][]:[]),...(c.laps?[['Raceronden',c.laps]] as [string,string][]:[]),...(c.distance?[['Raceafstand',km(c.distance)]] as [string,string][]:[]),...(c.firstGp?[['Eerste Grand Prix',String(c.firstGp)]] as [string,string][]:[])]:[];
 return <div className="pc pc-paneel">
  {c&&toonBaan&&<div className="pc-paneel-rij">
   <figure ref={ref} className="pc-podium" data-loopt={loopt}>
    <div className="pc-scene" aria-hidden="true"><PcBaan id={key!} groot/><Kompas/></div>
    {play&&<button className="pc-podium-pauze" aria-label={pauze?'Laat bewegen':'Zet beweging stil'} onClick={()=>setPauze(p=>!p)}>{pauze?<Play size={15}/>:<Pause size={15}/>}</button>}
   </figure>
   <dl className="pc-zij">{rijen.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}{c.record&&<div><dt>Ronderecord in de race</dt><dd><Record rec={c.record}/></dd></div>}{!rijen.length&&!c.record&&<div><dt>Baangegevens</dt><dd className="klein">Nog niet opgenomen</dd></div>}</dl>
  </div>}
  {c&&toonBaan&&<p className="pc-noot">Illustratie over de echte baanvorm, noorden boven. Geen live positie of rondetijd.{!c.markers&&' Start/finish en sectoren volgen na controle tegen de officiële baankaart.'}</p>}
  {c&&toonBaan&&c.markers?.sectors&&<div className="pc-legenda"><span><i className="s1"/>Sector 1</span><span><i className="s2"/>Sector 2</span><span><i className="s3"/>Sector 3</span><span><i className="sf"/>Start/finish</span></div>}
  <PcWeekend event={event} sessies={sessies} now={now} onSelect={onSelect}/>
 </div>;
}

/** Uitgelicht voor F1, opgebouwd als het podium van Parcours. Knoppen en zender komen uit Speelveld. */
export function PcUitgelicht({event,kicker,play,toonBaan,sessies,now,zender,badge,bewaar,feit,onDetails,onSelect,terugval,eind,meer}:{event:Event;kicker:string;play:boolean;toonBaan:boolean;sessies:Event[];now:number;zender:React.ReactNode;badge:React.ReactNode;bewaar:React.ReactNode;feit:React.ReactNode;onDetails:()=>void;onSelect:(e:Event)=>void;terugval?:React.ReactNode;eind?:number;meer?:React.ReactNode}){
 const key=circuitKey(event),c=key?circuits[key]:null;
 const titel=event.title.replace(/^F1 • /,'');
 return <section className="pc pc-held" style={{'--toon':ROOD} as Style} aria-labelledby="uit-titel">
  <p className="pc-kicker"><span>Formule 1</span><span>{kicker}</span></p>
  <h2 id="uit-titel">{titel}</h2>
  <p className="pc-plaats">{c?c.name+(c.location&&!c.name.includes(c.location)?', '+c.location:''):event.venue||'Locatie nog niet bekend'}</p>
  <div className={'pc-held-rij'+(toonBaan?'':' zonder')}>
   <div className={'pc-tijd'+(event.iso?'':' datum')}><strong>{event.iso?time(event.iso):label(event.start,{day:'numeric',month:'short'})}</strong><span>{event.start===event.end?label(event.start,{weekday:'long',day:'numeric',month:'long'}):label(event.start,{day:'numeric',month:'short'})+' tot '+label(event.end,{day:'numeric',month:'short'})}<small>{event.iso?'Nederlandse tijd':'Begintijd volgt'}</small></span></div>
   {toonBaan&&<PcMini event={event} play={play} onOpen={onDetails} terugval={terugval}/>}
  </div>
  {toonBaan&&<PcFeiten event={event}/>}
  {feit}
  {event.iso&&event.status!=='cancelled'&&<PcAftellen iso={event.iso} eind={eind}/>}
  <div className="pc-kijk">{zender}{badge}</div>
  {meer}
  <PcWeekend event={event} sessies={sessies} now={now} onSelect={onSelect}/>
  <div className="pc-acties"><button className="pc-primair" onClick={onDetails}>{key?'Bekijk circuit en weekend':'Bekijk details'}</button>{bewaar}</div>
 </section>;
}

/** Kop van de details voor F1: grote GP-naam in Parcours-letters. */
export function PcKop({event,sluit}:{event:Event;sluit:React.ReactNode}){
 const key=circuitKey(event),c=key?circuits[key]:null;
 return <div className="pc pc-kop" style={{'--toon':ROOD} as Style}>
  <div className="pc-kop-boven"><span className="pc-label">Formule 1</span>{sluit}</div>
  <h2>{event.title.replace(/^F1 • /,'')}</h2>
  <p>{c?c.name+', '+c.location:event.venue||'Locatie nog niet bekend'}</p>
 </div>;
}
