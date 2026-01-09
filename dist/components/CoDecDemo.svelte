
<script lang="ts">
    import { onMount } from 'svelte';
    import { fade, fly, slide } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';
    import { encode, decode } from '../core/codec';
    import { imageDataToImgDif, imgDifToImageData, imgDifDiffToImageData } from '../core/image';
    import Histogram from './Histogram.svelte';

    let dragging = false;
    let originalUrl: string | null = null;
    let diffUrl: string | null = null;
    let reconstructedUrl: string | null = null;
    
    let originalImageData: ImageData | null = null;
    let reconstructedImageData: ImageData | null = null;
    
    let stats = {
        originalSize: 0,
        compressedSize: 0,
        ratio: 0,
        time: 0
    };

    let isProcessing = false;
    let showHistograms = true;

    function handleDragOver(e: DragEvent) {
        e.preventDefault();
        dragging = true;
    }

    function handleDragLeave(e: DragEvent) {
        e.preventDefault();
        dragging = false;
    }

    function handleDrop(e: DragEvent) {
        e.preventDefault();
        dragging = false;
        
        if (e.dataTransfer && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            processFile(file);
        }
    }

    function handleFileSelect(e: Event) {
        const input = e.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            processFile(input.files[0]);
        }
    }

    async function processFile(file: File) {
        if (!file.type.startsWith('image/')) return;
        
        isProcessing = true;
        originalUrl = null;
        reconstructedUrl = null;
        
        // Load image
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.src = url;
        
        img.onload = async () => {
            originalUrl = url;
            
            // Draw to canvas to get data
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, img.width, img.height);
            originalImageData = imageData;
            
            // Artificial delay for animation feel if too fast
            await new Promise(r => setTimeout(r, 400));
            
            const start = performance.now();
            
            // Convert to ImgDif
            const imgDif = imageDataToImgDif(imageData);
            
            // Encode
            const compressed = encode(imgDif);
            
            const end = performance.now();
            
            // Stats
            stats.originalSize = img.width * img.height * (imgDif.layers === 1 ? 1 : 3) + 16; // Approx raw size (header etc)
            stats.compressedSize = compressed.length;
            stats.ratio = (1 - (stats.compressedSize / stats.originalSize)) * 100;
            stats.time = end - start;
            
            // Decode (verify)
            const decoded = decode(compressed);
            
            if (decoded) {
                // Reconstructed
                const reconData = imgDifToImageData(decoded);
                reconstructedImageData = reconData;
                
                const reconCanvas = document.createElement('canvas');
                reconCanvas.width = decoded.width;
                reconCanvas.height = decoded.height;
                reconCanvas.getContext('2d')?.putImageData(reconData, 0, 0);
                reconstructedUrl = reconCanvas.toDataURL();
                
                // Diff Visu
                const diffData = imgDifDiffToImageData(decoded);
                const diffCanvas = document.createElement('canvas');
                diffCanvas.width = decoded.width;
                diffCanvas.height = decoded.height;
                diffCanvas.getContext('2d')?.putImageData(diffData, 0, 0);
                diffUrl = diffCanvas.toDataURL();
            }
            
            isProcessing = false;
        };
    }

    function formatBytes(bytes: number) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
</script>

