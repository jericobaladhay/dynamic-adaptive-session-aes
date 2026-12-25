import { Logger } from "../utils";

const log = new Logger();

// Precomputed Tables
export const BP_1 = [0, 4, 8, 12, 64, 68, 72, 76, 1, 5, 9, 13, 65, 69, 73, 77, 2, 6, 10, 14, 66, 70, 74, 78, 3, 7, 11, 15, 67, 71, 75, 79, 16, 20, 24, 28, 80, 84, 88, 92, 17, 21, 25, 29, 81, 85, 89, 93, 18, 22, 26, 30, 82, 86, 90, 94, 19, 23, 27, 31, 83, 87, 91, 95, 128, 132, 136, 140, 192, 196, 200, 204, 129, 133, 137, 141, 193, 197, 201, 205, 130, 134, 138, 142, 194, 198, 202, 206, 131, 135, 139, 143, 195, 199, 203, 207, 144, 148, 152, 156, 208, 212, 216, 220, 145, 149, 153, 157, 209, 213, 217, 221, 146, 150, 154, 158, 210, 214, 218, 222, 147, 151, 155, 159, 211, 215, 219, 223, 32, 36, 40, 44, 96, 100, 104, 108, 33, 37, 41, 45, 97, 101, 105, 109, 34, 38, 42, 46, 98, 102, 106, 110, 35, 39, 43, 47, 99, 103, 107, 111, 48, 52, 56, 60, 112, 116, 120, 124, 49, 53, 57, 61, 113, 117, 121, 125, 50, 54, 58, 62, 114, 118, 122, 126, 51, 55, 59, 63, 115, 119, 123, 127, 160, 164, 168, 172, 224, 228, 232, 236, 161, 165, 169, 173, 225, 229, 233, 237, 162, 166, 170, 174, 226, 230, 234, 238, 163, 167, 171, 175, 227, 231, 235, 239, 176, 180, 184, 188, 240, 244, 248, 252, 177, 181, 185, 189, 241, 245, 249, 253, 178, 182, 186, 190, 242, 246, 250, 254, 179, 183, 187, 191, 243, 247, 251, 255];

export const BP_2 = [0, 2, 4, 6, 128, 130, 132, 134, 64, 66, 68, 70, 192, 194, 196, 198, 8, 10, 12, 14, 136, 138, 140, 142, 72, 74, 76, 78, 200, 202, 204, 206, 32, 34, 36, 38, 160, 162, 164, 166, 96, 98, 100, 102, 224, 226, 228, 230, 40, 42, 44, 46, 168, 170, 172, 174, 104, 106, 108, 110, 232, 234, 236, 238, 1, 3, 5, 7, 129, 131, 133, 135, 65, 67, 69, 71, 193, 195, 197, 199, 9, 11, 13, 15, 137, 139, 141, 143, 73, 75, 77, 79, 201, 203, 205, 207, 33, 35, 37, 39, 161, 163, 165, 167, 97, 99, 101, 103, 225, 227, 229, 231, 41, 43, 45, 47, 169, 171, 173, 175, 105, 107, 109, 111, 233, 235, 237, 239, 16, 18, 20, 22, 144, 146, 148, 150, 80, 82, 84, 86, 208, 210, 212, 214, 24, 26, 28, 30, 152, 154, 156, 158, 88, 90, 92, 94, 216, 218, 220, 222, 48, 50, 52, 54, 176, 178, 180, 182, 112, 114, 116, 118, 240, 242, 244, 246, 56, 58, 60, 62, 184, 186, 188, 190, 120, 122, 124, 126, 248, 250, 252, 254, 17, 19, 21, 23, 145, 147, 149, 151, 81, 83, 85, 87, 209, 211, 213, 215, 25, 27, 29, 31, 153, 155, 157, 159, 89, 91, 93, 95, 217, 219, 221, 223, 49, 51, 53, 55, 177, 179, 181, 183, 113, 115, 117, 119, 241, 243, 245, 247, 57, 59, 61, 63, 185, 187, 189, 191, 121, 123, 125, 127, 249, 251, 253, 255];

