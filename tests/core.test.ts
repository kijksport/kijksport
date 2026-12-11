import {test} from 'node:test';import assert from 'node:assert/strict';
import {calendar,amsterdamUTC,time,occurs,addDays,validateSettings,defaults,type Event} from '../src/core.ts';
const e:Event={id:'test',sport:'f1',title:'Race, finale; test\\ en é',start:'2026-10-25',end:'2026-10-25',iso:'2026-10-25T20:00:00Z',source:'https://example.org',desc:'A\nB',venue:'Austin',highlight:true,tags:['race'],status:'time',checked:'2026-10-25',broadcast:null};
test('Amsterdam winter en zomertijd, ook tijdens de omschakeling',()=>{assert.equal(time('2026-10-25T00:30:00Z'),'02:30');assert.equal(time('2026-10-25T01:30:00Z'),'02:30');assert.equal(time('2026-07-01T12:00Z'),'14:00');assert.equal(time(e.iso!),'21:00')});
test('lokale herinnering naar UTC en niet-bestaande tijd',()=>{assert.equal(amsterdamUTC('2026-10-25T20:45'),'2026-10-25T19:45:00.000Z');assert.equal(amsterdamUTC('2026-07-01T12:00'),'2026-07-01T10:00:00.000Z');assert.throws(()=>amsterdamUTC('2026-03-29T02:30'))});
test('ICS UTC en relatieve alarmen en escaping',()=>{for(const n of ['60','15','0']as const){const c=calendar([e],{test:{mode:n}});assert.ok(c.includes('DTSTART:20261025T200000Z'));assert.ok(c.includes(`TRIGGER:-PT${n}M`));assert.ok(c.includes('Race\\, finale\\; test\\\\'));assert.ok(c.endsWith('\r\n'))}});
test('meerdaagse datum is inclusief in UI, exclusief in ICS; geen verzonnen tijd of relatief alarm',()=>{const d={...e,iso:null,start:'2026-10-30',end:'2026-11-01'};assert.ok(occurs(d,'2026-11-01'));assert.ok(!occurs(d,'2026-11-02'));const c=calendar([d],{test:{mode:'15'}});assert.ok(c.includes('DTEND;VALUE=DATE:20261102'));assert.ok(!c.includes('VALARM'));assert.equal(addDays('2026-12-31',1),'2027-01-01')});
test('persoonlijk alarm; geannuleerd niet geëxporteerd; stabiele UID',()=>{const c=calendar([e],{test:{mode:'custom',at:'2026-10-25T20:45'}});assert.ok(c.includes('TRIGGER;VALUE=DATE-TIME:20261025T194500Z'));assert.ok(c.includes('UID:test@sportkijk.local'));assert.ok(!calendar([{...e,status:'cancelled'}]).includes('BEGIN:VEVENT'))});
test('UTF-8 regels zijn maximaal 75 octetten',()=>{const c=calendar([{...e,title:'é'.repeat(120)}]);for(const l of c.split('\r\n'))assert.ok(Buffer.byteLength(l)<=75)});
test('ongeldige backup wordt afgewezen voordat instellingen worden vervangen',()=>{const d=defaults([]);assert.deepEqual(validateSettings(d,[]),d);assert.throws(()=>validateSettings({},[]));assert.throws(()=>validateSettings({...d,preferences:{}},[]));const bad=structuredClone(d);bad.preferences.reminders.x={mode:'custom',at:'nonsense'};assert.throws(()=>validateSettings(bad,[]))});

test('agenda: wedstrijd met eindtijd, meerdaags als vrije hele dag',async()=>{
 const {calendar}=await import('../src/core.ts');
 const base={source:'https://x',desc:'',venue:'',highlight:false,status:'time' as const,checked:null,broadcast:null};
 const ics=calendar([{...base,id:'r',sport:'f1',title:'Race',start:'2026-11-22',end:'2026-11-22',iso:'2026-11-22T04:00:00.000Z',tags:['race']},{...base,id:'w',sport:'wec',title:'Le Mans',start:'2027-06-12',end:'2027-06-13',iso:'2027-06-12T14:00:00.000Z',tags:['lemans'],duration:24},{...base,id:'t',sport:'tennis',title:'Toernooi',start:'2027-01-18',end:'2027-01-31',iso:null,tags:['slam']}],{r:{mode:'60'}});
 assert.match(ics,/DTSTART:20261122T040000Z\r\nDTEND:20261122T060000Z\r\nTRANSP:OPAQUE/);
 assert.match(ics,/DTEND:20270613T140000Z/);
 assert.match(ics,/DTSTART;VALUE=DATE:20270118\r\nDTEND;VALUE=DATE:20270201\r\nTRANSP:TRANSPARENT/);
 assert.match(ics,/TRIGGER:-PT60M/);assert.match(ics,/geschat \(ongeveer 2 uur\)/);
});