<div class="w-full max-w-6xl mx-auto p-6 font-mono text-gray-800">
    <!-- Drop Zone -->
    <div 
        class="border-4 border-dashed rounded-xl p-12 text-center transition-all duration-300 cursor-pointer mb-12 relative overflow-hidden group focus:outline-none focus:ring-4 focus:ring-blue-500/50"
        class:bg-blue-50={dragging}
        class:border-blue-500={dragging}
        class:scale-[1.02]={dragging}
        class:border-gray-300={!dragging}
        class:hover:border-gray-400={!dragging}
        role="button"
        tabindex="0"
        aria-label="Upload image"
        on:dragover={handleDragOver}
        on:dragleave={handleDragLeave}
        on:drop={handleDrop}
        on:click={() => document.getElementById('fileInput')?.click()}
        on:keydown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('fileInput')?.click(); } }}
    >
        <label for="fileInput" class="sr-only">Upload image</label>
        <input 
            type="file" 
            id="fileInput" 
            class="hidden" 
            accept="image/*"
            on:change={handleFileSelect}
        />
        
        <div class="relative z-10 pointer-events-none">
            {#if isProcessing}
                <div class="flex flex-col items-center gap-4" in:fade>
                    <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p class="text-xl font-bold uppercase tracking-[0.2em] animate-pulse">Compressing...</p>
                </div>
            {:else}
                <div class="space-y-4" in:fade>
                    <div class="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <p class="text-2xl font-bold uppercase tracking-[0.2em]">Drop Image Here</p>
                    <p class="text-sm text-gray-500 font-mono tracking-wider">supports JPG, PNG, WEBP</p>
                </div>
            {/if}
        </div>
        
        <!-- Background Pattern -->
        <div class="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]"></div>
    </div>

    {#if originalUrl && reconstructedUrl}
        <div in:slide={{ duration: 600, easing: quintOut }} class="space-y-12">
            <!-- Stats Panel -->
            <div class="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div class="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
                    <h3 class="text-lg font-bold uppercase tracking-[0.2em]">Compression Results</h3>
                    <div class="flex items-center gap-2">
                        <span class="text-xs uppercase tracking-wider text-gray-500">Histograms</span>
                        <button 
                            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            class:bg-blue-600={showHistograms}
                            class:bg-gray-200={!showHistograms}
                            on:click={() => showHistograms = !showHistograms}
                            aria-pressed={showHistograms}
                        >
                            <span class="sr-only">Toggle histograms</span>
                            <span
                                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                                class:translate-x-6={showHistograms}
                                class:translate-x-1={!showHistograms}
                            />
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    <div class="space-y-1">
                        <p class="text-xs text-gray-500 uppercase tracking-wider">Original Size</p>
                        <p class="text-2xl font-bold font-display">{formatBytes(stats.originalSize)}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-gray-500 uppercase tracking-wider">Compressed Size</p>
                        <p class="text-2xl font-bold font-display text-blue-600">{formatBytes(stats.compressedSize)}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-gray-500 uppercase tracking-wider">Reduction</p>
                        <p class="text-2xl font-bold font-display text-green-600">-{stats.ratio.toFixed(1)}%</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-gray-500 uppercase tracking-wider">Processing Time</p>
                        <p class="text-2xl font-bold font-display">{stats.time.toFixed(0)}<span class="text-sm text-gray-400 ml-1">ms</span></p>
                    </div>
                </div>
            </div>

            <!-- Visualisation Grid -->
            <div class="grid lg:grid-cols-3 gap-8">
                <!-- Original Column -->
                <div class="space-y-4" in:fly={{ y: 20, duration: 600, delay: 100 }}>
                    <div class="flex items-center justify-between">
                        <p class="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Original</p>
                    </div>
                    <div class="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden shadow-inner aspect-[4/3] relative group">
                        <img src={originalUrl} alt="Original" class="absolute inset-0 w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    {#if showHistograms && originalImageData}
                        <div in:slide class="pt-2 border-t border-gray-100">
                            <p class="text-[10px] uppercase tracking-wider text-gray-400 mb-2">Color Distribution</p>
                            <Histogram data={originalImageData} height={80} color="rgb" />
                        </div>
                    {/if}
                </div>

                <!-- Diff Column -->
                <div class="space-y-4" in:fly={{ y: 20, duration: 600, delay: 200 }}>
                    <div class="flex items-center justify-between">
                        <p class="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Differential Map</p>
                    </div>
                    <div class="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden shadow-inner aspect-[4/3] relative group">
                        <img src={diffUrl} alt="Diff" class="absolute inset-0 w-full h-full object-contain pixelated p-2 transition-transform duration-500 group-hover:scale-105 opacity-80" />
                        <div class="absolute inset-0 pointer-events-none mix-blend-overlay bg-gradient-to-t from-blue-900/30 to-transparent"></div>
                    </div>
                    <div class="p-3 bg-blue-50 border border-blue-100 rounded text-xs text-blue-800 leading-relaxed">
                        <span class="font-bold">Info:</span> This view shows the difference between adjacent pixels. Darker areas mean low variation (easy to compress), while bright spots indicate sharp edges.
                    </div>
                </div>

                <!-- Reconstructed Column -->
                <div class="space-y-4" in:fly={{ y: 20, duration: 600, delay: 300 }}>
                    <div class="flex items-center justify-between">
                        <p class="text-xs font-bold uppercase tracking-[0.2em] text-green-600">Reconstructed</p>
                    </div>
                    <div class="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden shadow-inner aspect-[4/3] relative group">
                        <img src={reconstructedUrl} alt="Reconstructed" class="absolute inset-0 w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    {#if showHistograms && reconstructedImageData}
                        <div in:slide class="pt-2 border-t border-gray-100">
                            <p class="text-[10px] uppercase tracking-wider text-gray-400 mb-2">Color Distribution</p>
                            <Histogram data={reconstructedImageData} height={80} color="rgb" />
                        </div>
                    {/if}
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    .pixelated {
        image-rendering: pixelated;
    }
</style>
