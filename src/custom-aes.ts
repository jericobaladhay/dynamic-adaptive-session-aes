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
import { KeyScheduler } from "./key-scheduler"
import { CipherDataType, CustomAESOptions } from './types/common';

const MathCeil = Math.ceil;

export class CustomAES {
  private BYTE = 8;
  // Default reduced rounds (your existing implementation)
  private DEFAULT_ROUNDS: Record<string, number> = {
    '128': 6,
    '192': 8,
    '256': 10,
  };
  // DASE adaptive rounds for AES-128
  private ADAPTIVE_ROUNDS: Record<string, number> = {
    'LOW': 6,
    'MEDIUM': 8,
    'HIGH': 10
  };
  private ROUND_KEYS: number[] = [];
  private ROUNDS = 0;
  private MODE: string;
  private BLOCK_SIZE: number = 16;
  private KEY_LEN: number = 0;
  private IV: number[] = [];
  private SESSION_TYPE?: 'LOW' | 'MEDIUM' | 'HIGH';
  private INVERSE_S_BOX = INVERSE_S_BOX;
  private MODES = MODES;
  private S_BOX = S_BOX;
  private BP_1 = BP_1;
  private BP_2 = BP_2;
  private BP_3 = BP_3;
  private BP_4 = BP_4;
  private I_BP_1 = I_BP_1;
  private I_BP_2 = I_BP_2;
  private I_BP_3 = I_BP_3;
  private I_BP_4 = I_BP_4;

  constructor(
    key: number[],
    iv: number[] | null = null,
    options: CustomAESOptions = {}
  ) {
    const defaultIV = [0, 0, 0, 0];
    const keyScheduler = new KeyScheduler();
    this.KEY_LEN = key.length * this.BYTE;
    
    // DASE: Dynamic Adaptive Session-Based round selection
    if (options.sessionType && this.KEY_LEN === 128) {
      // For DASE, we only adapt AES-128
      this.SESSION_TYPE = options.sessionType;
      this.ROUNDS = this.ADAPTIVE_ROUNDS[options.sessionType];
      console.log(`DASE Mode: Session Type = ${options.sessionType}, Rounds = ${this.ROUNDS}`);
    } else if (options.rounds) {
      // Manual round override
      this.ROUNDS = options.rounds;
      console.log(`Manual Mode: Rounds = ${this.ROUNDS}`);
    } else {
      // Default behavior
      this.ROUNDS = this.DEFAULT_ROUNDS[`${this.KEY_LEN}`];
      console.log(`Default Mode: Key Length = ${this.KEY_LEN}, Rounds = ${this.ROUNDS}`);
    }
    
    this.ROUND_KEYS = keyScheduler.expand(key, this.ROUNDS);
    this.MODE = options?.mode || MODES.CBC;
    this.IV = iv !== null ? this.blockTo32Ints(iv) : defaultIV;
  }

  // Getter to expose session type for testing
  public getSessionType(): string | undefined {
    return this.SESSION_TYPE;
  }

  public getRounds(): number {
    return this.ROUNDS;
  }

  // Rest of your existing code remains the same...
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

