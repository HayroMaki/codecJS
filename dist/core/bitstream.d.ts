export declare class BitWriter {
    private buffer;
    private currentByte;
    private bitCount;
    writeBit(bit: number): void;
    writeBits(val: number, n: number): void;
    flush(): void;
    getBuffer(): Uint8Array;
}
export declare class BitReader {
    private buffer;
    private byteIndex;
    private currentByte;
    private bitCount;
    constructor(buffer: Uint8Array);
    readBit(): number | null;
    readBits(n: number): number | null;
    readByte(): number | null;
}
