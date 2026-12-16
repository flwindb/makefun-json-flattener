import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

function escapeCell(s) {
  if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 ||
      s.indexOf('\n') !== -1 || s.indexOf('\r') !== -1) {
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return s;
}

function flattenInto(obj, prefix, pairs, columns) {
  for (const key in obj) {
    const value = obj[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (value === null) {
      columns.add(name);
      pairs.push(name, '');
    } else if (Array.isArray(value)) {
      columns.add(name);
      pairs.push(name, escapeCell(JSON.stringify(value)));
    } else if (typeof value === 'object') {
      flattenInto(value, name, pairs, columns);
    } else if (typeof value === 'string') {
      columns.add(name);
      pairs.push(name, escapeCell(value));
    } else {
      // number or boolean: String() matches JSON.stringify form
      columns.add(name);
      pairs.push(name, String(value));
    }
  }
}

function convert(text) {
  const rows = JSON.parse(text);
  const columns = new Set();
  const flatRows = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const pairs = [];
    flattenInto(rows[i], '', pairs, columns);
    flatRows[i] = pairs;
  }
  const names = [...columns].sort();
  const index = new Map();
  for (let i = 0; i < names.length; i++) index.set(names[i], i);

  const out = new Array(rows.length + 1);
  out[0] = names.map(escapeCell).join(',');
  const ncols = names.length;
  for (let i = 0; i < rows.length; i++) {
    const pairs = flatRows[i];
    const entries = [];
    for (let j = 0; j < pairs.length; j += 2) {
      entries.push([index.get(pairs[j]), pairs[j + 1]]);
    }
    entries.sort((a, b) => a[0] - b[0]);
    const parts = [];
    let prev = -1;
    for (const [idx, val] of entries) {
      parts.push(','.repeat(idx - prev - 1) + (prev === -1 ? '' : ',') + val);
      prev = idx;
    }
    parts.push(','.repeat(prev === -1 ? Math.max(ncols - 1, 0) : ncols - 1 - prev));
    out[i + 1] = parts.join('');
  }
  return out.join('\n') + '\n';
}

let inputDir = null;
try {
  const files = readdirSync('/input');
  if (files.length > 0) inputDir = files[0];
} catch {}

if (inputDir !== null) {
  const id = inputDir.endsWith('.in') ? inputDir.slice(0, -3) : inputDir;
  const text = readFileSync('/input/' + inputDir, 'utf8');
  writeFileSync('/output/' + id + '.out', convert(text));
} else {
  // Local sample-check fallback: stdin -> stdout
  const text = readFileSync(0, 'utf8');
  process.stdout.write(convert(text));
}