  encryptBlock(words: number[] | Uint32Array): number[] {
    // FIX: Use this.ROUNDS directly, NOT calculated from ROUND_KEYS
    const rounds = this.ROUNDS;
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
        // sub bytes, shift rows, bit permutation
        const bp1 = this.BP_1[this.S_BOX[state0 >>> 24] ^ this.S_BOX[state1 >>> 16 & 0xff]] << 24;
        result0 = (bp1 |
          this.BP_2[this.S_BOX[state1 >>> 16 & 0xff] ^ this.S_BOX[state2 >>> 8 & 0xff]] << 16 |
          this.BP_3[this.S_BOX[state2 >>> 8 & 0xff] ^ this.S_BOX[state3 >>> 0 & 0xff]] << 8 |
          this.BP_4[this.S_BOX[state3 >>> 0 & 0xff] ^ bp1 >>> 24]);

        const bp2 = this.BP_1[this.S_BOX[state1 >>> 24] ^ this.S_BOX[state2 >>> 16 & 0xff]] << 24;
        result1 = (bp2 |
          this.BP_2[this.S_BOX[state2 >>> 16 & 0xff] ^ this.S_BOX[state3 >>> 8 & 0xff]] << 16 |
          this.BP_3[this.S_BOX[state3 >>> 8 & 0xff] ^ this.S_BOX[state0 >>> 0 & 0xff]] << 8 |
          this.BP_4[this.S_BOX[state0 >>> 0 & 0xff] ^ bp2 >>> 24]);

        const bp3 = this.BP_1[this.S_BOX[state2 >>> 24] ^ this.S_BOX[state3 >>> 16 & 0xff]] << 24;
        result2 = (bp3 |
          this.BP_2[this.S_BOX[state3 >>> 16 & 0xff] ^ this.S_BOX[state0 >>> 8 & 0xff]] << 16 |
          this.BP_3[this.S_BOX[state0 >>> 8 & 0xff] ^ this.S_BOX[state1 >>> 0 & 0xff]] << 8 |
          this.BP_4[this.S_BOX[state1 >>> 0 & 0xff] ^ bp3 >>> 24]);

        const bp4 = this.BP_1[this.S_BOX[state3 >>> 24] ^ this.S_BOX[state0 >>> 16 & 0xff]] << 24;
        result3 = (bp4 |
          this.BP_2[this.S_BOX[state0 >>> 16 & 0xff] ^ this.S_BOX[state1 >>> 8 & 0xff]] << 16 |
          this.BP_3[this.S_BOX[state1 >>> 8 & 0xff] ^ this.S_BOX[state2 >>> 0 & 0xff]] << 8 |
          this.BP_4[this.S_BOX[state2 >>> 0 & 0xff] ^ bp4 >>> 24]);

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

  decryptBlock(cipherWords: number[] | Uint32Array) {
    // CRITICAL FIX: Use this.ROUNDS directly
    const rounds = this.ROUNDS;
    
    // FIX: Start from the correct position based on actual rounds used
    // Each round uses 4 keys, plus 4 for initial round
    let rKeyIndex = ((rounds + 1) * 4) - 1;
    
    // Validate we're not exceeding available keys
    if (rKeyIndex >= this.ROUND_KEYS.length) {
      console.error(`Invalid rKeyIndex: ${rKeyIndex}, ROUND_KEYS length: ${this.ROUND_KEYS.length}`);
      rKeyIndex = this.ROUND_KEYS.length - 1;
    }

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
        // initial round - just copy state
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
      state3 = (result3 ^ this.ROUND_KEYS[rKeyIndex--]) >>> 0;
      state2 = (result2 ^ this.ROUND_KEYS[rKeyIndex--]) >>> 0;
      state1 = (result1 ^ this.ROUND_KEYS[rKeyIndex--]) >>> 0;
      state0 = (result0 ^ this.ROUND_KEYS[rKeyIndex--]) >>> 0;

      if (i !== 0 && i !== rounds) {
        // inv bit permutation - this is the expensive part
        result3 = this.I_BP_4[state3 & 0xff] ^ state3 >>> 24;
        result3 |= (this.I_BP_3[state3 >>> 8 & 0xff] ^ result3) << 8;
        result3 |= (this.I_BP_2[state3 >>> 16 & 0xff] ^ result3 >> 8 & 0xff) << 16;
        result3 |= (this.I_BP_1[state3 >>> 24 & 0xff] ^ result3 >> 16 & 0xff) << 24;

        result2 = this.I_BP_4[state2 & 0xff] ^ state2 >>> 24;
        result2 |= (this.I_BP_3[state2 >>> 8 & 0xff] ^ result2) << 8;
        result2 |= (this.I_BP_2[state2 >>> 16 & 0xff] ^ result2 >> 8 & 0xff) << 16;
        result2 |= (this.I_BP_1[state2 >>> 24 & 0xff] ^ result2 >> 16 & 0xff) << 24;

        result1 = this.I_BP_4[state1 & 0xff] ^ state1 >>> 24;
        result1 |= (this.I_BP_3[state1 >>> 8 & 0xff] ^ result1) << 8;
        result1 |= (this.I_BP_2[state1 >>> 16 & 0xff] ^ result1 >> 8 & 0xff) << 16;
        result1 |= (this.I_BP_1[state1 >>> 24 & 0xff] ^ result1 >> 16 & 0xff) << 24;

        result0 = this.I_BP_4[state0 & 0xff] ^ state0 >>> 24;
        result0 |= (this.I_BP_3[state0 >>> 8 & 0xff] ^ result0) << 8;
        result0 |= (this.I_BP_2[state0 >>> 16 & 0xff] ^ result0 >> 8 & 0xff) << 16;
        result0 |= (this.I_BP_1[state0 >>> 24 & 0xff] ^ result0 >> 16 & 0xff) << 24;

        state3 = result3;
        state2 = result2;
        state1 = result1;
        state0 = result0;
      }
    }
    
    return [
      state0 >>> 0,
      state1 >>> 0,
      state2 >>> 0,
      state3 >>> 0,
    ];
  }

};