export class BitWriter {
    buffer = [];
    currentByte = 0;
    bitCount = 0;
    writeBit(bit) {
        this.currentByte = (this.currentByte << 1) | (bit & 1);
        this.bitCount++;
        if (this.bitCount === 8) {
            this.buffer.push(this.currentByte);
            this.currentByte = 0;
            this.bitCount = 0;
        }
    }
    writeBits(val, n) {
        for (let i = n - 1; i >= 0; i--) {
            this.writeBit((val >> i) & 1);
        }
    }
    flush() {
        if (this.bitCount > 0) {
            this.currentByte <<= (8 - this.bitCount);
            this.buffer.push(this.currentByte);
            this.currentByte = 0;
            this.bitCount = 0;
        }
    }
    getBuffer() {
        this.flush();
        return new Uint8Array(this.buffer);
    }
}
export class BitReader {
    buffer;
    byteIndex = 0;
    currentByte = 0;
    bitCount = 0; // Bits remaining in currentByte
    constructor(buffer) {
        this.buffer = buffer;
    }
    readBit() {
        if (this.bitCount === 0) {
            if (this.byteIndex >= this.buffer.length) {
                return null; // EOF
            }
            this.currentByte = this.buffer[this.byteIndex++];
            this.bitCount = 8;
        }
        const bit = (this.currentByte >> (this.bitCount - 1)) & 1;
        this.bitCount--;
        return bit;
    }
    readBits(n) {
        let val = 0;
        for (let i = 0; i < n; i++) {
            const bit = this.readBit();
            if (bit === null)
                return null;
            val = (val << 1) | bit;
        }
        return val;
    }
    readByte() {
        // If we are byte aligned, we can just read the next byte
        if (this.bitCount === 0) {
            if (this.byteIndex >= this.buffer.length)
                return null;
            return this.buffer[this.byteIndex++];
        }
        else {
            // Otherwise read 8 bits
            return this.readBits(8);
        }
    }
}
