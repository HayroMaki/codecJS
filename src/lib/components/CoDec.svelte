<script lang="ts">
    import { encode, decode } from '../core/codec';
    import { imageDataToImgDif, imgDifToImageData, imgDifDiffToImageData } from '../core/image';

    // State
    let isProcessing = false;
    let originalUrl: string | null = null;
    let diffUrl: string | null = null;
    let reconstructedUrl: string | null = null;
    
    let originalImageData: ImageData | null = null;
    let reconstructedImageData: ImageData | null = null;
    let diffImageData: ImageData | null = null;

    let stats = {
        originalSize: 0,
        compressedSize: 0,
        ratio: 0,
        time: 0
    };

    // Actions
    export async function processFile(file: File) {
        if (!file.type.startsWith('image/')) return;
        
        isProcessing = true;
        reset();
        
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.src = url;
        
        img.onload = async () => {
            originalUrl = url;
            
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, img.width, img.height);
            originalImageData = imageData;
            
            // Small yield to ensure UI updates if triggered immediately
            await new Promise(r => setTimeout(r, 50));

            const start = performance.now();
            const imgDif = imageDataToImgDif(imageData);
            const compressed = encode(imgDif);
            const end = performance.now();
            
            stats.originalSize = img.width * img.height * (imgDif.layers === 1 ? 1 : 3) + 16;
            stats.compressedSize = compressed.length;
            stats.ratio = (1 - (stats.compressedSize / stats.originalSize)) * 100;
            stats.time = end - start;
            
            const decoded = decode(compressed);
            if (decoded) {
                const reconData = imgDifToImageData(decoded);
                reconstructedImageData = reconData;
                reconstructedUrl = imageDataToUrl(reconData);
                
                const dData = imgDifDiffToImageData(decoded);
                diffImageData = dData;
                diffUrl = imageDataToUrl(dData);
            }
            isProcessing = false;
        };
    }

    export function reset() {
        originalUrl = null;
        diffUrl = null;
        reconstructedUrl = null;
        originalImageData = null;
        reconstructedImageData = null;
        diffImageData = null;
        stats = { originalSize: 0, compressedSize: 0, ratio: 0, time: 0 };
    }

    function imageDataToUrl(data: ImageData): string {
        const c = document.createElement('canvas');
        c.width = data.width;
        c.height = data.height;
        c.getContext('2d')?.putImageData(data, 0, 0);
        return c.toDataURL();
    }
</script>

<slot 
    {processFile}
    {reset}
    {isProcessing}
    {originalUrl}
    {diffUrl}
    {reconstructedUrl}
    {originalImageData}
    {reconstructedImageData}
    {diffImageData}
    {stats}
/>
