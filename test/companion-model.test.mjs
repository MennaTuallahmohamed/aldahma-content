import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,packingItems,toggleItem,completion,offlineDocument,readState} from '../src/companion/guide-model.js';
test('hajj list has additional items, Madinah not ihram',()=>{assert(packingItems('hajj').length>packingItems('umrah').length);assert(!packingItems('madinah').some(a=>a[0]==='ihram'))});
test('packing increments, reaches 100 and reverses',()=>{let s={...freshState(),type:'hajj'};for(const [id] of packingItems('hajj'))s=toggleItem(s,id);assert.equal(completion(packingItems('hajj'),s.bags.hajj),100);s=toggleItem(s,'passport');assert(completion(packingItems('hajj'),s.bags.hajj)<100)});
test('separate per-trip lists and custom item',()=>{let s={...freshState(),type:'umrah'};s=toggleItem(s,'passport');s={...s,type:'hajj'};assert.equal(s.bags.hajj,undefined);assert(packingItems('hajj',[{id:'cust',label:'نظارتي'}]).some(x=>x[1]==='نظارتي'))});
test('tolerates invalid saved data',()=>{assert.equal(readState({getItem:()=>'{bad json'}).type,'')});
test('offline export escapes all private input',()=>{const state={...freshState(),duas:'<script>alert(1)</script>'};assert(offlineDocument({state,kind:'duas',hotline:'17677'}).includes('&lt;script&gt;'));assert(!offlineDocument({state,kind:'duas',hotline:'17677'}).includes('<script>'))});
test('the guide remembers the stage and step, and older saved bags still open', () => {
  const read = v => readState({ getItem: () => v });
  const old = read(JSON.stringify({ type: 'umrah', bags: { umrah: ['passport', 'medicine'] }, custom: {}, card: { hotel: 'فندق' }, duas: 'دعاء' }));
  assert.equal(old.stage, 'before'); assert.deepEqual(old.bags.umrah, ['passport', 'medicine']); assert.equal(old.card.hotel, 'فندق'); assert.equal(old.duas, 'دعاء');
  const now = read(JSON.stringify({ stage: 'during', step: { hajj: 3, umrah: 'x' } }));
  assert.equal(now.stage, 'during'); assert.equal(now.step.hajj, 3); assert.equal(now.step.umrah, 0);
  assert.equal(read(JSON.stringify({ stage: 'nowhere' })).stage, 'before');
});
