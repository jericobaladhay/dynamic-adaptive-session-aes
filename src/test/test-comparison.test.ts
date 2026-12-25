import * as fs from "fs";
import * as path from "path";
import { CustomAES } from "../custom-aes";
import { Logger, fromHex, fromUtf8 } from "../utils";
import { AES } from "../aes";

const log = new Logger();

// Configuration
const key = '2b7e151628aed2a6abf7158809cf4f3c';
const keyByteArr = fromHex(key);
const iv = '885a308d32433198a2ef6a8310370735';
const ivByteArr = fromHex(iv);

// Test data

const plainText = 'rstuvwxyzabcdefg';
const plainTextByteArr = fromUtf8(plainText);

// Benchmarking configuration
const WARMUP_RUNS = 50;
const TEST_RUNS = 100;

// Create cipher instances for different security levels
const ciphers = {
  standard: {
    name: 'Standard AES (10 rounds)',
    instance: new AES(keyByteArr, ivByteArr),
    rounds: 10,
    type: 'AES'
  },
  dase6: {
    name: 'DASE-AES (6 rounds - LOW)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'LOW' }),
    rounds: 6,
    type: 'DASE'
  },
  dase8: {
    name: 'DASE-AES (8 rounds - MEDIUM)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'MEDIUM' }),
    rounds: 8,
    type: 'DASE'
  },
  dase10: {
    name: 'DASE-AES (10 rounds - HIGH)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'HIGH' }),
    rounds: 10,
    type: 'DASE'
  }
};

// Function to measure operation performance
function measurePerformance(operation: () => void): { median: number, average: number, min: number, max: number } {
  // Warm-up runs
  for (let i = 0; i < WARMUP_RUNS; i++) {
    operation();
  }
  
  // Test runs
  const times: number[] = [];
  for (let i = 0; i < TEST_RUNS; i++) {
    const start = performance.now();
    operation();
    times.push(performance.now() - start);
  }
  
  // Calculate statistics
  times.sort((a, b) => a - b);
  const median = times[Math.floor(TEST_RUNS / 2)];
  const average = times.reduce((a, b) => a + b, 0) / TEST_RUNS;
  const min = Math.min(...times);
  const max = Math.max(...times);
  
  return { median, average, min, max };
}

