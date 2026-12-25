import { AES } from "./aes";
import { fromHex } from "./utils";

const input = fromHex('00112233445566778899aabbccddeeff');
const key = fromHex('000102030405060708090a0b0c0d0e0f');
const aes = new AES(key);

const cipherText = aes.encrypt(input);
const decryptedText = aes.decrypt(cipherText.buffer());

console.log({input: '00112233445566778899aabbccddeeff'});
console.log({cipherText: cipherText.toString('hex')});
console.log({decryptedText: decryptedText.toString('hex')});
