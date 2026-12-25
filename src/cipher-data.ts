import { WordByte } from "./constants/common";
import { CipherDataType, CipherEncoding } from "./types/common";

export type CipherJSON = { data: number[], byteLength: number };
export interface ICipherData {
  toString(format: CipherEncoding): string;
  buffer(): number[];
  toJSON(): CipherJSON;
}

export class CipherData implements ICipherData{
  public data: number[] = [];
  public byteLength = 0;
  private type = CipherDataType.ENCRYPT;

  constructor(data: number[], byteLength: number, type = CipherDataType.ENCRYPT) {
    this.data = data;
    this.byteLength = byteLength;
    this.type = type;
  }

  toString(format: string = CipherEncoding.UTF8): string {
    const decoder = new TextDecoder('utf-8');
    const buffer: string[] = [];
    let ctr = 0;
    const words = this.data.slice();
    const dataLen = words.length * WordByte; // word length * 4
    const padCount = (dataLen - this.byteLength); // get padding count
    const padStart = dataLen - padCount - 1; // get the start of the padding
    let encodingFunc = (input: number): string => input.toString();
    if (format === CipherEncoding.UTF8) {
      encodingFunc = (input: number) => decoder.decode(new Uint8Array([input]));
    } else if (format === CipherEncoding.HEX) {
      encodingFunc = (input: number) => input.toString(16).padStart(2, '0');
    }
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      // unpad for decryption
      if (this.type === CipherDataType.DECRYPT) {
        if (ctr <= padStart) buffer[ctr++] = encodingFunc(word >>> 24);
        if (ctr <= padStart) buffer[ctr++] = encodingFunc(word >>> 16 & 0xff);
        if (ctr <= padStart) buffer[ctr++] = encodingFunc(word >>> 8 & 0xff);
        if (ctr <= padStart) buffer[ctr++] = encodingFunc(word >>> 0 & 0xff);
        // as is for encryption
      } else {
        buffer[ctr++] = encodingFunc(word >>> 24);
        buffer[ctr++] = encodingFunc(word >>> 16 & 0xff);
        buffer[ctr++] = encodingFunc(word >>> 8 & 0xff);
        buffer[ctr++] = encodingFunc(word >>> 0 & 0xff);
      }
    }
    return buffer.join('');
  }

  buffer(): number[] {
    const buffer: number[] = [];
    let ctr = 0;
    const words = this.data.slice();
    const dataLen = words.length * WordByte; // word length * 4
    const padCount = (dataLen - this.byteLength); // get padding count
    const padStart = dataLen - padCount - 1; // get the start of the padding
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      // unpad for decryption
      if (this.type === CipherDataType.DECRYPT) {
        if (ctr <= padStart) buffer[ctr++] = word >>> 24;
        if (ctr <= padStart) buffer[ctr++] = word >>> 16 & 0xff;
        if (ctr <= padStart) buffer[ctr++] = word >>> 8 & 0xff;
        if (ctr <= padStart) buffer[ctr++] = word >>> 0 & 0xff;
        // as is for encryption
      } else {
        buffer[ctr++] = word >>> 24;
        buffer[ctr++] = word >>> 16 & 0xff;
        buffer[ctr++] = word >>> 8 & 0xff;
        buffer[ctr++] = word >>> 0 & 0xff;
      }
    }
    return buffer;
  }

  toJSON(): CipherJSON {
    return {
      data: this.buffer(),
      byteLength: this.byteLength,
    }
  }
}
