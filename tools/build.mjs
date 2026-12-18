// Builds videos.json (dumbbell videos) from full.tsv produced by yt-dlp
// Usage : node tools/build.mjs  (relit data/*.tsv et régénère index.html)
import fs from 'node:fs';
const dir = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const raw = fs.readFileSync(dir + 'data/full.tsv', 'utf8').replace(/^\uFEFF/, '');
const J = s => { try { return JSON.parse(s); } catch { return s === 'NA' ? null : s; } };
const rows = raw.split(/\r?\n/).filter(Boolean).map(l => {
  const [id, date, dur, views, title, desc, tags] = l.split('\t');
  return { id, date, dur: +dur || 0, views: +views || 0, title: J(title) || '', desc: J(desc) || '', tags: J(tags) || [] };
}).filter(r => r.id && r.id.length === 11 && r.dur);
// Fill in videos that the full fetch missed (rate limit) from the flat catalog
const seen = new Set(rows.map(r => r.id));
for (const l of fs.readFileSync(dir + 'data/catalog.tsv', 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
  const [id, dur, views, ...t] = l.split('\t');
  if (id && id.length === 11 && !seen.has(id)) rows.push({ id, date: null, dur: +dur || 0, views: +views || 0, title: t.join('\t'), desc: '', tags: [] });
}

const NOEQ = /no equipment|bodyweight|body weight|calisthenics/i;
const DB = /dumbbell|dumbell|with weights|kettlebell/i;
const out = [];
for (const r of rows) {
  const t = r.title, d = r.desc, tg = r.tags.join(' ');
  let why = '';
  if (/dumbbell|dumbell/i.test(t)) why = 'titre';
  else if (/with weights/i.test(t)) why = 'titre';
  else if (!NOEQ.test(t) && /(equipment|you'?ll need|what you need)[^\n]{0,80}dumbbell/i.test(d)) why = 'description';
  else if (!NOEQ.test(t) && /dumbbell/i.test(tg) && !/stretch|yoga|mobility/i.test(t)) why = 'tags';
  if (!why) continue;
  if (r.dur < 120) continue; // skip trailers/shorts
  const s = (t + ' ' + tg).toLowerCase();
  const focus =
    /upper body|chest|shoulder|arms|biceps|triceps|back\b/.test(t.toLowerCase()) ? 'Haut du corps' :
    /lower body|legs|leg day|glutes|booty/.test(t.toLowerCase()) ? 'Bas du corps' :
    /abs|core/.test(t.toLowerCase()) ? 'Abdos' : 'Corps entier';
  const hiit = /hiit|cardio|burn|calorie|fat/i.test(t);
  let m = t.match(/(\d+)\s*(?:-\s*)?(?:min|minute)/i), h = t.match(/(\d+(?:\.\d+)?)\s*(?:hour|hr)\b/i);
  let b = m ? +m[1] : h ? Math.round(+h[1] * 60) : Math.max(5, Math.round(r.dur / 60 / 5) * 5);
  b = ({6:5,12:10})[b] || b;
  out.push({ id: r.id, t, d: r.date, s: r.dur, b, f: focus, h: hiit ? 1 : 0, w: why });
}
out.sort((a, b) => (b.d || '').localeCompare(a.d || ''));
fs.writeFileSync(dir + 'data/videos.json', JSON.stringify(out));
const tpl = fs.readFileSync(dir + 'tools/template.html', 'utf8');
const now = new Date(), cat = now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
fs.writeFileSync(dir + 'index.html', tpl.replace('/*DATA*/', JSON.stringify(out).replace(/</g, '\\u003c')).replace('DATE_CAT', cat).replace('NVID', out.length));
console.log('buckets', JSON.stringify(out.reduce((m, x) => (m[x.b] = (m[x.b] || 0) + 1, m), {})));
console.log('total', rows.length, 'dumbbell', out.length, 'by', JSON.stringify(out.reduce((m, x) => (m[x.w] = (m[x.w] || 0) + 1, m), {})));