export const BP_3 = [0, 1, 128, 129, 64, 65, 192, 193, 32, 33, 160, 161, 96, 97, 224, 225, 8, 9, 136, 137, 72, 73, 200, 201, 40, 41, 168, 169, 104, 105, 232, 233, 2, 3, 130, 131, 66, 67, 194, 195, 34, 35, 162, 163, 98, 99, 226, 227, 10, 11, 138, 139, 74, 75, 202, 203, 42, 43, 170, 171, 106, 107, 234, 235, 16, 17, 144, 145, 80, 81, 208, 209, 48, 49, 176, 177, 112, 113, 240, 241, 24, 25, 152, 153, 88, 89, 216, 217, 56, 57, 184, 185, 120, 121, 248, 249, 18, 19, 146, 147, 82, 83, 210, 211, 50, 51, 178, 179, 114, 115, 242, 243, 26, 27, 154, 155, 90, 91, 218, 219, 58, 59, 186, 187, 122, 123, 250, 251, 4, 5, 132, 133, 68, 69, 196, 197, 36, 37, 164, 165, 100, 101, 228, 229, 12, 13, 140, 141, 76, 77, 204, 205, 44, 45, 172, 173, 108, 109, 236, 237, 6, 7, 134, 135, 70, 71, 198, 199, 38, 39, 166, 167, 102, 103, 230, 231, 14, 15, 142, 143, 78, 79, 206, 207, 46, 47, 174, 175, 110, 111, 238, 239, 20, 21, 148, 149, 84, 85, 212, 213, 52, 53, 180, 181, 116, 117, 244, 245, 28, 29, 156, 157, 92, 93, 220, 221, 60, 61, 188, 189, 124, 125, 252, 253, 22, 23, 150, 151, 86, 87, 214, 215, 54, 55, 182, 183, 118, 119, 246, 247, 30, 31, 158, 159, 94, 95, 222, 223, 62, 63, 190, 191, 126, 127, 254, 255];

export const BP_4 = [0, 64, 8, 72, 4, 68, 12, 76, 16, 80, 24, 88, 20, 84, 28, 92, 128, 192, 136, 200, 132, 196, 140, 204, 144, 208, 152, 216, 148, 212, 156, 220, 1, 65, 9, 73, 5, 69, 13, 77, 17, 81, 25, 89, 21, 85, 29, 93, 129, 193, 137, 201, 133, 197, 141, 205, 145, 209, 153, 217, 149, 213, 157, 221, 32, 96, 40, 104, 36, 100, 44, 108, 48, 112, 56, 120, 52, 116, 60, 124, 160, 224, 168, 232, 164, 228, 172, 236, 176, 240, 184, 248, 180, 244, 188, 252, 33, 97, 41, 105, 37, 101, 45, 109, 49, 113, 57, 121, 53, 117, 61, 125, 161, 225, 169, 233, 165, 229, 173, 237, 177, 241, 185, 249, 181, 245, 189, 253, 2, 66, 10, 74, 6, 70, 14, 78, 18, 82, 26, 90, 22, 86, 30, 94, 130, 194, 138, 202, 134, 198, 142, 206, 146, 210, 154, 218, 150, 214, 158, 222, 3, 67, 11, 75, 7, 71, 15, 79, 19, 83, 27, 91, 23, 87, 31, 95, 131, 195, 139, 203, 135, 199, 143, 207, 147, 211, 155, 219, 151, 215, 159, 223, 34, 98, 42, 106, 38, 102, 46, 110, 50, 114, 58, 122, 54, 118, 62, 126, 162, 226, 170, 234, 166, 230, 174, 238, 178, 242, 186, 250, 182, 246, 190, 254, 35, 99, 43, 107, 39, 103, 47, 111, 51, 115, 59, 123, 55, 119, 63, 127, 163, 227, 171, 235, 167, 231, 175, 239, 179, 243, 187, 251, 183, 247, 191, 255];

