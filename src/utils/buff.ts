/**
 * fromHex - the same as `Buffer.from(input, 'hex')` of nodejs
 * @param input - string to convert byte array, must be in hex format.
 * @returns number[] - byte array
 * @example
 *    const hex = fromHex('2b7e151628aed2a6abf7158809cf4f3c');
 */
export const fromHex = (input: string): number[] => {
  const result: number[] = [];
  for (let i = 0; i < input.length; i += 2) {
    if (input[i] && input[i + 1]) {
      const character = `${input[i]}${input[i + 1]}`;
      result.push(parseInt(character, 16));
    }
  }
  return result;
};

/**
 * fromUtf8 - the same as `Buffer.from(input, 'utf-8')` of nodejs
 * @param input - string to convert to byte array, must be in utf-8 format
 * @returns number[] - byte array
 * @example
 *    const str = fromUtf8('some random text');
 */
export const fromUtf8 = (input: string): number[] => {
  const result: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    result.push(code);
  }
  return result;
}

/**
 * toUtf8 - the same as `Buffer.from(input, 'utf-8').toString()` of nodejs
 * @param input - byte array to convert to utf-8 string
 * @returns string
 * @example
 *    const str = toUtf8([65, 66, 67]);
 */
export const toUtf8 = (input: number[] | Uint8Array): string => {
  const decoder = new TextDecoder('utf-8');
  return decoder.decode(new Uint8Array([...input]));
}

/**
 * toHex - the same as `Buffer.from(input, 'hex').toString('hex')` of nodejs
 * @param input - byte array to convert to hex string
 * @returns string
 * @example
 *    const str = toHex([255, 1, 200]);
 */
export function toHex(num: number | number[], separator = ' '): string {
  if (typeof num === 'object' && Array.isArray(num) && typeof num[0] === 'number') {
      const str: string[] = [];
      num.map((element: number) => {
          str.push(element.toString(16).padStart(2, '0'));
      });
      return str.join(separator);
  }
  return num.toString(16).padStart(2, '0');
}
