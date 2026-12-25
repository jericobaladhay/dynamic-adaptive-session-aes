/**
 * DASE single-file benchmark — paper Table 5 format, 10-run average.
 *
 * RUN (Windows PowerShell, from your project root):
 *   $env:NODE_OPTIONS="--max-old-space-size=8192"; npx tsx src/test/dase-file-benchmark.ts ./50mb.mp4
 *
 *   - Put your 50mb.mp4 in the project root, OR pass its path as the last argument.
 *   - If you don't pass a path, it uses FILE_PATH below.
 */
import * as fs from "fs";
import { AES } from "../aes";
import { CustomAES } from "../custom-aes";
import { fromHex } from "../utils";

// ====== EDIT THESE IF NEEDED ======
const FILE_PATH = process.argv[2] || "./38MB.wav"; // path to your file
const FILE_TYPE = "WAV (.wav)";                   // label for the "File Type" column
const RUNS = 10;                                    // iterations to average
const WARMUP = 1;
// ==================================

const keyByteArr = fromHex('2b7e151628aed2a6abf7158809cf4f3c');
const ivByteArr  = fromHex('885a308d32433198a2ef6a8310370735');

if (!fs.existsSync(FILE_PATH)) {
  console.error(`\nFile not found: ${FILE_PATH}\nPut your file there, or pass the path as an argument.\n`);
  process.exit(1);
}

const origLog = console.log; console.log = () => {};   // hush constructor logs
const ciphers: Record<string, AES | CustomAES> = {
  'AES-10':  new AES(keyByteArr, ivByteArr),
  'DASE-6':  new CustomAES(keyByteArr, ivByteArr, { sessionType: 'LOW' }),
  'DASE-8':  new CustomAES(keyByteArr, ivByteArr, { sessionType: 'MEDIUM' }),
  'DASE-10': new CustomAES(keyByteArr, ivByteArr, { sessionType: 'HIGH' }),
};
console.log = origLog;

const buf = fs.readFileSync(FILE_PATH);
const sizeMB = (buf.length / 1024 / 1024);
const SIZE_LABEL = `${Math.round(sizeMB)}MB`;
origLog(`\nBenchmarking ${FILE_PATH}  (${sizeMB.toFixed(2)} MB), ${RUNS}-run average...\n`);

function timeAvg(fn: () => void): number {
  for (let i = 0; i < WARMUP; i++) fn();
  const t: number[] = [];
  for (let i = 0; i < RUNS; i++) { const s = performance.now(); fn(); t.push(performance.now() - s); }
  return t.reduce((a, b) => a + b, 0) / RUNS;
}

const enc: Record<string, number> = {};
const dec: Record<string, number> = {};
for (const [name, c] of Object.entries(ciphers)) {
  const e = c.encrypt(buf as any);
  const cipherBytes = e.buffer(), byteLen = e.byteLength;
  enc[name] = timeAvg(() => { c.encrypt(buf as any); });
  dec[name] = timeAvg(() => { c.decrypt(cipherBytes, byteLen); });
  origLog(`  measured ${name}`);
}

const d = (n: number) => n.toFixed(4);
const pct = (a: number, x: number) => (((a - x) / a) * 100).toFixed(4);
const ORDER = ['DASE-6', 'DASE-8', 'DASE-10', 'AES-10'];

// ---------- Readable preview ----------
origLog('\n================ TABLE 5 FORMAT (preview) ================');
const pad = (s: string, w: number) => s.padEnd(w);
origLog([pad('File Type',14), pad('Size',6), pad('Operation',12), ...ORDER.map(n => pad(n,11))].join(''));
origLog([pad(FILE_TYPE,14), pad(SIZE_LABEL,6), pad('Encryption',12), ...ORDER.map(n => pad(d(enc[n]),11))].join(''));
origLog([pad('',14),        pad('',6),        pad('Decryption',12), ...ORDER.map(n => pad(d(dec[n]),11))].join(''));

// ---------- Paste-into-Word block (TAB separated) ----------
origLog('\n===== COPY BELOW → paste in Word → Insert > Table > Convert Text to Table (tabs) =====');
origLog(['File Type','Size','Operation', ...ORDER].join('\t'));
origLog([FILE_TYPE, SIZE_LABEL, 'Encryption', ...ORDER.map(n => d(enc[n]))].join('\t'));
origLog(['', '', 'Decryption', ...ORDER.map(n => d(dec[n]))].join('\t'));

// ---------- Improvement vs AES-10 (Table 6 style) ----------
origLog('\n===== IMPROVEMENT vs AES-10 (%) — Table 6 style =====');
origLog(['Operation','DASE-6','DASE-8','DASE-10'].join('\t'));
origLog(['Encryption %', ...['DASE-6','DASE-8','DASE-10'].map(n => pct(enc['AES-10'], enc[n]))].join('\t'));
origLog(['Decryption %', ...['DASE-6','DASE-8','DASE-10'].map(n => pct(dec['AES-10'], dec[n]))].join('\t'));
origLog('');
