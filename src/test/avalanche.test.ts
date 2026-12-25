import { CustomAES } from '../custom-aes';
import { fromHex } from '../utils/buff';
import { Logger } from '../utils/logger';

const log = new Logger();

/**
 * For this test, key and plain text must always be in hex and 128 bits.
 */
let input = '2b7e151628aed2a6abf7158809cf4f3c';

log.debug('\t--------------------------');
log.info('\tTEST #1: In this test, we will flip every key by 1 bit (increment by 1 bit):');
log.debug(`\tInput to use: ${input}`)
log.debug('\t--------------------------');

let inputHex = fromHex(input);

let key = '00000000000000000000000000000000';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);
key = '00000000000000000000000000000001';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);
key = '00000000000000000000000000000002';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);
key = '00000000000000000000000000000003';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);
key = '00000000000000000000000000000004';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);
key = '00000000000000000000000000000005';
log.debug(`\tkey: ${key} \t\tcipherText: ${new CustomAES(fromHex(key)).encrypt(inputHex).toString('hex')}`);

log.debug('\t--------------------------');

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');

key = '2b7e151628aed2a6abf7158809cf4f3c';

log.debug('\t--------------------------');
log.info('\tTEST #2: In this test, we will flip every input by 1 bit (increment by 1 bit):');
log.debug(`\tKey to use: ${key}`)
log.debug('\t--------------------------');

const aes = new CustomAES(fromHex(key));

input = '00000000000000000000000000000000';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);
input = '00000000000000000000000000000001';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);
input = '00000000000000000000000000000002';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);
input = '00000000000000000000000000000003';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);
input = '00000000000000000000000000000004';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);
input = '00000000000000000000000000000005';
inputHex = fromHex(input);
log.debug(`\tinput: ${input} \tcipherText: ${aes.encrypt(inputHex).toString('hex')}`);

log.debug('\t...');
log.debug('\t..');
log.debug('\t.');
log.debug('\tEnd of Test');
