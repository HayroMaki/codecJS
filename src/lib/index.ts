import CodecDemo from './components/CoDecDemo.svelte';
import CoDec from './components/CoDec.svelte';
import Histogram from './components/Histogram.svelte';
import { encode, decode, type ImgDif } from './core/codec';
import { imageDataToImgDif, imgDifToImageData, imgDifDiffToImageData } from './core/image';

export {
    CodecDemo,
    CoDec,
    Histogram,
    encode,
    decode,
    imageDataToImgDif,
    imgDifToImageData,
    imgDifDiffToImageData,
    type ImgDif
};
