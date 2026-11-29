import test from 'node:test';import assert from 'node:assert/strict';
import {meldCode,meldTekst,leegConcept,leesConcept,schaal,fotoNaam,systeem,KOP,type Context} from '../src/melden-kern.ts';

test('meldcode op Nederlandse tijd, ook in de wintertijd',()=>{
 assert.equal(meldCode(new Date('2026-11-29T10:41:00Z')),'KS-2911-1141');
 assert.equal(meldCode(new Date('2026-07-01T22:05:00Z')),'KS-0207-0005');
});
test('tekst begint met kop en code, en laat weggehaalde context weg',()=>{
 const c={...leegConcept(new Date('2026-11-29T10:41:00Z')),soort:'gegevens' as const,wat:' Zender klopt niet ',uit:['thema']};
 const ctx:Context[]=[{id:'versie',label:'Versie',waarde:'1.8.4 (test)'},{id:'thema',label:'Thema',waarde:'Donker'},{id:'leeg',label:'Leeg',waarde:''}];
 const t=meldTekst(c,ctx,2);
 assert.ok(t.startsWith(KOP+' KS-2911-1141\nSoort: Gegevens kloppen niet'));
 assert.match(t,/Wat er gebeurde:\nZender klopt niet\n/);
 assert.match(t,/Versie: 1\.8\.4 \(test\)/);assert.doesNotMatch(t,/Thema/);assert.doesNotMatch(t,/Leeg/);assert.doesNotMatch(t,/Stappen/);
 assert.match(t,/Foto's: 2 \(KijkSport-KS-2911-1141-1\.jpg, KijkSport-KS-2911-1141-2\.jpg\)$/);
});
test('concept lezen: kapot of vreemd geeft null of laat het foute deel weg',()=>{
 assert.equal(leesConcept(null),null);assert.equal(leesConcept('{kapot'),null);assert.equal(leesConcept(JSON.stringify({code:'x'})),null);
 const c=leesConcept(JSON.stringify({code:'KS-2911-1141',soort:'raar',wat:5,uit:['a',3],evenement:{id:'e'}}))!;
 assert.equal(c.soort,'fout');assert.equal(c.wat,'');assert.deepEqual(c.uit,['a']);assert.equal(c.evenement,undefined);
});
test('verkleinen: langste zijde 1600, kleine foto blijft gelijk',()=>{
 assert.deepEqual(schaal(4032,3024),{b:1600,h:1200});assert.deepEqual(schaal(1206,2622),{b:736,h:1600});assert.deepEqual(schaal(800,600),{b:800,h:600});
 assert.equal(fotoNaam('KS-2911-1141',0),'KijkSport-KS-2911-1141-1.jpg');
});
test('systeem in gewone woorden',()=>{
 assert.equal(systeem('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15'),'iPhone, iOS 26.1');
 assert.equal(systeem('Mozilla/5.0 (Linux; Android 15; Pixel 9)'),'Android 15');
 assert.equal(systeem('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',5),'iPad');
});