// INVERSE
export const I_BP_1 = [0, 8, 16, 24, 1, 9, 17, 25, 2, 10, 18, 26, 3, 11, 19, 27, 32, 40, 48, 56, 33, 41, 49, 57, 34, 42, 50, 58, 35, 43, 51, 59, 128, 136, 144, 152, 129, 137, 145, 153, 130, 138, 146, 154, 131, 139, 147, 155, 160, 168, 176, 184, 161, 169, 177, 185, 162, 170, 178, 186, 163, 171, 179, 187, 4, 12, 20, 28, 5, 13, 21, 29, 6, 14, 22, 30, 7, 15, 23, 31, 36, 44, 52, 60, 37, 45, 53, 61, 38, 46, 54, 62, 39, 47, 55, 63, 132, 140, 148, 156, 133, 141, 149, 157, 134, 142, 150, 158, 135, 143, 151, 159, 164, 172, 180, 188, 165, 173, 181, 189, 166, 174, 182, 190, 167, 175, 183, 191, 64, 72, 80, 88, 65, 73, 81, 89, 66, 74, 82, 90, 67, 75, 83, 91, 96, 104, 112, 120, 97, 105, 113, 121, 98, 106, 114, 122, 99, 107, 115, 123, 192, 200, 208, 216, 193, 201, 209, 217, 194, 202, 210, 218, 195, 203, 211, 219, 224, 232, 240, 248, 225, 233, 241, 249, 226, 234, 242, 250, 227, 235, 243, 251, 68, 76, 84, 92, 69, 77, 85, 93, 70, 78, 86, 94, 71, 79, 87, 95, 100, 108, 116, 124, 101, 109, 117, 125, 102, 110, 118, 126, 103, 111, 119, 127, 196, 204, 212, 220, 197, 205, 213, 221, 198, 206, 214, 222, 199, 207, 215, 223, 228, 236, 244, 252, 229, 237, 245, 253, 230, 238, 246, 254, 231, 239, 247, 255];

export const I_BP_2 = [0, 64, 1, 65, 2, 66, 3, 67, 16, 80, 17, 81, 18, 82, 19, 83, 128, 192, 129, 193, 130, 194, 131, 195, 144, 208, 145, 209, 146, 210, 147, 211, 32, 96, 33, 97, 34, 98, 35, 99, 48, 112, 49, 113, 50, 114, 51, 115, 160, 224, 161, 225, 162, 226, 163, 227, 176, 240, 177, 241, 178, 242, 179, 243, 8, 72, 9, 73, 10, 74, 11, 75, 24, 88, 25, 89, 26, 90, 27, 91, 136, 200, 137, 201, 138, 202, 139, 203, 152, 216, 153, 217, 154, 218, 155, 219, 40, 104, 41, 105, 42, 106, 43, 107, 56, 120, 57, 121, 58, 122, 59, 123, 168, 232, 169, 233, 170, 234, 171, 235, 184, 248, 185, 249, 186, 250, 187, 251, 4, 68, 5, 69, 6, 70, 7, 71, 20, 84, 21, 85, 22, 86, 23, 87, 132, 196, 133, 197, 134, 198, 135, 199, 148, 212, 149, 213, 150, 214, 151, 215, 36, 100, 37, 101, 38, 102, 39, 103, 52, 116, 53, 117, 54, 118, 55, 119, 164, 228, 165, 229, 166, 230, 167, 231, 180, 244, 181, 245, 182, 246, 183, 247, 12, 76, 13, 77, 14, 78, 15, 79, 28, 92, 29, 93, 30, 94, 31, 95, 140, 204, 141, 205, 142, 206, 143, 207, 156, 220, 157, 221, 158, 222, 159, 223, 44, 108, 45, 109, 46, 110, 47, 111, 60, 124, 61, 125, 62, 126, 63, 127, 172, 236, 173, 237, 174, 238, 175, 239, 188, 252, 189, 253, 190, 254, 191, 255];

