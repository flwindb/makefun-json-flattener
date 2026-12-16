import { execFileSync } from 'node:child_process';

// Self-tests for main.ts, run through the stdin/stdout fallback.
// Each case: [name, input JSON text, expected CSV text (LF line endings)].
const cases = [
  [
    'official sample',
    '[{"id":1,"user":{"name":"Ada","age":30}},{"id":2,"user":{"name":"Bob, Jr."},"active":true}]',
    'active,id,user.age,user.name\n,1,30,Ada\ntrue,2,,"Bob, Jr."\n',
  ],
  ['empty array', '[]', '\n'],
  ['no-field rows', '[{},{"a":{},"b":{"c":{}}}]', '\n\n\n'],
  [
    'empty row among columns',
    '[{"a":1,"b":2},{},{"b":3}]',
    'a,b\n1,2\n,\n,3\n',
  ],
  [
    'dotted key collision',
    '[{"a.b":1},{"a":{"b":2}}]',
    'a.b\n1\n2\n',
  ],
  [
    'null and empty array',
    '[{"x":null,"y":[]},{"x":1}]',
    'x,y\n,[]\n1,\n',
  ],
  [
    'quoting rules',
    '[{"a":"say \\"hi\\"","b":"line1\\nline2","c":" tab ","d":"x\\ry","e":"plain"}]',
    'a,b,c,d,e\n"say ""hi""","line1\nline2", tab ,"x\ry",plain\n',
  ],
  [
    'column sort order',
    '[{"b":1,"A":2,"10":3,"2":4,"a-b":5,"a.b":6}]',
    '10,2,A,a-b,a.b,b\n3,4,2,5,6,1\n',
  ],
  [
    'number formats',
    '[{"a":1e+21,"b":1e-7,"c":0.000001,"d":-2.5,"e":0,"f":123456789}]',
    'a,b,c,d,e,f\n1e+21,1e-7,0.000001,-2.5,0,123456789\n',
  ],
  [
    'nested array cell',
    '[{"a":[1,{"x":"y,z"},[true,null]]}]',
    'a\n"[1,{""x"":""y,z""},[true,null]]"\n',
  ],
  [
    '__proto__ and constructor keys',
    '[{"__proto__":{"polluted":1},"constructor":2}]',
    '__proto__.polluted,constructor\n1,2\n',
  ],
  [
    'deep nesting',
    '[{"a":{"b":{"c":{"d":{"e":1}}}}}]',
    'a.b.c.d.e\n1\n',
  ],
  [
    'unicode',
    '[{"emoji":"😀","name":"小明","esc":"\\u00e9"}]',
    'emoji,esc,name\n😀,é,小明\n',
  ],
  [
    'boolean and missing fields',
    '[{"a":true},{"a":false,"b":1}]',
    'a,b\ntrue,\nfalse,1\n',
  ],
];

let failed = 0;
for (const [name, input, expected] of cases) {
  const got = execFileSync('node', ['main.ts'], { input, encoding: 'utf8' });
  if (got === expected) {
    console.log('PASS', name);
  } else {
    failed++;
    console.log('FAIL', name);
    console.log('  expected:', JSON.stringify(expected));
    console.log('  got     :', JSON.stringify(got));
  }
}
console.log(failed === 0 ? `All ${cases.length} tests passed` : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
