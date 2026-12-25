import * as fs from "fs";
import * as path from "path";
import { CustomAES } from "../custom-aes";
import { Logger, fromHex } from "../utils";

const log = new Logger();
const key = '2b7e151628aed2a6abf7158809cf4f3c';
const keyByteArr = fromHex(key);
const iv = '885a308d32433198a2ef6a8310370735';
const ivByteArr = fromHex(iv);
const cAesIv = new CustomAES(keyByteArr, ivByteArr);
const cAes = new CustomAES(keyByteArr);
const publicFolderPath = path.join(path.resolve('.'), '/public/').normalize();
const filename = 'SampleVideo_1280x720_10mb.mp4';
const filePath = `${publicFolderPath}${filename}`;
const encryptedFilePath = `${publicFolderPath}encrypted_10mb.mp4`;
const decryptedFilePath = `${publicFolderPath}decrypted_10mb.mp4`;
const encryptedFileWithIVPath = `${publicFolderPath}encrypted_10mb_with_iv.mp4`;
const decryptedFileWithIVPath = `${publicFolderPath}decrypted_10mb_with_iv.mp4`;

// Using Custom AES
log.debug('\t--------------------------');
log.debug('\t#### Custom AES ####');
log.debug('\t--------------------------');
log.info('\tTEST #1: Encryption and Decryption of a 10mb video file.');

log.debug('\tPreparing file...');
const fileBuffer = fs.readFileSync(filePath);
log.debug('\tConverting file to byte array...');
const fileByteArr = [].slice.call(fileBuffer);
log.debug('\tFile now in byte array, starting the test case...');

log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tVideo File: ${filePath}`);
log.debug('\t--------------------------');

log.debug('\t--------------------------');
log.debug('\tEncrypting the file...');
let encryptionStartTime = performance.now();
let encryptedFile = cAes.encrypt(fileByteArr);
let encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug('\tWriting encrypted data to a file...');
fs.writeFileSync(encryptedFilePath, new Uint8Array(encryptedFile.buffer()));
log.debug(`\tFile saved to ${encryptedFilePath}`);
log.debug(`\tEncryption took ${encryptionTime} to process`);

log.debug('\t--------------------------');
log.debug(`\tReading the encypted file from directory ${encryptedFilePath}...`);
let encryptedFileBuffer = fs.readFileSync(encryptedFilePath);
let encryptedFileBufferByteArr = [].slice.call(encryptedFileBuffer);
log.debug('\tDecrypting the file...');
let decryptionStartTime = performance.now();
let decryptedFile = cAes.decrypt(encryptedFileBufferByteArr);
let decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug('\tWriting decrypted data to a file...');
fs.writeFileSync(decryptedFilePath, new Uint8Array(decryptedFile.buffer()));
log.debug(`\tFile saved to ${decryptedFilePath}`);
log.debug(`\tDecryption took ${decryptionTime} to process`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tOpen "${decryptedFilePath}" and play the video if playing properly till the end.`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\t--------------------------');

log.info('\tTEST #2: Encryption and Decryption of a 10mb video file with IV.');

log.debug('\t--------------------------');
log.debug(`\tKey: ${key}`);
log.debug(`\tIV: ${iv}`);
log.debug(`\tVideo File: ${filePath}`);
log.debug('\t--------------------------');

log.debug('\t--------------------------');
log.debug('\tEncrypting the file...');
encryptionStartTime = performance.now();
encryptedFile = cAesIv.encrypt(fileByteArr);
encryptionTime = `${(performance.now() - encryptionStartTime).toFixed(3)}ms`;
log.debug('\tWriting encrypted data to a file...');
fs.writeFileSync(encryptedFileWithIVPath, new Uint8Array(encryptedFile.buffer()));
log.debug(`\tFile saved to ${encryptedFileWithIVPath}`);
log.debug(`\tEncryption took ${encryptionTime} to process`);

log.debug('\t--------------------------');
log.debug(`\tReading the encypted file from directory ${encryptedFileWithIVPath}...`);
encryptedFileBuffer = fs.readFileSync(encryptedFileWithIVPath);
encryptedFileBufferByteArr = [].slice.call(encryptedFileBuffer);
log.debug('\tDecrypting the file...');
decryptionStartTime = performance.now();
decryptedFile = cAesIv.decrypt(encryptedFileBufferByteArr);
decryptionTime = `${(performance.now() - decryptionStartTime).toFixed(3)}ms`;
log.debug('\tWriting decrypted data to a file...');
fs.writeFileSync(decryptedFileWithIVPath, new Uint8Array(decryptedFile.buffer()));
log.debug(`\tFile saved to ${decryptedFileWithIVPath}`);
log.debug(`\tDecryption took ${decryptionTime} to process`);

log.info('\t--------------------------');
log.info('\t#### Results ####');
log.info('\t--------------------------');
log.info(`\tOpen "${decryptedFileWithIVPath}" and play the video if playing properly till the end.`);
log.info('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\tEnd of Test');