export const I_BP_3 = [0, 1, 32, 33, 128, 129, 160, 161, 16, 17, 48, 49, 144, 145, 176, 177, 64, 65, 96, 97, 192, 193, 224, 225, 80, 81, 112, 113, 208, 209, 240, 241, 8, 9, 40, 41, 136, 137, 168, 169, 24, 25, 56, 57, 152, 153, 184, 185, 72, 73, 104, 105, 200, 201, 232, 233, 88, 89, 120, 121, 216, 217, 248, 249, 4, 5, 36, 37, 132, 133, 164, 165, 20, 21, 52, 53, 148, 149, 180, 181, 68, 69, 100, 101, 196, 197, 228, 229, 84, 85, 116, 117, 212, 213, 244, 245, 12, 13, 44, 45, 140, 141, 172, 173, 28, 29, 60, 61, 156, 157, 188, 189, 76, 77, 108, 109, 204, 205, 236, 237, 92, 93, 124, 125, 220, 221, 252, 253, 2, 3, 34, 35, 130, 131, 162, 163, 18, 19, 50, 51, 146, 147, 178, 179, 66, 67, 98, 99, 194, 195, 226, 227, 82, 83, 114, 115, 210, 211, 242, 243, 10, 11, 42, 43, 138, 139, 170, 171, 26, 27, 58, 59, 154, 155, 186, 187, 74, 75, 106, 107, 202, 203, 234, 235, 90, 91, 122, 123, 218, 219, 250, 251, 6, 7, 38, 39, 134, 135, 166, 167, 22, 23, 54, 55, 150, 151, 182, 183, 70, 71, 102, 103, 198, 199, 230, 231, 86, 87, 118, 119, 214, 215, 246, 247, 14, 15, 46, 47, 142, 143, 174, 175, 30, 31, 62, 63, 158, 159, 190, 191, 78, 79, 110, 111, 206, 207, 238, 239, 94, 95, 126, 127, 222, 223, 254, 255];

export const I_BP_4 = [0, 32, 128, 160, 4, 36, 132, 164, 2, 34, 130, 162, 6, 38, 134, 166, 8, 40, 136, 168, 12, 44, 140, 172, 10, 42, 138, 170, 14, 46, 142, 174, 64, 96, 192, 224, 68, 100, 196, 228, 66, 98, 194, 226, 70, 102, 198, 230, 72, 104, 200, 232, 76, 108, 204, 236, 74, 106, 202, 234, 78, 110, 206, 238, 1, 33, 129, 161, 5, 37, 133, 165, 3, 35, 131, 163, 7, 39, 135, 167, 9, 41, 137, 169, 13, 45, 141, 173, 11, 43, 139, 171, 15, 47, 143, 175, 65, 97, 193, 225, 69, 101, 197, 229, 67, 99, 195, 227, 71, 103, 199, 231, 73, 105, 201, 233, 77, 109, 205, 237, 75, 107, 203, 235, 79, 111, 207, 239, 16, 48, 144, 176, 20, 52, 148, 180, 18, 50, 146, 178, 22, 54, 150, 182, 24, 56, 152, 184, 28, 60, 156, 188, 26, 58, 154, 186, 30, 62, 158, 190, 80, 112, 208, 240, 84, 116, 212, 244, 82, 114, 210, 242, 86, 118, 214, 246, 88, 120, 216, 248, 92, 124, 220, 252, 90, 122, 218, 250, 94, 126, 222, 254, 17, 49, 145, 177, 21, 53, 149, 181, 19, 51, 147, 179, 23, 55, 151, 183, 25, 57, 153, 185, 29, 61, 157, 189, 27, 59, 155, 187, 31, 63, 159, 191, 81, 113, 209, 241, 85, 117, 213, 245, 83, 115, 211, 243, 87, 119, 215, 247, 89, 121, 217, 249, 93, 125, 221, 253, 91, 123, 219, 251, 95, 127, 223, 255];

// UTILITY Functions
export function toHex(num: number | number[], separator = ' ') {
  if (typeof num === 'object' && Array.isArray(num) && typeof num[0] === 'number') {
      const str: string[] = [];
      num.map((element: number) => {
          str.push(element.toString(16).padStart(2, '0'));
      });
      return str.join(separator);
  }
  return num.toString(16).padStart(2, '0');
}

export const fromHex = (input: string): number[] => {
  const result: number[] = [];
  for (let i = 0; i < input.length; i += 2) {
    const character = `${input[i] ?? '0'}${input[i + 1] ?? '0'}`;
    result.push(parseInt(character, 16));
  }
  return result;
}
export class Buffer {
  public static from(input: string, encoding: 'hex' | 'utf8' = 'hex'): number[] {
    if (encoding === 'hex') {
      return fromHex(input);
    }
    return [];
  }
}

