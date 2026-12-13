// Lists the parts of the page that are due for a check, from the table in UPKEEP.md: a part is due when its last
// check lies at least its interval in days before the given day (today by default). Parts checked only on change are
// listed apart. Usage: node tools/upkeep.mjs [YYYY-MM-DD]

import fs from 'node:fs';

const text = fs.readFileSync(new URL('../UPKEEP.md', import.meta.url), 'utf8');
const table = text.slice(text.indexOf('<!-- upkeep-table -->'), text.indexOf('<!-- /upkeep-table -->'));
const rows = table.split('\n').filter((l) => l.startsWith('|') && !/^\|\s*(Part|---)/.test(l))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  .map(([part, where, , every, last, notes]) => ({ part, where, every, last, notes }));

const day = process.argv[2] || new Date().toISOString().slice(0, 10);
const t = Date.parse(day + 'T00:00:00Z');
if (Number.isNaN(t)) throw new Error(`not a date: ${day}`);
const ageDays = (d) => Math.floor((t - Date.parse(d + 'T00:00:00Z')) / 864e5);

const due = [], ok = [], onChange = [];
for (const r of rows) {
  if (!/^\d{4}-\d\d-\d\d$/.test(r.last)) throw new Error(`«${r.part}»: last checked is not a date: ${r.last}`);
  if (r.every === 'on change') { onChange.push(r); continue; }
  const every = Number(r.every);
  if (!Number.isInteger(every) || every <= 0) throw new Error(`«${r.part}»: interval is not a number of days: ${r.every}`);
  const late = ageDays(r.last) - every;
  (late >= 0 ? due : ok).push({ ...r, late });
}
due.sort((a, b) => b.late - a.late);

console.log(`Upkeep on ${day}: ${due.length} of ${rows.length - onChange.length} scheduled parts are due.\n`);
for (const r of due) console.log(`DUE  ${r.part} (every ${r.every} d, last ${r.last}, ${r.late} d late)\n     ${r.where}${r.notes ? `\n     note: ${r.notes}` : ''}`);
if (ok.length) console.log('\nNot yet due: ' + ok.map((r) => `${r.part} (in ${-r.late} d)`).join('; '));
if (onChange.length) console.log('\nOn change only: ' + onChange.map((r) => r.part).join('; '));
