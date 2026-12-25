import { CipherData } from "./cipher-data";
import {
  INVERSE_S_BOX,
  MODES,
  S_BOX,
  BP_1,
  BP_2,
  BP_3,
  BP_4,
  I_BP_1,
  I_BP_2,
  I_BP_3,
  I_BP_4,
} from "./constants";
import { MC_2, MC_3, MC_9, MC_11, MC_13, MC_14 } from "./constants/mix-comlumns";
import { KeyScheduler } from "./key-schedulerorig"
import { CipherDataType, CustomAESOptions } from './types/common';

const MathCeil = Math.ceil;

export class AES {

  private BYTE = 8;
  private ROUND_KEY_LEN: Record<string, number> = {
    '128': 10,
    '192': 12,
    '256': 14,
  };
  private ROUND_KEYS: number[] = [];
  private ROUNDS = 0;
  private MODE: string;
  private BLOCK_SIZE: number = 16;
  private KEY_LEN: number = 0;
  private IV: number[] = [];
  private INVERSE_S_BOX = INVERSE_S_BOX;
  private MODES = MODES;
  private S_BOX = S_BOX;
  private MC_2 = MC_2;
  private MC_3 = MC_3;
  private MC_9 = MC_9;
  private MC_11 = MC_11;
  private MC_13 = MC_13;
  private MC_14 = MC_14;

constructor(key: number[], iv: number[] | null = null, options: CustomAESOptions = {}) {
  const defaultIV = [0, 0, 0, 0];
  const keyScheduler = new KeyScheduler(); // Use AES-specific scheduler
  this.KEY_LEN = key.length * this.BYTE;
  this.ROUNDS = this.ROUND_KEY_LEN[`${this.KEY_LEN}`];
  this.ROUND_KEYS = keyScheduler.expand(key); // No rounds parameter needed
  this.MODE = options?.mode || MODES.CBC;
  this.IV = iv !== null ? this.blockTo32Ints(iv) : defaultIV;
}

  public static toByteArray(data: Uint8Array | any): number[] {
    return [].slice.call(data);
  }

  public encrypt(input: number[] = []): CipherData {
    let result: number[] = [];
    if (this.MODE === this.MODES.CBC) {
      result = this.cbcModeEncrypt(input);
    }
    return new CipherData(result, input.length);
  }

  public decrypt(input: number[] = [], byteLength?: number): CipherData {
    let result: number[] = [];
    if (this.MODE === MODES.CBC) {
      result = this.cbcModeDecrypt(input);
    }
    return new CipherData(result, byteLength ?? input.length, CipherDataType.DECRYPT);
  }

  private XOR(input: number[], iv: number[]) {
    return [
      input[0] ^ iv[0],
      input[1] ^ iv[1],
      input[2] ^ iv[2],
      input[3] ^ iv[3],
    ];
  }

  private cbcModeEncrypt(rawInput: number[] = []) {
    const input = new Uint32Array(rawInput);
    const result: number[] = [];
    const MODE_ROUNDS = MathCeil(input.length / this.BLOCK_SIZE);
    let resultCounter = 0;
    let prevCipherText: number[] | null = null;
    for (let i = 0; i < MODE_ROUNDS; i++) {
      const offset = i * this.BLOCK_SIZE;
      const plainText = [
        (input[offset + 0] << 24) | (input[offset + 1] << 16) | (input[offset + 2] << 8) | input[offset + 3],
        (input[offset + 4] << 24) | (input[offset + 5] << 16) | (input[offset + 6] << 8) | input[offset + 7],
        (input[offset + 8] << 24) | (input[offset + 9] << 16) | (input[offset + 10] << 8) | input[offset + 11],
        (input[offset + 12] << 24) | (input[offset + 13] << 16) | (input[offset + 14] << 8) | input[offset + 15],
      ];
      if (prevCipherText === null) prevCipherText = this.IV;
      const cipherText = this.encryptBlock(this.XOR(plainText, prevCipherText));
      prevCipherText = cipherText;
      result[resultCounter++] = cipherText[0] >>> 0;
      result[resultCounter++] = cipherText[1] >>> 0;
      result[resultCounter++] = cipherText[2] >>> 0;
      result[resultCounter++] = cipherText[3] >>> 0;
    }
    return result;
  }

