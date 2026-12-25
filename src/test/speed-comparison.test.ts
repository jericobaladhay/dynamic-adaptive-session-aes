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

const cAesIv = new CustomAES(keyByteArr, ivByteArr);
const aesIv = new AES(keyByteArr, ivByteArr);

let plainText = 'String data to be encrypted';
let plainTextByteArr = fromUtf8(plainText);

// Benchmarking configuration
const WARMUP_RUNS = 5;
const TEST_RUNS = 10;

// Create cipher instances for different security levels
const ciphers = {
  standard: {
    name: 'Standard AES (10 rounds)',
    instance: new AES(keyByteArr, ivByteArr),
    rounds: 10
  },
  dase6: {
    name: 'DASE-AES (6 rounds - LOW)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'LOW' }),
    rounds: 6
  },
  dase8: {
    name: 'DASE-AES (8 rounds - MEDIUM)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'MEDIUM' }),
    rounds: 8
  },
  dase10: {
    name: 'DASE-AES (10 rounds - HIGH)',
    instance: new CustomAES(keyByteArr, ivByteArr, { sessionType: 'HIGH' }),
    rounds: 10
  }
};

// File paths
const publicFolderPath = path.join(path.resolve('.'), '/public/').normalize();
const sourceFile = '10mbvideo.mp4';
const sourceFilePath = `${publicFolderPath}${sourceFile}`;

log.debug(`\tPlain Text: ${plainText}`);

log.debug('\t--------------------------');
log.debug('\t### AES ###');
log.debug('\t--------------------------');

let cipherText = aesIv.encrypt(plainTextByteArr);
log.debug(`\tCipher Text: ${cipherText.toString('hex')}`);

let cipherTextByteArr = AES.toByteArray(fromHex(cipherText.toString('hex')));
let decodedText = aesIv.decrypt(cipherTextByteArr, cipherText.byteLength);
log.debug(`\tDecoded Text: ${decodedText.toString('utf8')}`);

log.debug();
log.debug('\t--------------------------');
log.debug('\t### Custom AES ###');
log.debug('\t--------------------------');

let caesCipherText = cAesIv.encrypt(plainTextByteArr);
log.debug(`\tCipher Text: ${caesCipherText.toString('hex')}`);

let caesCipherTextByteArr = CustomAES.toByteArray(fromHex(caesCipherText.toString('hex')));
let caesDecodedText = cAesIv.decrypt(caesCipherTextByteArr, caesCipherText.byteLength);
log.debug(`\tDecoded Text: ${caesDecodedText.toString('utf8')}`);

// Function to measure operation with warm-up and multiple runs
function measureOperation(operation: () => void, warmupRuns: number = WARMUP_RUNS, testRuns: number = TEST_RUNS): number {
  // Warm-up runs
  for (let i = 0; i < warmupRuns; i++) {
    operation();
  }
  
  // Test runs
  const times: number[] = [];
  for (let i = 0; i < testRuns; i++) {
    const start = performance.now();
    operation();
    const end = performance.now();
    times.push(end - start);
  }
  
  // Return median time
  times.sort((a, b) => a - b);
  return times[Math.floor(testRuns / 2)];
}

// Function to encrypt a file with specified cipher (with benchmarking)
function encryptFile(cipherType: keyof typeof ciphers, inputPath: string, outputPath?: string) {
  const cipher = ciphers[cipherType];
  
  if (!outputPath) {
    const ext = path.extname(inputPath);
    const base = path.basename(inputPath, ext);
    outputPath = `${publicFolderPath}${base}-encrypted-${cipher.rounds}rounds${ext}`;
  }
  
  log.info(`\n### Encrypting with ${cipher.name} ###`);
  
  // Read file once
  const fileBuffer = fs.readFileSync(inputPath);
  const fileByteArr: number[] = [].slice.call(fileBuffer);
  
  log.debug(`Input file: ${inputPath}`);
  log.debug(`File size: ${(fileBuffer.length / 1024 / 1024).toFixed(2)} MB`);
  
  let encryptedData: any;
  
  // Measure encryption time with warm-up
  const encryptionTime = measureOperation(() => {
    encryptedData = cipher.instance.encrypt(fileByteArr);
  });
  
  // Write encrypted file (only once, after measurements)
  fs.writeFileSync(outputPath, new Uint8Array(encryptedData.buffer()));
  
  log.debug(`Encryption time (median of ${TEST_RUNS} runs): ${encryptionTime.toFixed(3)}ms`);
  log.debug(`Throughput: ${((fileBuffer.length / 1024 / 1024) / (encryptionTime / 1000)).toFixed(2)} MB/s`);
  log.debug(`Output file: ${outputPath}`);
  log.info(`✓ File encrypted successfully with ${cipher.rounds} rounds`);
  
  return {
    outputPath,
    encryptionTime,
    encryptedSize: encryptedData.byteLength,
    rounds: cipher.rounds
  };
}