test('Uitgelicht: afgelopen volgens geschatte eindtijd, raceweekend zonder ander jaar',async()=>{
 const {afgelopen,zelfdeWeekend}=await import('../src/core.ts');
 const base={source:'https://x',desc:'',venue:'',highlight:false,status:'time' as const,checked:null,broadcast:null,sport:'f1'};
 const kwali={...base,id:'q',title:'Kwalificatie',start:'2026-11-28',end:'2026-11-28',iso:'2026-11-28T18:00:00.000Z',tags:['qualifying']};
 const race={...base,id:'r',title:'Race',start:'2026-11-29',end:'2026-11-29',iso:'2026-11-29T16:00:00.000Z',tags:['race']};
 const later={...base,id:'s',title:'Sprintweekend',start:'2027-12-03',end:'2027-12-05',iso:null,tags:['weekend']};
 assert.ok(!afgelopen(kwali,Date.parse('2026-11-28T18:30:00Z')));// nog bezig
 assert.ok(afgelopen(kwali,Date.parse('2026-11-28T19:18:00Z')));
 assert.ok(!afgelopen(race,Date.parse('2026-11-29T17:30:00Z')));assert.ok(afgelopen(race,Date.parse('2026-11-29T18:00:00Z')));
 assert.ok(!afgelopen(later,Date.parse('2027-12-05T22:00:00Z')));assert.ok(afgelopen(later,Date.parse('2027-12-05T23:30:00Z')));
 assert.ok(zelfdeWeekend(race,kwali));assert.ok(!zelfdeWeekend(race,later));
});

test('Nu: voetbalwedstrijd blijft bezig tijdens de standaardduur (Feyenoord – Ajax)',async()=>{
 const {afgelopen}=await import('../src/core.ts');
 const w={source:'https://x',desc:'',venue:'',highlight:false,status:'announced' as const,checked:null,broadcast:null,sport:'football',id:'fa',title:'Feyenoord Rotterdam – AFC Ajax',start:'2026-11-29',end:'2026-11-29',iso:'2026-11-29T13:30:00.000Z',tags:['eredivisie']};
 assert.ok(!afgelopen(w,Date.parse('2026-11-29T14:15:00Z')));// rust
 assert.ok(!afgelopen(w,Date.parse('2026-11-29T15:25:00Z')));// blessuretijd
 assert.ok(afgelopen(w,Date.parse('2026-11-29T15:30:00Z')));
});

test('dagvolgorde 1.9.5: toernooien op de tijd van hun sessie, zonder sessie daarna, dan op tijd',async()=>{
 const {dagVolgorde}=await import('../src/core.ts');
 const b={source:'https://x',desc:'',venue:'',highlight:false,status:'date' as const,checked:null,broadcast:null,tags:[]};
 const kunst={...b,id:'k',sport:'figure',title:'GP-finale',start:'2026-12-10',end:'2026-12-12',iso:null};
 const darts={...b,id:'d',sport:'darts',title:'WK Darts',start:'2026-12-11',end:'2027-01-03',iso:null};
 const schaats={...b,id:'s',sport:'speed',title:'World Cup Stavanger',start:'2026-12-11',end:'2026-12-13',iso:null};
 const dSes={...b,id:'d1',sport:'darts',title:'WK Darts, vrijdag',start:'2026-12-11',end:'2026-12-11',iso:'2026-12-11T19:00:00.000Z'};
 const sSes={...b,id:'s1',sport:'speed',title:'World Cup Stavanger, vrijdag',start:'2026-12-11',end:'2026-12-11',iso:'2026-12-11T15:45:00.000Z'};
 const voetbal={...b,id:'v',sport:'football',title:'A – B',start:'2026-12-11',end:'2026-12-11',iso:'2026-12-11T19:00:00.000Z'};
 const alle=[kunst,darts,schaats,dSes,sSes,voetbal];
 assert.deepEqual(dagVolgorde([kunst,darts,schaats,voetbal,sSes,dSes],'2026-12-11',alle).map(e=>e.id),['s','d','k','s1','v','d1']);
 assert.deepEqual(dagVolgorde([kunst,darts,schaats],'2026-12-12',alle).map(e=>e.id),['k','d','s']);
});
