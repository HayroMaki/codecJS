import CodecDemo from './components/CoDecDemo.svelte';
import { encode, decode, type ImgDif } from './core/codec';
import { imageDataToImgDif, imgDifToImageData, imgDifDiffToImageData } from './core/image';

export {
    CodecDemo,
    encode,
    decode,
    imageDataToImgDif,
    imgDifToImageData,
    imgDifDiffToImageData,
    type ImgDif
};