// Original and long method of Bit Permutation
const bitPermutation = (state: number[]): number[] => {
  const permutationTable = [
    [1, 5, 0, 2, 6, 7, 3, 4],
    [5, 4, 2, 0, 3, 6, 7, 1],
    [6, 5, 4, 1, 3, 0, 2, 7],
    [3, 7, 1, 4, 6, 5, 0, 2],
  ];
  for (let i = 0; i < state.length; i += 4) {
    const beforePermute: string[][] = [];
    beforePermute[0] = (state[i]).toString(2).padStart(8, '0').split('');
    beforePermute[1] = (state[i + 1]).toString(2).padStart(8, '0').split('');
    beforePermute[2] = (state[i + 2]).toString(2).padStart(8, '0').split('');
    beforePermute[3] = (state[i + 3]).toString(2).padStart(8, '0').split('');

    state[i] = parseInt([
      beforePermute[0][permutationTable[0][0]],
      beforePermute[0][permutationTable[0][1]],
      beforePermute[0][permutationTable[0][2]],
      beforePermute[0][permutationTable[0][3]],
      beforePermute[0][permutationTable[0][4]],
      beforePermute[0][permutationTable[0][5]],
      beforePermute[0][permutationTable[0][6]],
      beforePermute[0][permutationTable[0][7]],
    ].join(''), 2);

    state[i + 1] = parseInt([
      beforePermute[1][permutationTable[1][0]],
      beforePermute[1][permutationTable[1][1]],
      beforePermute[1][permutationTable[1][2]],
      beforePermute[1][permutationTable[1][3]],
      beforePermute[1][permutationTable[1][4]],
      beforePermute[1][permutationTable[1][5]],
      beforePermute[1][permutationTable[1][6]],
      beforePermute[1][permutationTable[1][7]],
    ].join(''), 2);

    state[i + 2] = parseInt([
      beforePermute[2][permutationTable[2][0]],
      beforePermute[2][permutationTable[2][1]],
      beforePermute[2][permutationTable[2][2]],
      beforePermute[2][permutationTable[2][3]],
      beforePermute[2][permutationTable[2][4]],
      beforePermute[2][permutationTable[2][5]],
      beforePermute[2][permutationTable[2][6]],
      beforePermute[2][permutationTable[2][7]],
    ].join(''), 2);

    state[i + 3] = parseInt([
      beforePermute[3][permutationTable[3][0]],
      beforePermute[3][permutationTable[3][1]],
      beforePermute[3][permutationTable[3][2]],
      beforePermute[3][permutationTable[3][3]],
      beforePermute[3][permutationTable[3][4]],
      beforePermute[3][permutationTable[3][5]],
      beforePermute[3][permutationTable[3][6]],
      beforePermute[3][permutationTable[3][7]],
    ].join(''), 2);
    log.debug(
      state[i].toString(16),
      state[i + 1].toString(16),
      state[i + 2].toString(16),
      state[i + 3].toString(16),
    )
  }
  return state;
}

// Original and long method of Inverse Bit Permutation
const invBitPermutation = (state: number[]): number[] => {
  const invPermutationTable = [
    [2, 0, 3, 6, 7, 1, 4, 5],
    [3, 7, 2, 4, 1, 0, 5, 6],
    [5, 3, 6, 4, 2, 1, 0, 7],
    [6, 2, 7, 0, 3, 5, 4, 1],
  ];
  for (let i = 0; i < state.length; i += 4) {
    const beforePermute: string[][] = [];
    beforePermute[0] = (state[i]).toString(2).padStart(8, '0').split('');
    beforePermute[1] = (state[i + 1]).toString(2).padStart(8, '0').split('');
    beforePermute[2] = (state[i + 2]).toString(2).padStart(8, '0').split('');
    beforePermute[3] = (state[i + 3]).toString(2).padStart(8, '0').split('');

    state[i] = parseInt([
      beforePermute[0][invPermutationTable[0][0]],
      beforePermute[0][invPermutationTable[0][1]],
      beforePermute[0][invPermutationTable[0][2]],
      beforePermute[0][invPermutationTable[0][3]],
      beforePermute[0][invPermutationTable[0][4]],
      beforePermute[0][invPermutationTable[0][5]],
      beforePermute[0][invPermutationTable[0][6]],
      beforePermute[0][invPermutationTable[0][7]],
    ].join(''), 2);

    state[i + 1] = parseInt([
      beforePermute[1][invPermutationTable[1][0]],
      beforePermute[1][invPermutationTable[1][1]],
      beforePermute[1][invPermutationTable[1][2]],
      beforePermute[1][invPermutationTable[1][3]],
      beforePermute[1][invPermutationTable[1][4]],
      beforePermute[1][invPermutationTable[1][5]],
      beforePermute[1][invPermutationTable[1][6]],
      beforePermute[1][invPermutationTable[1][7]],
    ].join(''), 2);

    state[i + 2] = parseInt([
      beforePermute[2][invPermutationTable[2][0]],
      beforePermute[2][invPermutationTable[2][1]],
      beforePermute[2][invPermutationTable[2][2]],
      beforePermute[2][invPermutationTable[2][3]],
      beforePermute[2][invPermutationTable[2][4]],
      beforePermute[2][invPermutationTable[2][5]],
      beforePermute[2][invPermutationTable[2][6]],
      beforePermute[2][invPermutationTable[2][7]],
    ].join(''), 2);

    state[i + 3] = parseInt([
      beforePermute[3][invPermutationTable[3][0]],
      beforePermute[3][invPermutationTable[3][1]],
      beforePermute[3][invPermutationTable[3][2]],
      beforePermute[3][invPermutationTable[3][3]],
      beforePermute[3][invPermutationTable[3][4]],
      beforePermute[3][invPermutationTable[3][5]],
      beforePermute[3][invPermutationTable[3][6]],
      beforePermute[3][invPermutationTable[3][7]],
    ].join(''), 2);
  }
  return state;
}

