interface $$__sveltets_2_IsomorphicComponent<Props extends Record<string, any> = any, Events extends Record<string, any> = any, Slots extends Record<string, any> = any, Exports = {}, Bindings = string> {
    new (options: import('svelte').ComponentConstructorOptions<Props>): import('svelte').SvelteComponent<Props, Events, Slots> & {
        $$bindings?: Bindings;
    } & Exports;
    (internal: unknown, props: Props & {
        $$events?: Events;
        $$slots?: Slots;
    }): Exports & {
        $set?: any;
        $on?: any;
    };
    z_$$bindings?: Bindings;
}
type $$__sveltets_2_PropsWithChildren<Props, Slots> = Props & (Slots extends {
    default: any;
} ? Props extends Record<string, never> ? any : {
    children?: any;
} : {});
declare const CoDec: $$__sveltets_2_IsomorphicComponent<$$__sveltets_2_PropsWithChildren<{
    processFile?: (file: File) => Promise<void>;
    reset?: () => void;
}, {
    default: {
        processFile: (file: File) => Promise<void>;
        reset: () => void;
        isProcessing: boolean;
        originalUrl: null;
        diffUrl: null;
        reconstructedUrl: null;
        originalImageData: null;
        reconstructedImageData: null;
        diffImageData: null;
        stats: {
            originalSize: number;
            compressedSize: number;
            ratio: number;
            time: number;
        };
    };
}>, {
    [evt: string]: CustomEvent<any>;
}, {
    default: {
        processFile: (file: File) => Promise<void>;
        reset: () => void;
        isProcessing: boolean;
        originalUrl: null;
        diffUrl: null;
        reconstructedUrl: null;
        originalImageData: null;
        reconstructedImageData: null;
        diffImageData: null;
        stats: {
            originalSize: number;
            compressedSize: number;
            ratio: number;
            time: number;
        };
    };
}, {
    processFile: (file: File) => Promise<void>;
    reset: () => void;
}, string>;
type CoDec = InstanceType<typeof CoDec>;
export default CoDec;
