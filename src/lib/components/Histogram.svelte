
<script lang="ts">
    export let data: ImageData | null = null;
    export let height: number = 100;
    export let color: string = 'gray'; // 'rgb' or specific color
    export let className: string = "w-full bg-white border border-gray-200 rounded overflow-hidden";
    
    let canvas: HTMLCanvasElement;

    $: if (data && canvas) {
        drawHistogram(data);
    }

    function drawHistogram(imgData: ImageData) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const r = new Array(256).fill(0);
        const g = new Array(256).fill(0);
        const b = new Array(256).fill(0);

        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
            r[d[i]]++;
            g[d[i+1]]++;
            b[d[i+2]]++;
        }

        const max = Math.max(...r, ...g, ...b);
        const scale = max > 0 ? h / max : 1;

        ctx.globalCompositeOperation = 'screen';
        
        // Draw R
        if (color === 'rgb' || color === 'red') {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let i = 0; i < 256; i++) {
                ctx.lineTo(i * (w/256), h - r[i] * scale);
            }
            ctx.lineTo(w, h);
            ctx.fill();
        }

        // Draw G
        if (color === 'rgb' || color === 'green') {
            ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let i = 0; i < 256; i++) {
                ctx.lineTo(i * (w/256), h - g[i] * scale);
            }
            ctx.lineTo(w, h);
            ctx.fill();
        }

        // Draw B
        if (color === 'rgb' || color === 'blue') {
            ctx.fillStyle = 'rgba(0, 0, 255, 0.5)';
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let i = 0; i < 256; i++) {
                ctx.lineTo(i * (w/256), h - b[i] * scale);
            }
            ctx.lineTo(w, h);
            ctx.fill();
        }

        if (color === 'gray') {
            ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let i = 0; i < 256; i++) {
                ctx.lineTo(i * (w/256), h - ((r[i]+g[i]+b[i])/3) * scale);
            }
            ctx.lineTo(w, h);
            ctx.fill();
        }
    }
</script>

<div class={className}>
    <canvas 
        bind:this={canvas} 
        width={256 * 2} 
        height={height * 2}
        class="w-full h-full"
        style="height: {height}px;"
    ></canvas>
</div>