  private cbcModeDecrypt(rawInput: number[] = []) {
    const input = new Uint32Array(rawInput);
    let result: number[] = [];
    const MODE_ROUNDS = MathCeil(input.length / this.BLOCK_SIZE);
    let prevCipherText: number[] | null = null;
    let resultCounter = 0;
    for (let i = 0; i < MODE_ROUNDS; i++) {
      const offset = i * this.BLOCK_SIZE;
      const cipherText = [
        (input[offset + 0] << 24) | (input[offset + 1] << 16) | (input[offset + 2] << 8) | input[offset + 3],
        (input[offset + 4] << 24) | (input[offset + 5] << 16) | (input[offset + 6] << 8) | input[offset + 7],
        (input[offset + 8] << 24) | (input[offset + 9] << 16) | (input[offset + 10] << 8) | input[offset + 11],
        (input[offset + 12] << 24) | (input[offset + 13] << 16) | (input[offset + 14] << 8) | input[offset + 15],
      ];
      if (prevCipherText === null) prevCipherText = this.IV;
      const decryptionCipher = this.decryptBlock(cipherText);
      const plainText = this.XOR(decryptionCipher, prevCipherText);
      result[resultCounter++] = plainText[0] >>> 0;
      result[resultCounter++] = plainText[1] >>> 0;
      result[resultCounter++] = plainText[2] >>> 0;
      result[resultCounter++] = plainText[3] >>> 0;
      prevCipherText = cipherText;
    }
    return result;
  }

  public blockTo32Ints(input: number[] | Uint32Array = [], offset = 0) {
    return [
      (input[offset + 0] << 24) | (input[offset + 1] << 16) | (input[offset + 2] << 8) | input[offset + 3],
      (input[offset + 4] << 24) | (input[offset + 5] << 16) | (input[offset + 6] << 8) | input[offset + 7],
      (input[offset + 8] << 24) | (input[offset + 9] << 16) | (input[offset + 10] << 8) | input[offset + 11],
      (input[offset + 12] << 24) | (input[offset + 13] << 16) | (input[offset + 14] << 8) | input[offset + 15],
    ];
  }

  /**
   * encryptBlock - encrypts a 128 bits block
   * @param words - the block to encrypt; converted to Int32 array
   * @returns number[]
   */
  encryptBlock(words: number[] | Uint32Array): number[] {
    const rounds = (this.ROUND_KEYS.length / 4) - 1;
    let rKeyIndex = 0;

    let state0 = words[0];
    let state1 = words[1];
    let state2 = words[2];
    let state3 = words[3];

    for (let i = 0; i <= rounds; i++) {
      let result0 = state0;
      let result1 = state1;
      let result2 = state2;
      let result3 = state3;
      if (i !== 0 && i !== rounds) {
        // main round
        // sub bytes, shift rows, mix column
        result0 = this.mixColumns(
          this.S_BOX[state0 >>> 24] << 24
          | this.S_BOX[state1 >>> 16 & 0xff] << 16
          | this.S_BOX[state2 >>> 8 & 0xff] << 8
          | this.S_BOX[state3 >>> 0 & 0xff]
        );
        result1 = this.mixColumns(
          this.S_BOX[state1 >>> 24] << 24
          | this.S_BOX[state2 >>> 16 & 0xff] << 16
          | this.S_BOX[state3 >>> 8 & 0xff] << 8
          | this.S_BOX[state0 >>> 0 & 0xff]
        );
        result2 = this.mixColumns(
          this.S_BOX[state2 >>> 24] << 24
          | this.S_BOX[state3 >>> 16 & 0xff] << 16
          | this.S_BOX[state0 >>> 8 & 0xff] << 8
          | this.S_BOX[state1 >>> 0 & 0xff]
        );
        result3 = this.mixColumns(
          this.S_BOX[state3 >>> 24] << 24
          | this.S_BOX[state0 >>> 16 & 0xff] << 16
          | this.S_BOX[state1 >>> 8 & 0xff] << 8
          | this.S_BOX[state2 >>> 0 & 0xff]
        );
      } else if (i === rounds) {
        // last round
        // sub bytes, and shift rows
        result0 = this.S_BOX[state0 >>> 24] << 24 |
          this.S_BOX[state1 >>> 16 & 0xff] << 16 |
          this.S_BOX[state2 >>> 8 & 0xff] << 8 |
          this.S_BOX[state3 & 0xff];
        result1 = this.S_BOX[state1 >>> 24] << 24 |
          this.S_BOX[state2 >>> 16 & 0xff] << 16 |
          this.S_BOX[state3 >>> 8 & 0xff] << 8 |
          this.S_BOX[state0 & 0xff];
        result2 = this.S_BOX[state2 >>> 24] << 24 |
          this.S_BOX[state3 >>> 16 & 0xff] << 16 |
          this.S_BOX[state0 >>> 8 & 0xff] << 8 |
          this.S_BOX[state1 & 0xff];
        result3 = this.S_BOX[state3 >>> 24] << 24 |
          this.S_BOX[state0 >>> 16 & 0xff] << 16 |
          this.S_BOX[state1 >>> 8 & 0xff] << 8 |
          this.S_BOX[state2 & 0xff];
      }

      state0 = (result0 ^ this.ROUND_KEYS[rKeyIndex++]) >>> 0;
      state1 = (result1 ^ this.ROUND_KEYS[rKeyIndex++]) >>> 0;
      state2 = (result2 ^ this.ROUND_KEYS[rKeyIndex++]) >>> 0;
      state3 = (result3 ^ this.ROUND_KEYS[rKeyIndex++]) >>> 0;
    }
    return [state0, state1, state2, state3];
  }

