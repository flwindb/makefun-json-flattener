import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Fastest Nested JSON Flattener to Dotted CSV
// Reads a JSON array of objects, recursively flattens nested plain objects
// into dotted column names, keeps arrays as compact JSON text in one cell,
// and writes CSV with columns in JavaScript default string sort order.

function quoteIfNeeded(s: string): string {
  if (
    s.indexOf(',') !== -1 ||
    s.indexOf('"') !== -1 ||
    s.indexOf('\n') !== -1 ||
    s.indexOf('\r') !== -1
  ) {
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return s;
}

// Flatten one row object into a flat [column, cell, column, cell, ...] list,
// registering every column name seen into `columns`.
function flattenRow(
  obj: Record<string, unknown>,
  prefix: string,
  pairs: string[],
  columns: Set<string>,
): void {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const value = obj[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (value === null) {
      columns.add(name);
      pairs.push(name, '');
    } else if (Array.isArray(value)) {
      columns.add(name);
      pairs.push(name, quoteIfNeeded(JSON.stringify(value)));
    } else if (typeof value === 'object') {
      flattenRow(value as Record<string, unknown>, name, pairs, columns);
    } else if (typeof value === 'string') {
      columns.add(name);
      pairs.push(name, quoteIfNeeded(value));
    } else {
      // number | boolean: String() matches the JSON.stringify form
      // (1e+21, 1e-7, 0.000001, -2.5, true, false).
      columns.add(name);
      pairs.push(name, String(value));
    }
  }
}

function convert(text: string): string {
  const rows = JSON.parse(text) as Record<string, unknown>[];
  const columns = new Set<string>();
  const flatRows: string[][] = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const pairs: string[] = [];
    flattenRow(rows[i], '', pairs, columns);
    flatRows[i] = pairs;
  }

  const names = [...columns].sort(); // default UTF-16 code unit order
  const columnIndex = new Map<string, number>();
  for (let i = 0; i < names.length; i++) columnIndex.set(names[i], i);
  const ncols = names.length;

  const lines: string[] = new Array(rows.length + 1);
  lines[0] = names.map(quoteIfNeeded).join(',');

  // Build each row sparsely: only the filled cells are materialized,
  // gaps become runs of commas. This keeps wide sparse tables fast.
  for (let i = 0; i < rows.length; i++) {
    const pairs = flatRows[i];
    const entries: [number, string][] = [];
    for (let j = 0; j < pairs.length; j += 2) {
      entries.push([columnIndex.get(pairs[j]) as number, pairs[j + 1]]);
    }
    entries.sort((a, b) => a[0] - b[0]);

    const parts: string[] = [];
    let prev = -1;
    for (let k = 0; k < entries.length; k++) {
      const idx = entries[k][0];
      parts.push(','.repeat(idx - prev - 1) + (prev === -1 ? '' : ',') + entries[k][1]);
      prev = idx;
    }
    parts.push(','.repeat(prev === -1 ? Math.max(ncols - 1, 0) : ncols - 1 - prev));
    lines[i + 1] = parts.join('');
  }

  return lines.join('\n') + '\n';
}

// Official scoring: read the sole file in /input, write /output/<id>.out.
let inputName: string | null = null;
try {
  const files = readdirSync('/input');
  if (files.length > 0) inputName = files[0];
} catch {
  inputName = null;
}

if (inputName !== null) {
  const id = inputName.endsWith('.in') ? inputName.slice(0, -3) : inputName;
  const text = readFileSync('/input/' + inputName, 'utf8');
  writeFileSync('/output/' + id + '.out', convert(text));
} else {
  // Local self-test fallback: stdin -> stdout.
  process.stdout.write(convert(readFileSync(0, 'utf8')));
}
