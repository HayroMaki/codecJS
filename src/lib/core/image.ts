
import { MAGIC_GRAY, MAGIC_RGB, type ImgDif } from './codec';

export function imageDataToImgDif(imageData: ImageData): ImgDif {
    const { width, height, data } = imageData;
    const isRGB = true; // For simplicity in browser, we treat everything as RGB first, or we check saturation.
    // Actually, let's detect if it's grayscale.
    
    let isGray = true;
    for (let i = 0; i < data.length; i += 4) {
        if (data[i] !== data[i + 1] || data[i] !== data[i + 2]) {
            isGray = false;
            break;
        }
    }

    const layers = isGray ? 1 : 3;
    const magic = isGray ? MAGIC_GRAY : MAGIC_RGB;
    const rawSize = width * height * layers;
    const rawData = new Uint8Array(rawSize);

    for (let i = 0; i < width * height; i++) {
        if (isGray) {
            rawData[i] = data[i * 4]; // R channel
        } else {
            rawData[i * 3] = data[i * 4];     // R
            rawData[i * 3 + 1] = data[i * 4 + 1]; // G
            rawData[i * 3 + 2] = data[i * 4 + 2]; // B
        }
    }

    return {
        width,
        height,
        layers,
        magic,
        data: rawData,
        diff: new Uint8Array(rawSize)
    };
}

export function imgDifToImageData(img: ImgDif): ImageData {
    const { width, height, layers, data } = img;
    const rgba = new Uint8ClampedArray(width * height * 4);

    for (let i = 0; i < width * height; i++) {
        if (layers === 1) {
            const val = data[i];
            rgba[i * 4] = val;
            rgba[i * 4 + 1] = val;
            rgba[i * 4 + 2] = val;
            rgba[i * 4 + 3] = 255;
        } else {
            rgba[i * 4] = data[i * 3];
            rgba[i * 4 + 1] = data[i * 3 + 1];
            rgba[i * 4 + 2] = data[i * 3 + 2];
            rgba[i * 4 + 3] = 255;
        }
    }

    return new ImageData(rgba, width, height);
}

export function imgDifDiffToImageData(img: ImgDif): ImageData {
    const { width, height, layers, diff } = img;
    const rgba = new Uint8ClampedArray(width * height * 4);

    for (let i = 0; i < width * height; i++) {
        if (layers === 1) {
            const val = diff[i];
            rgba[i * 4] = val;
            rgba[i * 4 + 1] = val;
            rgba[i * 4 + 2] = val;
            rgba[i * 4 + 3] = 255;
        } else {
            rgba[i * 4] = diff[i * 3];
            rgba[i * 4 + 1] = diff[i * 3 + 1];
            rgba[i * 4 + 2] = diff[i * 3 + 2];
            rgba[i * 4 + 3] = 255;
        }
    }

    return new ImageData(rgba, width, height);
}
