import { CustomAES } from '../custom-aes';
import { fromHex } from '../utils/buff';
import { Logger } from '../utils/logger';

/**
 * For this test, key and plain text must always be in hex and 128 bits.
 */
const log = new Logger();
const key = '2b7e151628aed2a6abf7158809cf4f3c';
const plainText = '3243f6a8885a308d313198a2e0370735';
const keyHex = fromHex(key);
const cAes = new CustomAES(keyHex);

// Using Custom AES
log.debug('\t--------------------------');
log.debug('\t#### Custom AES ####');
log.debug('\t--------------------------');
log.info('\tNote: for uniform data representation, we will be');
log.info('\tusing hexadecimal number system.');
log.info('\tTEST: Encryption and Decryption of block/128-bits data using core methods.');

log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tPlain Text: ${plainText}`);
log.debug('\t--------------------------');

log.debug('\tEncrypting the plain text...');
const plainTextHex = fromHex(plainText);
const encryptionStartTime = performance.now();
const cipherText = cAes.encryptBlock(cAes.blockTo32Ints(plainTextHex));
const encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${cipherText}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tEncryption took ${encryptionTime} to process`);
const encryptedText = cipherText.map(cipher => cipher.toString(16)).join('');
log.debug(`\tCipher Text: ${encryptedText}`);

log.debug('\t--------------------------');
log.debug('\tDecrypting the cipher text...');
const encryptedTextHex = fromHex(encryptedText);
const decryptionStartTime = performance.now();
const decodedTextHex = cAes.decryptBlock(cAes.blockTo32Ints(encryptedTextHex));
const decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${decodedTextHex}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tDecryption took ${decryptionTime} to process`);
const decodedText = decodedTextHex.map(decoded => decoded.toString(16)).join('');
log.debug(`\tDecoded Text: ${decodedText}`);

log.debug('\t--------------------------');
log.debug('\t#### Results ####');
log.info(`\tKey: \t\t${key}`);
log.info(`\tPlain Text: \t${plainText}`);
log.info(`\tCipher Text: \t${encryptedText}`);
log.info(`\tDecoded Text: \t${decodedText}`);
log.info(`\tDid Match? \t${decodedText === plainText}`);
log.debug('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\tEnd of Test');
