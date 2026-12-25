import { MODES } from "../constants";

export interface CustomAESOptions {
  mode?: string;
  rounds?: number;
  sessionType?: 'LOW' | 'MEDIUM' | 'HIGH';
}
export type CipherText = {
  data: number[];
  byteLength: number;
  type: string;
};

export enum CipherDataType {
  ENCRYPT = 'encrypt',
  DECRYPT = 'decrypt'
}

export enum CipherEncoding {
  UTF8 = 'utf8',
  HEX = 'hex',
};


export type SessionContext = {
  securityLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  reason?: string;
};