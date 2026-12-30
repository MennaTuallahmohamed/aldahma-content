import test from 'node:test';
import assert from 'node:assert/strict';
import { freshContent, sectionOptions } from '../src/content-model.js';
import { DAY_LAYOUT, dayOrder, syncCount, pilgrimCount } from '../src/day/model.js';

const known = sectionOptions.map(([key]) => key);
const visible = keys => known.map(key => ({ key, visible: keys.includes(key) }));

test('day layout reads from morning to night', () => {
  assert.deepEqual(DAY_LAYOUT, ['about', 'services', 'facts', 'stay', 'tools', 'why', 'hadith']);
  const current = visible(['facts', 'services', 'about', 'tools', 'stay', 'why', 'hadith']);
  assert.deepEqual(dayOrder(current, known), ['about', 'services', 'facts', 'stay', 'tools', 'why', 'hadith']);
});

test('a section Mariam hides stays hidden in the new order', () => {
  const sections = visible(['services', 'about', 'tools', 'stay', 'why', 'hadith']);
  assert.ok(!dayOrder(sections, known).includes('facts'));
});

test('an old section Mariam shows again lands before the night chapter', () => {
  const sections = visible(['facts', 'services', 'about', 'tools', 'stay', 'why', 'hadith', 'packages']);
  assert.deepEqual(dayOrder(sections, known), ['about', 'services', 'facts', 'stay', 'tools', 'packages', 'why', 'hadith']);
});

test('extra sections go last when the night chapter is hidden, unknown keys are dropped', () => {
  const sections = [...visible(['services', 'gallery']), { key: 'nope', visible: true }];
  assert.deepEqual(dayOrder(sections, known), ['services', 'gallery']);
});

test('pilgrim count comes from the stats in the dashboard', () => {
  assert.equal(pilgrimCount(freshContent().home.stats), 50000);
  assert.equal(pilgrimCount([{ n: 17, label: 'عامًا' }]), null);
});

test('texts follow the pilgrim count, keeping their own style', () => {
  assert.equal(syncCount('وخدمة أكثر من 50,000 حاج ومعتمر.', 60000), 'وخدمة أكثر من 60,000 حاج ومعتمر.');
  assert.equal(syncCount('أكثر من 50 ألف حاج ومعتمر مروا', 60000), 'أكثر من 60 ألف حاج ومعتمر مروا');
  assert.equal(syncCount('أكثر من 50 ألف حاج', 52500), 'أكثر من 52,500 حاج');
  assert.equal(syncCount('نص بلا رقم', 60000), 'نص بلا رقم');
  assert.equal(syncCount('أكثر من 50,000 حاج', null), 'أكثر من 50,000 حاج');
});