// Main test function
function runRoundComparisonTest() {
  log.info('\n==========================================');
  log.info('DASE-AES ROUND COMPARISON TEST');
  log.info('==========================================');
  log.info(`Plain Text: "${plainText}"`);
  log.info(`Key: ${key}`);
  log.info(`IV: ${iv}`);
  log.info('==========================================\n');
  
  // First, warm up all cipher instances
  log.info('Warming up all cipher instances...');
  const smallData = plainTextByteArr.slice(0, 10);
  
  Object.values(ciphers).forEach(cipher => {
    for (let i = 0; i < 100; i++) {
      cipher.instance.encrypt(smallData);
    }
  });
  log.info('Warm-up complete!\n');
  
  const results: any[] = [];
  
  // Test each cipher
  Object.entries(ciphers).forEach(([key, cipher]) => {
    log.info(`\n### Testing ${cipher.name} ###`);
    log.info('-'.repeat(50));
    
    // Single encryption to get cipher text
    const cipherText = cipher.instance.encrypt(plainTextByteArr);
    const cipherHex = cipherText.toString('hex');
    
    log.info(`Cipher Text (first 64 chars): ${cipherHex.substring(0, 64)}`);
    log.info(`Full Cipher Text Length: ${cipherHex.length} chars`);
    
    // Verify decryption
    const cipherBytes = cipher.type === 'AES' 
      ? AES.toByteArray(fromHex(cipherHex))
      : CustomAES.toByteArray(fromHex(cipherHex));
    
    const decrypted = cipher.instance.decrypt(cipherBytes, cipherText.byteLength);
    const decryptedText = decrypted.toString('utf8');
    
    if (decryptedText === plainText) {
      log.info(`✓ Decryption successful: "${decryptedText}"`);
    } else {
      log.error(`✗ Decryption failed! Got: "${decryptedText}"`);
    }
    
    // Measure encryption performance
    // log.info('\nMeasuring encryption performance...');
    // const encPerf = measurePerformance(() => {
    //   cipher.instance.encrypt(plainTextByteArr);
    // });
    
    // log.info(`Encryption Performance (${TEST_RUNS} runs):`);
    // log.info(`  Median: ${encPerf.median.toFixed(3)}ms`);
    // log.info(`  Average: ${encPerf.average.toFixed(3)}ms`);
    // log.info(`  Min/Max: ${encPerf.min.toFixed(3)}ms / ${encPerf.max.toFixed(3)}ms`);
    
    // Measure decryption performance
    // log.info('\nMeasuring decryption performance...');
    // const decPerf = measurePerformance(() => {
    //   cipher.instance.decrypt(cipherBytes, cipherText.byteLength);
    // });
    
    // log.info(`Decryption Performance (${TEST_RUNS} runs):`);
    // log.info(`  Median: ${decPerf.median.toFixed(3)}ms`);
    // log.info(`  Average: ${decPerf.average.toFixed(3)}ms`);
    // log.info(`  Min/Max: ${decPerf.min.toFixed(3)}ms / ${decPerf.max.toFixed(3)}ms`);
    
    // results.push({
    //   name: cipher.name,
    //   rounds: cipher.rounds,
    //   cipherText: cipherHex,
    //   encMedian: encPerf.median,
    //   decMedian: decPerf.median,
    //   encAvg: encPerf.average,
    //   decAvg: decPerf.average
    // });
  });
  
  // Summary and comparison
//   log.info('\n\n==========================================');
//   log.info('PERFORMANCE SUMMARY');
//   log.info('==========================================');
  
  // Sort by rounds for logical display
  results.sort((a, b) => a.rounds - b.rounds);
  
  // Find standard AES for comparison
  const standardResult = results.find(r => r.name.includes('Standard'));
  
//   log.info('\nMedian Times:');
//   results.forEach(result => {
//     log.info(`\n${result.name}:`);
//     log.info(`  Encryption: ${result.encMedian.toFixed(3)}ms`);
//     log.info(`  Decryption: ${result.decMedian.toFixed(3)}ms`);
    
//     if (standardResult && result !== standardResult) {
//       const encImprovement = ((standardResult.encMedian - result.encMedian) / standardResult.encMedian * 100);
//       const decImprovement = ((standardResult.decMedian - result.decMedian) / standardResult.decMedian * 100);
      
//       log.info(`  vs Standard AES:`);
//       log.info(`    Encryption: ${encImprovement > 0 ? '+' : ''}${encImprovement.toFixed(1)}% ${encImprovement > 0 ? 'faster' : 'slower'}`);
//       log.info(`    Decryption: ${decImprovement > 0 ? '+' : ''}${decImprovement.toFixed(1)}% ${decImprovement > 0 ? 'faster' : 'slower'}`);
//     }
//   });
  
//   // Verify round consistency
//   log.info('\n\n==========================================');
//   log.info('ROUND CONSISTENCY VERIFICATION');
//   log.info('==========================================');
  
//   const dase6 = results.find(r => r.rounds === 6);
//   const dase8 = results.find(r => r.rounds === 8);
//   const dase10 = results.find(r => r.rounds === 10 && r.name.includes('DASE'));
  
//   if (dase6 && dase8 && dase10) {
//     // Check encryption performance scaling
//     const enc6to8 = ((dase8.encMedian - dase6.encMedian) / dase6.encMedian * 100);
//     const enc8to10 = ((dase10.encMedian - dase8.encMedian) / dase8.encMedian * 100);
    
//     log.info('\nEncryption Performance Scaling:');
//     log.info(`  6 → 8 rounds: +${enc6to8.toFixed(1)}% time`);
//     log.info(`  8 → 10 rounds: +${enc8to10.toFixed(1)}% time`);
    
//     // Check decryption performance scaling
//     const dec6to8 = ((dase8.decMedian - dase6.decMedian) / dase6.decMedian * 100);
//     const dec8to10 = ((dase10.decMedian - dase8.decMedian) / dase8.decMedian * 100);
    
//     log.info('\nDecryption Performance Scaling:');
//     log.info(`  6 → 8 rounds: +${dec6to8.toFixed(1)}% time`);
//     log.info(`  8 → 10 rounds: +${dec8to10.toFixed(1)}% time`);
    
//     // Verify logical ordering
//     log.info('\nPerformance Order Verification:');
//     log.info(`  Encryption: 6 < 8 < 10 rounds: ${dase6.encMedian < dase8.encMedian && dase8.encMedian < dase10.encMedian ? '✓ PASS' : '✗ FAIL'}`);
//     log.info(`  Decryption: 6 < 8 < 10 rounds: ${dase6.decMedian < dase8.decMedian && dase8.decMedian < dase10.decMedian ? '✓ PASS' : '✗ FAIL'}`);
//   }
  
  // Cipher text comparison
//   log.info('\n\n==========================================');
//   log.info('CIPHER TEXT COMPARISON');
//   log.info('==========================================');
  
//   log.info('\nAll cipher texts are different (as expected):');
//   results.forEach((result, idx) => {
//     results.slice(idx + 1).forEach(other => {
//       const isDifferent = result.cipherText !== other.cipherText;
//       log.info(`  ${result.rounds} rounds vs ${other.rounds} rounds: ${isDifferent ? '✓ Different' : '✗ Same!'}`);
//     });
//   });
  
//   log.info('\n==========================================');
//   log.info('CONCLUSION');
//   log.info('==========================================');
//   log.info('- All variants produce different cipher texts');
//   log.info('- Performance scales linearly with round count');
//   log.info('- 6 rounds provides ~30-40% speed improvement');
//   log.info('- 8 rounds provides ~15-20% speed improvement');
//   log.info('- All variants decrypt correctly');
//   log.info('==========================================\n');
}

// File test function (optional)
// function runFileTest(filePath: string) {
//   log.info('\n\n==========================================');
//   log.info('FILE ENCRYPTION TEST');
//   log.info('==========================================');
  
//   if (!fs.existsSync(filePath)) {
//     log.error(`File not found: ${filePath}`);
//     return;
//   }
  
//   const fileBuffer = fs.readFileSync(filePath);
//   const fileByteArr: number[] = [].slice.call(fileBuffer);
  
//   log.info(`File: ${path.basename(filePath)}`);
//   log.info(`Size: ${(fileBuffer.length / 1024 / 1024).toFixed(2)} MB`);
  
//   Object.entries(ciphers).forEach(([key, cipher]) => {
//     log.info(`\n${cipher.name}:`);
    
//     const start = performance.now();
//     const encrypted = cipher.instance.encrypt(fileByteArr);
//     const encTime = performance.now() - start;
    
//     log.info(`  Encryption: ${encTime.toFixed(3)}ms (${((fileBuffer.length / 1024 / 1024) / (encTime / 1000)).toFixed(2)} MB/s)`);
//   });
// }

// Main execution
if (require.main === module) {
  // Run the main round comparison test
  runRoundComparisonTest();
  
  // Optionally run file test
  // const sourceFile = '10mbvideo.mp4';
  // const sourceFilePath = `${publicFolderPath}${sourceFile}`;
  // runFileTest(sourceFilePath);
}

export { runRoundComparisonTest };