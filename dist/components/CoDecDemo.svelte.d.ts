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
declare const CoDecDemo: $$__sveltets_2_IsomorphicComponent<{
    class?: string;
    dropZoneClass?: string;
    dropZoneActiveClass?: string;
    dropZoneIdleClass?: string;
    statsPanelClass?: string;
    imageGridClass?: string;
    imageContainerClass?: string;
    histogramHeight?: number;
    showHistogramsDefault?: boolean;
}, {
    [evt: string]: CustomEvent<any>;
}, {
    processing: {};
    'dropzone-content': {};
    'dropzone-bg': {};
    stats: {
        stats: {
            originalSize: number;
            compressedSize: number;
            ratio: number;
            time: number;
        };
        formatBytes: (bytes: number) => string;
    };
}, {}, string>;
type CoDecDemo = InstanceType<typeof CoDecDemo>;
export default CoDecDemo;
