// Kalender = src/data.json (uit main, ook in de testversie) plus src/data-proef.json (alleen op branch test).
// In data-proef.json staan nieuwe sporten en evenementen die eerst op de testversie bekeken worden.
// Zelfde id: de proefversie vervangt het evenement of de sport. `weg` haalt evenementen uit data.json weg (alleen op test).
// Bij livegang gaat de inhoud naar data.json, worden de evenementen uit `weg` daar verwijderd en wordt dit bestand weer leeg.
import basis from './data.json';
import proef from './data-proef.json';
import type {Event,Sport} from './core';
type K={sports:Sport[];events:Event[];generated:string};
const b=basis as unknown as K,x=proef as unknown as {sports:Sport[];events:Event[];weg?:{id:string}[]};
const weg=new Set((x.weg??[]).map(w=>w.id));
function samen<T extends {id:string}>(a:T[],extra:T[]){const ids=new Set(extra.map(e=>e.id));return [...a.map(e=>ids.has(e.id)?extra.find(n=>n.id===e.id)!:e),...extra.filter(e=>!a.some(o=>o.id===e.id))]}
/** Nieuwe sport met `na`: direct na die sport in de lijst, anders achteraan. */
function sporten(a:Sport[],extra:(Sport&{na?:string})[]){let r=samen(a,extra.filter(s=>a.some(o=>o.id===s.id)));for(const s of extra.filter(s=>!a.some(o=>o.id===s.id))){const {na,...sport}=s,i=r.findIndex(o=>o.id===na);r=i<0?[...r,sport]:[...r.slice(0,i+1),sport,...r.slice(i+1)]}return r}
export const kalender:K={generated:b.generated,sports:sporten(b.sports,x.sports),events:samen(b.events.filter(e=>!weg.has(e.id)),x.events)};
