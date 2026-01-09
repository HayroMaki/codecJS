
import { BitReader, BitWriter } from './bitstream';
import { fold, unfold, VLC_TABLE } from './vlc';

export const MAGIC_GRAY = 0xD1FF;
export const MAGIC_RGB = 0xD3FF;

export interface ImgDif {
    width: number;
    height: number;
    layers: number;
    data: Uint8Array; // Raw pixel data (uncompressed/reconstructed)
    diff: Uint8Array; // Differential data (for visualization)
    magic: number;
}

export function encode(img: ImgDif): Uint8Array {
    const writer = new BitWriter();

    // 1. Magic Number
    writer.writeBits(img.magic, 16);

    // 2. Dimensions
    writer.writeBits(img.width, 16);
    writer.writeBits(img.height, 16);

    // 3. Quantizer Info (Fixed)
    writer.writeBits(0x04, 8);
    writer.writeBits(0x01, 8);
    writer.writeBits(0x02, 8);
    writer.writeBits(0x04, 8);
    writer.writeBits(0x08, 8);

    // 4. Pixels
    const numPixels = img.width * img.height;
    const preds = new Uint8Array(3); // Up to 3 layers
    
    // First pixel
    for (let k = 0; k < img.layers; k++) {
        const p = Math.floor(img.data[k] / 2);
        writer.writeBits(p, 8);
        preds[k] = p;
        img.diff[k] = 128;
    }

    // Loop
    for (let i = 1; i < numPixels; i++) {
        for (let k = 0; k < img.layers; k++) {
            const raw = img.data[i * img.layers + k];
            const reduced = Math.floor(raw / 2);

            const diff = reduced - preds[k];
            const folded = fold(diff);

            // VLC
            let codeWritten = false;
            for (const rule of VLC_TABLE) {
                if (folded >= rule.min_val && folded <= rule.max_val) {
                    writer.writeBits(rule.prefix_val, rule.prefix_len);
                    const valToCode = folded - rule.offset;
                    writer.writeBits(valToCode, rule.len_bits);
                    codeWritten = true;
                    break;
                }
            }

            if (!codeWritten) {
                console.error(`Encoding error: value ${folded} out of bounds`);
            }

            // Update diff for visual feedback
            img.diff[i * img.layers + k] = (diff + 128) & 0xFF;
            
            // Update predictor
            preds[k] = reduced;
        }
    }

    return writer.getBuffer();
}

export function decode(buffer: Uint8Array): ImgDif | null {
    const reader = new BitReader(buffer);

    // 1. Magic
    const magic = reader.readBits(16);
    if (magic === null) return null;

    let layers = 0;
    if (magic === MAGIC_GRAY) layers = 1;
    else if (magic === MAGIC_RGB) layers = 3;
    else return null;

    // 2. Dimensions
    const width = reader.readBits(16);
    const height = reader.readBits(16);
    if (width === null || height === null) return null;

    // 3. Quantizer (skip 5 bytes)
    for (let i = 0; i < 5; i++) reader.readByte();

    const size = width * height * layers;
    const data = new Uint8Array(size);
    const diffArr = new Uint8Array(size);

    const preds = new Uint8Array(3);

    // 4. First Pixel
    for (let k = 0; k < layers; k++) {
        const val = reader.readByte();
        if (val === null) return null;
        preds[k] = val;
        data[k] = val * 2;
        diffArr[k] = 128;
    }

    // 5. Loop
    const numPixels = width * height;
    for (let i = 1; i < numPixels; i++) {
        for (let k = 0; k < layers; k++) {
            // Decode prefix
            // 0 -> rule 0
            // 10 -> rule 1
            // 110 -> rule 2
            // 111 -> rule 3
            
            let ruleIdx = 0;
            let b = reader.readBit();
            if (b === null) return null;
            
            if (b === 1) {
                b = reader.readBit();
                if (b === null) return null;
                if (b === 0) {
                    ruleIdx = 1;
                } else {
                    b = reader.readBit();
                    if (b === null) return null;
                    if (b === 0) {
                        ruleIdx = 2;
                    } else {
                        ruleIdx = 3;
                    }
                }
            }

            const rule = VLC_TABLE[ruleIdx];
            const valRead = reader.readBits(rule.len_bits);
            if (valRead === null) return null;

            const folded = valRead + rule.offset;
            const diff = unfold(folded);

            const pred = preds[k];
            let current = pred + diff;

            // Clamp
            if (current < 0) current = 0;
            if (current > 127) current = 127;

            preds[k] = current;

            data[i * layers + k] = current * 2;
            diffArr[i * layers + k] = (diff + 128) & 0xFF;
        }
    }

    return {
        width,
        height,
        layers,
        magic,
        data,
        diff: diffArr
    };
}