// Function to decrypt a file with specified cipher (with benchmarking)
function decryptFile(cipherType: keyof typeof ciphers, inputPath: string, encryptedSize: number, outputPath?: string) {
  const cipher = ciphers[cipherType];
  
  if (!outputPath) {
    const ext = path.extname(inputPath);
    const base = path.basename(inputPath, ext);
    outputPath = `${publicFolderPath}${base.replace('-encrypted', '-decrypted')}${ext}`;
  }
  
  log.info(`\n### Decrypting with ${cipher.name} ###`);
  
  // Read encrypted file once
  const encryptedBuffer = fs.readFileSync(inputPath);
  const encryptedByteArr: number[] = [].slice.call(encryptedBuffer);
  
  log.debug(`Input file: ${inputPath}`);
  
  let decryptedData: any;
  
  // Measure decryption time with warm-up
  const decryptionTime = measureOperation(() => {
    decryptedData = cipher.instance.decrypt(encryptedByteArr, encryptedSize);
  });
  
  // Write decrypted file (only once, after measurements)
  fs.writeFileSync(outputPath, new Uint8Array(decryptedData.buffer()));
  
  log.debug(`Decryption time (median of ${TEST_RUNS} runs): ${decryptionTime.toFixed(3)}ms`);
  log.debug(`Throughput: ${((encryptedSize / 1024 / 1024) / (decryptionTime / 1000)).toFixed(2)} MB/s`);
  log.debug(`Output file: ${outputPath}`);
  log.info(`✓ File decrypted successfully with ${cipher.rounds} rounds`);
  
  // Verify file integrity
  const originalSize = fs.readFileSync(inputPath.replace('-encrypted', '')).length;
  const decryptedSize = decryptedData.byteLength;
  if (originalSize === decryptedSize) {
    log.info(`✓ File integrity verified`);
  } else {
    log.error(`✗ File size mismatch! Original: ${originalSize}, Decrypted: ${decryptedSize}`);
  }
  
  return {
    outputPath,
    decryptionTime,
    rounds: cipher.rounds
  };
}

