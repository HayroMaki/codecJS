export declare const MAGIC_GRAY = 53759;
export declare const MAGIC_RGB = 54271;
export interface ImgDif {
    width: number;
    height: number;
    layers: number;
    data: Uint8Array;
    diff: Uint8Array;
    magic: number;
}
export declare function encode(img: ImgDif): Uint8Array;
export declare function decode(buffer: Uint8Array): ImgDif | null;
