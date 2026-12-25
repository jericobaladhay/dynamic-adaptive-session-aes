import { fromHex, fromUtf8 } from '../utils/buff';
import { CustomAES } from '../custom-aes';
import { Logger } from '../utils';

const log = new Logger();
const key = '2b7e151628aed2a6abf7158809cf4f3c';
const keyByteArr = fromHex(key);
const iv = '885a308d32433198a2ef6a8310370735';
const ivByteArr = fromHex(iv);
const cAesIv = new CustomAES(keyByteArr, ivByteArr);
const cAes = new CustomAES(keyByteArr);
let plainText = '3243f6a8885a308d313198a2e0370735';
let plainTextByteArr = fromHex(plainText);

// Using Custom AES
log.debug('\t--------------------------');
log.debug('\t#### Custom AES ####');
log.debug('\t--------------------------');
log.info('\tTEST #1: Encryption and Decryption of hex string data.');

log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tPlain Text: ${plainText}`);
log.debug('\t--------------------------');

log.debug('\tEncrypting the hex string...');
let encryptionStartTime = performance.now();
let cipherText = cAes.encrypt(plainTextByteArr);
let encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${cipherText.data}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tEncryption took ${encryptionTime} to process`);
log.debug(`\tCipher Text: ${cipherText.toString('hex')}`);

log.debug('\t--------------------------');
log.debug('\tDecrypting the cipher text...');
let cipherTextByteArr = CustomAES.toByteArray(fromHex(cipherText.toString('hex')));
let decryptionStartTime = performance.now();
let decodedText = cAes.decrypt(cipherTextByteArr, cipherText.byteLength);
let decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${decodedText.data}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tDecryption took ${decryptionTime} to process`);
log.debug(`\tDecoded Text: ${decodedText.toString('hex')}`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tKey: \t\t${key}`);
log.info(`\tPlain Text: \t${plainText}`);
log.info(`\tCipher Text: \t${cipherText.toString('hex')}`);
log.info(`\tDecoded Text: \t${decodedText.toString('hex')}`);
log.info(`\tDid match? \t${decodedText.toString('hex') === plainText}`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\t--------------------------');

log.info('\tTEST #2: Encryption and Decryption of utf-8 string data.');

plainText = 'Lorem Ipsum';
plainTextByteArr = fromUtf8(plainText);
log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tPlain Text: ${plainText}`);
log.debug('\t--------------------------');

log.debug('\tEncrypting the utf-8 string...');
encryptionStartTime = performance.now();
cipherText = cAes.encrypt(plainTextByteArr);
encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${cipherText.data}`);
log.debug('\tConverting cipher result to hex...');
log.debug(`\tEncryption took ${encryptionTime} to process`);
log.debug(`\tCipher Text: ${cipherText.toString('hex')}`);

log.debug('\t--------------------------');
log.debug('\tDecrypting the cipher text...');
cipherTextByteArr = CustomAES.toByteArray(fromHex(cipherText.toString('hex')));
decryptionStartTime = performance.now();
decodedText = cAes.decrypt(cipherTextByteArr, cipherText.byteLength);
decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${decodedText.data}`);
log.debug('\tConverting cipher result to utf-8...');
log.debug(`\tDecryption took ${decryptionTime} to process`);
log.debug(`\tDecoded Text: ${decodedText.toString()}`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tKey: \t\t${key}`);
log.info(`\tPlain Text: \t${plainText}`);
log.info(`\tCipher Text: \t${cipherText.toString('hex')}`);
log.info(`\tDecoded Text: \t${decodedText.toString()}`);
log.info(`\tDid match? \t${decodedText.toString() === plainText}`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');

log.info('\tTEST #3: Encryption and Decryption of hex string data with IV.');

plainText = '3243f6a8885a308d313198a2e0370735';
plainTextByteArr = fromHex(plainText);
log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tPlain Text: ${plainText}`);
log.debug(`\tiv: ${iv}`);
log.debug('\t--------------------------');

log.debug('\tEncrypting the hex string with iv...');
encryptionStartTime = performance.now();
cipherText = cAesIv.encrypt(plainTextByteArr);
encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${cipherText.data}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tEncryption took ${encryptionTime} to process`);
log.debug(`\tCipher Text: ${cipherText.toString('hex')}`);

log.debug('\t--------------------------');
log.debug('\tDecrypting the cipher text with iv...');
cipherTextByteArr = CustomAES.toByteArray(fromHex(cipherText.toString('hex')));
decryptionStartTime = performance.now();
decodedText = cAesIv.decrypt(cipherTextByteArr, cipherText.byteLength);
decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${decodedText.data}`);
log.debug('\tConverting cipher result to hexadecimal...');
log.debug(`\tDecryption took ${decryptionTime} to process`);
log.debug(`\tDecoded Text: ${decodedText.toString('hex')}`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tKey: \t\t${key}`);
log.info(`\tiv: \t\t${iv}`);
log.info(`\tPlain Text: \t${plainText}`);
log.info(`\tCipher Text: \t${cipherText.toString('hex')}`);
log.info(`\tDecoded Text: \t${decodedText.toString('hex')}`);
log.info(`\tDid match? \t${decodedText.toString('hex') === plainText}`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');

log.info('\tTEST #4: Encryption and Decryption of utf-8 string data with iv.');

plainText = 'Lorem Ipsum';
plainTextByteArr = fromUtf8(plainText);
log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tPlain Text: ${plainText}`);
log.debug(`\tiv: ${iv}`);
log.debug('\t--------------------------');

log.debug('\tEncrypting the utf-8 string with iv...');
encryptionStartTime = performance.now();
cipherText = cAesIv.encrypt(plainTextByteArr);
encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${cipherText.data}`);
log.debug('\tConverting cipher result to utf-8...');
log.debug(`\tEncryption took ${encryptionTime} to process`);
log.debug(`\tCipher Text: ${cipherText.toString('hex')}`);

log.debug('\t--------------------------');
log.debug('\tDecrypting the cipher text with iv...');
cipherTextByteArr = CustomAES.toByteArray(fromHex(cipherText.toString('hex')));
decryptionStartTime = performance.now();
decodedText = cAesIv.decrypt(cipherTextByteArr, cipherText.byteLength);
decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug(`\tResult: ${decodedText.data}`);
log.debug('\tConverting cipher result to utf-8...');
log.debug(`\tDecryption took ${decryptionTime} to process`);
log.debug(`\tDecoded Text: ${decodedText.toString()}`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tKey: \t\t${key}`);
log.info(`\tiv: \t\t${iv}`);
log.info(`\tPlain Text: \t${plainText}`);
log.info(`\tCipher Text: \t${cipherText.toString('hex')}`);
log.info(`\tDecoded Text: \t${decodedText.toString()}`);
log.info(`\tDid match? \t${decodedText.toString() === plainText}`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\tEnd of Test');