  /**
   * decryptBlock - decrypts a 128 bits block
   * @param cipherWords - the block to decrypt; converted to Int32 array
   * @returns number[]
   */
  decryptBlock(cipherWords: number[] | Uint32Array) {
    const rounds = (this.ROUND_KEYS.length / 4) - 1;
    let rKeyIndex = this.ROUND_KEYS.length - 1;

    // convert plainTextHex to state in 32-bit word
    let state0 = cipherWords[0];
    let state1 = cipherWords[1];
    let state2 = cipherWords[2];
    let state3 = cipherWords[3];

    for (let i = rounds; i >= 0; i--) {
      let result0 = 0;
      let result1 = 0;
      let result2 = 0;
      let result3 = 0;
      if (i === rounds) {
        // initial round
        result0 = state0;
        result1 = state1;
        result2 = state2;
        result3 = state3;

      } else {
        // main round
        // inv shift rows, and inv sub bytes
        result0 = this.INVERSE_S_BOX[state0 >>> 24] << 24 |
          this.INVERSE_S_BOX[state3 >>> 16 & 0xff] << 16 |
          this.INVERSE_S_BOX[state2 >>> 8 & 0xff] << 8 |
          this.INVERSE_S_BOX[state1 & 0xff];
        result1 = this.INVERSE_S_BOX[state1 >>> 24] << 24 |
          this.INVERSE_S_BOX[state0 >>> 16 & 0xff] << 16 |
          this.INVERSE_S_BOX[state3 >>> 8 & 0xff] << 8 |
          this.INVERSE_S_BOX[state2 & 0xff];
        result2 = this.INVERSE_S_BOX[state2 >>> 24] << 24 |
          this.INVERSE_S_BOX[state1 >>> 16 & 0xff] << 16 |
          this.INVERSE_S_BOX[state0 >>> 8 & 0xff] << 8 |
          this.INVERSE_S_BOX[state3 & 0xff];
        result3 = this.INVERSE_S_BOX[state3 >>> 24] << 24 |
          this.INVERSE_S_BOX[state2 >>> 16 & 0xff] << 16 |
          this.INVERSE_S_BOX[state1 >>> 8 & 0xff] << 8 |
          this.INVERSE_S_BOX[state0 & 0xff];
      }

      // add round key
      state3 = (result3 ^ this.ROUND_KEYS[rKeyIndex--]);
      state2 = (result2 ^ this.ROUND_KEYS[rKeyIndex--]);
      state1 = (result1 ^ this.ROUND_KEYS[rKeyIndex--]);
      state0 = (result0 ^ this.ROUND_KEYS[rKeyIndex--]);

      if (i !== 0 && i !== rounds) {
        // inv mix column
        state0 = this.invMixColumns(state0);
        state1 = this.invMixColumns(state1);
        state2 = this.invMixColumns(state2);
        state3 = this.invMixColumns(state3);
      }
    }
    return [
      state0 >>> 0,
      state1 >>> 0,
      state2 >>> 0,
      state3 >>> 0,
    ];
  }

  mixColumns(state: number) {
    return ( 
      this.MC_2[state >>> 24] ^
      this.MC_3[state >>> 16 & 0xff] ^
      state >>> 8 & 0xff ^
      state >>> 0 & 0xff
    ) << 24 | ( 
      state >>> 24 ^
      this.MC_2[state >>> 16 & 0xff] ^
      this.MC_3[state >>> 8 & 0xff] ^
      state >>> 0 & 0xff
    ) << 16 | ( 
      state >>> 24 ^
      state >>> 16 & 0xff ^
      this.MC_2[state >>> 8 & 0xff] ^
      this.MC_3[state >>> 0 & 0xff]
    ) << 8 | ( 
      this.MC_3[state >>> 24] ^
      state >>> 16 & 0xff ^
      state >>> 8 & 0xff ^
      this.MC_2[state >>> 0 & 0xff]
    );
  }

  /**
   * DECRYPTION CORE METHODS
   */

  invMixColumns(state: number) {
    return ( 
      this.MC_14[state >>> 24] ^
      this.MC_11[state >>> 16 & 0xff] ^
      this.MC_13[state >>> 8 & 0xff] ^
      this.MC_9[state >>> 0 & 0xff]
    ) << 24 | ( 
      this.MC_9[state >>> 24] ^
      this.MC_14[state >>> 16 & 0xff] ^
      this.MC_11[state >>> 8 & 0xff] ^
      this.MC_13[state >>> 0 & 0xff]
    ) << 16 | ( 
      this.MC_13[state >>> 24] ^
      this.MC_9[state >>> 16 & 0xff] ^
      this.MC_14[state >>> 8 & 0xff] ^
      this.MC_11[state >>> 0 & 0xff]
    ) << 8 | ( 
      this.MC_11[state >>> 24] ^
      this.MC_13[state >>> 16 & 0xff] ^
      this.MC_9[state >>> 8 & 0xff] ^
      this.MC_14[state >>> 0 & 0xff]
    );
  }
}