export declare const FLUXUS_REGISTRY_SCHEMA_VERSION = 1;
export type FluxusRegistryFunctionKind = "exec" | "task" | "func";
export interface FluxusRegistryEntry {
    code: string;
    capturedVars: string[];
    capturedFunctionRefs: Record<string, string>;
    capturedConstantRefs: Record<string, string>;
    params: string[];
    kind: FluxusRegistryFunctionKind;
    sourceFile: string;
}
export interface FluxusConstantRegistryEntry {
    constantKey: string;
    constantVersion: string;
    value: unknown;
    sourceFile: string;
    declaredName: string;
    kind: "const";
}
export interface FluxusRegistryFileFormat {
    schemaVersion: typeof FLUXUS_REGISTRY_SCHEMA_VERSION;
    fluxusExec: Record<string, FluxusRegistryEntry>;
    fluxusTask: Record<string, FluxusRegistryEntry>;
    fluxusFunc: Record<string, FluxusRegistryEntry>;
    fluxusConstants: Record<string, FluxusConstantRegistryEntry>;
}
export interface FluxusRegistrySnapshot {
    functions: Record<string, FluxusRegistryEntry>;
    constants: Record<string, FluxusConstantRegistryEntry>;
}
export interface FluxusRegistryValidationResult {
    ok: boolean;
    errors: string[];
}
export declare function createEmptyFluxusRegistryFile(): FluxusRegistryFileFormat;
export declare function validateFluxusRegistryFile(value: unknown): FluxusRegistryValidationResult;
export declare function parseFluxusRegistryFile(value: unknown): FluxusRegistryFileFormat;
//# sourceMappingURL=registry.d.ts.map