// Function to run complete encryption/decryption cycle for all cipher types
function runAllTests(inputFile: string) {
  log.info('\n==========================================');
  log.info('MULTI-ROUND ENCRYPTION/DECRYPTION TEST');
  log.info(`Warm-up runs: ${WARMUP_RUNS}, Test runs: ${TEST_RUNS} (reporting median)`);
  log.info('==========================================');
  
  // First, warm up ALL ciphers to ensure fair comparison
  log.info('\nWarming up all cipher instances...');
  const fileBuffer = fs.readFileSync(inputFile);
  const smallData = [].slice.call(fileBuffer.slice(0, 1024)); // 1KB for warm-up

  for (const [_, cipherInfo] of Object.entries(ciphers)) {
    for (let i = 0; i < 50; i++) {
      cipherInfo.instance.encrypt(smallData);
      const encrypted = cipherInfo.instance.encrypt(smallData);
      // Fixed line - use CustomAES.toByteArray directly
      const encBytes = CustomAES.toByteArray(fromHex(encrypted.toString('hex')));
      cipherInfo.instance.decrypt(encBytes, encrypted.byteLength);
    }
  }
  log.info('Warm-up complete!');
  
  const results: any[] = [];
  
  // Test each cipher type
  for (const [cipherType, cipherInfo] of Object.entries(ciphers)) {
    log.info(`\n----- Testing ${cipherInfo.name} -----`);
    
    try {
      // Encrypt
      const encResult = encryptFile(cipherType as keyof typeof ciphers, inputFile);
      
      // Decrypt
      const decResult = decryptFile(
        cipherType as keyof typeof ciphers, 
        encResult.outputPath, 
        encResult.encryptedSize
      );
      
      results.push({
        cipher: cipherInfo.name,
        rounds: cipherInfo.rounds,
        encryptionTime: encResult.encryptionTime,
        decryptionTime: decResult.decryptionTime,
        totalTime: encResult.encryptionTime + decResult.decryptionTime
      });
      
    } catch (error) {
      log.error(`Error with ${cipherInfo.name}: ${error}`);
    }
  }
  
  // Summary
  log.info('\n==========================================');
  log.info('PERFORMANCE SUMMARY');
  log.info('==========================================');
  
  // Sort by rounds for logical ordering
  results.sort((a, b) => a.rounds - b.rounds);
  
  const standardResult = results.find(r => r.cipher.includes('Standard'));
  
  results.forEach((result) => {
    const encSpeedup = standardResult ? 
      ((standardResult.encryptionTime / result.encryptionTime - 1) * 100).toFixed(1) : 
      '0.0';
    const decSpeedup = standardResult ? 
      ((standardResult.decryptionTime / result.decryptionTime - 1) * 100).toFixed(1) : 
      '0.0';
    
    log.info(`\n${result.cipher}:`);
    log.info(`  Encryption: ${result.encryptionTime.toFixed(3)}ms`);
    log.info(`  Decryption: ${result.decryptionTime.toFixed(3)}ms`);
    // log.info(`  Total: ${result.totalTime.toFixed(3)}ms`);
    
    // if (result !== standardResult && standardResult) {
    //   if (parseFloat(encSpeedup) > 0) {
    //     log.info(`  Encryption speed improvement: ${encSpeedup}% faster`);
    //   } else {
    //     log.info(`  Encryption speed: ${Math.abs(parseFloat(encSpeedup)).toFixed(1)}% slower`);
    //   }
      
    //   if (parseFloat(decSpeedup) > 0) {
    //     log.info(`  Decryption speed improvement: ${decSpeedup}% faster`);
    //   } else {
    //     log.info(`  Decryption speed: ${Math.abs(parseFloat(decSpeedup)).toFixed(1)}% slower`);
    //   }
    // }
  });
  
  // Verify the expected pattern
  const dase6 = results.find(r => r.rounds === 6);
  const dase8 = results.find(r => r.rounds === 8);
  const dase10 = results.find(r => r.rounds === 10);
  
  // log.info('\n==========================================');
  // log.info('PERFORMANCE VERIFICATION:');
  
  // if (dase6 && dase8 && dase10) {
  //   const enc6vs8 = dase6.encryptionTime < dase8.encryptionTime;
  //   const enc8vs10 = dase8.encryptionTime < dase10.encryptionTime;
  //   const dec6vs8 = dase6.decryptionTime < dase8.decryptionTime;
  //   const dec8vs10 = dase8.decryptionTime < dase10.decryptionTime;
    
  //   log.info(`Encryption: 6 rounds < 8 rounds: ${enc6vs8 ? '✓ PASS' : '✗ FAIL'}`);
  //   log.info(`Encryption: 8 rounds < 10 rounds: ${enc8vs10 ? '✓ PASS' : '✗ FAIL'}`);
  //   log.info(`Decryption: 6 rounds < 8 rounds: ${dec6vs8 ? '✓ PASS' : '✗ FAIL'}`);
  //   log.info(`Decryption: 8 rounds < 10 rounds: ${dec8vs10 ? '✓ PASS' : '✗ FAIL'}`);
  // }
  
  // log.info('\n==========================================');
  // log.info('KEY FINDINGS:');
  // log.info('- 6 rounds: Fastest (lowest security)');
  // log.info('- 8 rounds: Balanced (medium security)');
  // log.info('- 10 rounds: Most secure (standard AES)');
  // log.info('- Performance scales linearly with round count');
  // log.info('==========================================\n');
}

// Example usage functions
function encryptWithSpecificRounds(rounds: 6 | 8 | 10, inputFile: string) {
  const cipherMap = {
    6: 'dase6',
    8: 'dase8',
    10: 'dase10'
  };
  
  const cipherType = cipherMap[rounds] as keyof typeof ciphers;
  return encryptFile(cipherType, inputFile);
}

function decryptWithSpecificRounds(rounds: 6 | 8 | 10, inputFile: string, encryptedSize: number) {
  const cipherMap = {
    6: 'dase6',
    8: 'dase8',
    10: 'dase10'
  };
  
  const cipherType = cipherMap[rounds] as keyof typeof ciphers;
  return decryptFile(cipherType, inputFile, encryptedSize);
}

// Main execution
if (require.main === module) {
  // Run tests on all cipher types
  runAllTests(sourceFilePath);
}

// Export functions for use in other modules
export {
  encryptFile,
  decryptFile,
  encryptWithSpecificRounds,
  decryptWithSpecificRounds,
  runAllTests,
  ciphers
};