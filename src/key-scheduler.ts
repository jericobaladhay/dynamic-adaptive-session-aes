import { S_BOX } from "./constants/s-box";

const RCON = [0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36];
const BYTE = 8;

export class KeyScheduler {
  /**
   * Constants
   */
  private VALID_KEY_LENGTHS = [128, 192, 256];
  private DEFAULT_ROUNDS: Record<string, number> = { 
    '128': 10, 
    '192': 12, 
    '256': 14 
  };
  private INIT_WORD_COUNTS: Record<string, number> = {
    '128': 4,
    '192': 6,
    '256': 8,
  };

  /**
   * expand - expands a key with custom number of rounds
   * @param key - the key to expand
   * @param customRounds - optional custom number of rounds for DASE
   * @returns number[]
   */
  expand(key: number[], customRounds?: number): number[] {
    const keyLen = key.length * BYTE;
    
    // validate key length
    this.checkKeyLength(keyLen);
    
    // Create new array for each expansion
    const WORDS: number[] = [];
    
    // Use custom rounds if provided, otherwise use default
    const rounds = customRounds ?? this.DEFAULT_ROUNDS[`${keyLen}`];
    const totalWords = (rounds + 1) * 4;
    const wordCount = keyLen / 32;
    
    console.log(`Custom KeyScheduler: Expanding ${keyLen}-bit key for ${rounds} rounds (${totalWords} words)`);
    
    // Validate that we have enough RCON values
    const maxRconNeeded = Math.ceil(totalWords / wordCount);
    if (maxRconNeeded > RCON.length) {
      throw new Error(`Not enough RCON values for ${rounds} rounds. Need ${maxRconNeeded}, have ${RCON.length}`);
    }
    
    // Create initial words from key
    for (let i = 0; i < wordCount; i++) {
      const index = i * 4;
      const int32 = this.to32Ints([
        key[index],
        key[index + 1],
        key[index + 2],
        key[index + 3],
      ]);
      WORDS.push(int32);
    }
    
    // Generate remaining words
    for (let i = wordCount; i < totalWords; i++) {
      let tmp = WORDS[i - 1];
      
      // Every wordCount words, apply transformation
      if (i % wordCount === 0) {
        // Rotate word
        tmp = (tmp << 8 | tmp >>> 24);
        
        // Byte substitution
        tmp = (
          (S_BOX[tmp >>> 24] << 24) |
          (S_BOX[(tmp >>> 16) & 0xff] << 16) |
          (S_BOX[(tmp >>> 8) & 0xff] << 8) |
          S_BOX[tmp & 0xff]
        );
        
        // XOR with round constant
        const rConIndex = (i / wordCount) | 0;
        tmp = (tmp ^ (RCON[rConIndex] << 24));
        
      } else if (wordCount > this.INIT_WORD_COUNTS['192'] && i % wordCount === 4) {
        // Special case for 256-bit keys
        tmp = (
          (S_BOX[tmp >>> 24] << 24) |
          (S_BOX[(tmp >>> 16) & 0xff] << 16) |
          (S_BOX[(tmp >>> 8) & 0xff] << 8) |
          S_BOX[tmp & 0xff]
        );
      }
      
      // XOR with word from wordCount positions back
      WORDS[i] = (WORDS[i - wordCount] ^ tmp) >>> 0;
    }
    
    console.log(`Custom KeyScheduler: Generated ${WORDS.length} words for ${rounds} rounds`);
    
    // Verify we generated the correct number
    if (WORDS.length !== totalWords) {
      throw new Error(`Key expansion error: Expected ${totalWords} words, got ${WORDS.length}`);
    }
    
    return WORDS;
  }

  /**
   * checkKeyLength - checks if the key has a valid length
   * @param keyLen - the key length in bits
   */
  private checkKeyLength(keyLen: number) {
    if (this.VALID_KEY_LENGTHS.indexOf(keyLen) === -1) {
      throw new Error(`Invalid key length: ${keyLen} bits. Must be 128, 192, or 256 bits.`);
    }
  }

  /**
   * to32Ints - converts array of 4 bytes to 32-bit word
   * @param input - list of 4 bytes to convert to Int32
   * @returns number
   */
  private to32Ints(input: number[] = []): number {
    const int32 = 
      input[0] << 24 |
      input[1] << 16 |
      input[2] << 8 |
      input[3];
    return int32 >>> 0;
  }
}