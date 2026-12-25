# DASE: Dynamic Adaptive Session-Based AES

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-Node.js-blue)

Reference implementation of **DASE**, an AES variant that chooses how many rounds to run for each session based on how sensitive the data is. Low-risk data gets fewer rounds and faster encryption, and sensitive data gets the full round count.

DASE builds on [RRPBA](https://github.com/jericobaladhay/rrpba) (reduced-round, permutation-based AES) and accompanies a paper published in the *Bulletin of Electrical Engineering and Informatics* (see [Publication](#publication)).

## How it works

DASE keeps RRPBA's structure (a bit permutation in place of MixColumns) and makes the round count adaptive for 128-bit keys:

| Session security level | Rounds |
|---|---|
| `LOW` | 6 |
| `MEDIUM` | 8 |
| `HIGH` | 10 |

`detectSessionContext()` in `src/session-detectors.ts` suggests a level using these rules, in order:

1. A level chosen by the user always wins
2. File type: `txt`, `log`, and temporary files are `LOW`; documents, images, and audio are `MEDIUM`; databases, keys, certificates, SQL dumps, and `.env` files are `HIGH`
3. File size, when the type is unknown: under 1 MB is `LOW`, under 10 MB is `MEDIUM`, and anything larger is `HIGH`
4. Otherwise `MEDIUM`

```ts
import { CustomAES } from "./custom-aes";
import { detectSessionContext } from "./session-detectors";

const { securityLevel } = detectSessionContext(fileSize, "pdf");
const cipher = new CustomAES(key, iv, { sessionType: securityLevel });
const encrypted = cipher.encrypt(data);
```

## Project structure

```
src/
  custom-aes.ts          DASE cipher with adaptive round selection
  session-detectors.ts   Suggests a security level from file type and size
  aes.ts                 Standard AES, used as the comparison baseline
  key-scheduler.ts       Key expansion for the selected round count
  constants/             S-box, inverse S-box, and bit permutation tables
  test/                  Block, string, file, avalanche, and speed tests
```

## Getting started

**Requirements:** Node.js 20 (the version is pinned in `.nvmrc`)

```bash
npm install
npm run build
```

## Tests

| Command | What it runs |
|---|---|
| `npm run test:block` | Encrypts and decrypts a single 128-bit block |
| `npm run test:string` | Encrypts and decrypts hex and UTF-8 strings |
| `npm run test:avalanche` | Avalanche effect test |
| `npm run test:bit-permutation` | Checks that the bit permutation and its inverse round-trip |
| `npm run test:comparison` | Speed comparison against standard AES |
| `npm run test:cipher` | Benchmarks standard AES against the three DASE security levels |
| `npm run test:file` | Encrypts and decrypts a video file |

The file tests read sample files from `public/`. Large media files are not stored in this repository, so add your own files with these names before running them:

- `public/10mbvideo.mp4`
- `public/SampleVideo_1280x720_10mb.mp4`

`public/text.txt` and `public/lorem.txt` are included.

## Publication

"Dynamic adaptive session-based advanced encryption standard," *Bulletin of Electrical Engineering and Informatics*, vol. 15, no. 5, pp. 4507-4519, Oct. 2026. [doi:10.11591/eei.v15i5.12384](https://doi.org/10.11591/eei.v15i5.12384)

## Security notice

This is research code written to study adaptive performance and security trade-offs. It has not been independently audited. The `LOW` and `MEDIUM` levels run fewer rounds than standard AES-128 and have a smaller security margin. Use standard AES-GCM for production systems.

## Author

**Jerico S. Baladhay**, College of Computer Studies, Tarlac State University
[ORCID](https://orcid.org/0009-0005-5695-3163) · [Google Scholar](https://scholar.google.com/citations?user=nojRW-4AAAAJ)

## License

MIT
