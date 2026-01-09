
export interface VLC_Rule {
    min_val: number;
    max_val: number;
    len_bits: number;
    prefix_len: number;
    prefix_val: number;
    offset: number;
}

/*
 * Table VLC :
 * 0: [0, 1]     L=1b, P=0 (1b), Offset=0.   Code: 0 + val(1b)
 * 1: [2, 5]     L=2b, P=10 (2b), Offset=2.  Code: 10 + val(2b)
 * 2: [6, 21]    L=4b, P=110 (3b), Offset=6. Code: 110 + val(4b)
 * 3: [22, 255]  L=8b, P=111 (3b), Offset=22. Code: 111 + val(8b)
 */
export const VLC_TABLE: VLC_Rule[] = [
    { min_val: 0, max_val: 1, len_bits: 1, prefix_len: 1, prefix_val: 0b0, offset: 0 },
    { min_val: 2, max_val: 5, len_bits: 2, prefix_len: 2, prefix_val: 0b10, offset: 2 },
    { min_val: 6, max_val: 21, len_bits: 4, prefix_len: 3, prefix_val: 0b110, offset: 6 },
    { min_val: 22, max_val: 255, len_bits: 8, prefix_len: 3, prefix_val: 0b111, offset: 22 }
];

export function fold(diff: number): number {
    /* Si x < 0 : y = -2x - 1 */
    if (diff < 0) return -2 * diff - 1;
    /* Sinon (x >= 0) : y = 2x */
    return 2 * diff;
}

export function unfold(val: number): number {
    /* Inverse du repliement */
    // x = y/2
    let diff = Math.floor(val / 2);
    // Si (y%2 == 1) : x = -(y + 1)/2
    if (val % 2 === 1) {
        diff = -Math.floor((val + 1) / 2);
    }
    return diff;
}
