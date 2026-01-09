export interface VLC_Rule {
    min_val: number;
    max_val: number;
    len_bits: number;
    prefix_len: number;
    prefix_val: number;
    offset: number;
}
export declare const VLC_TABLE: VLC_Rule[];
export declare function fold(diff: number): number;
export declare function unfold(val: number): number;