// Bit Permutation used in Custom AES
const bitPermutationV2 = (state: number[]) => {
  const result: number[] = [];
  for (let i = 0; i < state.length; i += 4) {
    log.debug(
      state[i].toString(16),
      state[i + 1].toString(16),
      state[i + 2].toString(16),
      state[i + 3].toString(16),
    );
    result[i] = BP_1[state[i] ^ state[i + 1]];
    result[i + 1] = BP_2[state[i + 1] ^ state[i + 2]];
    result[i + 2] = BP_3[state[i + 2] ^ state[i + 3]];
    result[i + 3] = BP_4[state[i + 3] ^ result[i]];
    // log.debug(
    //   result[i].toString(16),
    //   result[i + 1].toString(16),
    //   result[i + 2].toString(16),
    //   result[i + 3].toString(16),
    // );
  }
  return result;
}

// Inverse Bit Permutation used in Custom AES
const invBitPermutationV2 = (state: number[]) => {
  const result: number[] = [];
  for (let i = 0; i < state.length; i += 4) {
    log.debug(
      state[i].toString(16),
      state[i + 1].toString(16),
      state[i + 2].toString(16),
      state[i + 3].toString(16),
    );
    result[i + 3] = I_BP_4[state[i + 3]] ^ state[i];
    result[i + 2] = I_BP_3[state[i + 2]] ^ result[i + 3];
    result[i + 1] = I_BP_2[state[i + 1]] ^ result[i + 2];
    result[i] = I_BP_1[state[i]] ^ result[i + 1];
    // log.debug(
    //   result[i].toString(16),
    //   result[i + 1].toString(16),
    //   result[i + 2].toString(16),
    //   result[i + 3].toString(16),
    // );
  }
  return result;
}

log.debug('Before Bit Permutation');
const bitPermuted = bitPermutationV2(Buffer.from('2b7e1516', 'hex'));
const bitPermuted1 = bitPermutationV2(Buffer.from('28aed2a6', 'hex'));
const bitPermuted2 = bitPermutationV2(Buffer.from('abf71588', 'hex'));
const bitPermuted3 = bitPermutationV2(Buffer.from('09cf4f3c', 'hex'));
log.debug('after Bit Permutation');
log.debug(toHex(bitPermuted));
log.debug(toHex(bitPermuted1));
log.debug(toHex(bitPermuted2));
log.debug(toHex(bitPermuted3));

log.debug('----------------------------');
log.debug('Before Inverse Bit Permutation');
const invBitPermuted = invBitPermutationV2(bitPermuted);
const invBitPermuted1 = invBitPermutationV2(bitPermuted1);
const invBitPermuted2 = invBitPermutationV2(bitPermuted2);
const invBitPermuted3 = invBitPermutationV2(bitPermuted3);
log.debug('after Inverse Bit Permutation');
log.debug(toHex(invBitPermuted));
log.debug(toHex(invBitPermuted1));
log.debug(toHex(invBitPermuted2));
log.debug(toHex(invBitPermuted3));
