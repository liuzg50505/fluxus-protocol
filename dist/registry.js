export const FLUXUS_REGISTRY_SCHEMA_VERSION = 1;
export function createEmptyFluxusRegistryFile() {
    return {
        schemaVersion: FLUXUS_REGISTRY_SCHEMA_VERSION,
        fluxusExec: {},
        fluxusTask: {},
        fluxusFunc: {},
        fluxusConstants: {},
    };
}
export function validateFluxusRegistryFile(value) {
    const errors = [];
    if (!isRecord(value)) {
        return {
            ok: false,
            errors: ["registry must be an object"],
        };
    }
    if (value.schemaVersion !== undefined
        && value.schemaVersion !== FLUXUS_REGISTRY_SCHEMA_VERSION) {
        errors.push(`schemaVersion must be ${FLUXUS_REGISTRY_SCHEMA_VERSION}`);
    }
    validateFunctionSection(value.fluxusExec, "fluxusExec", "exec", errors);
    validateFunctionSection(value.fluxusTask, "fluxusTask", "task", errors);
    validateFunctionSection(value.fluxusFunc, "fluxusFunc", "func", errors);
    validateConstantSection(value.fluxusConstants, "fluxusConstants", errors);
    return {
        ok: errors.length === 0,
        errors,
    };
}
export function parseFluxusRegistryFile(value) {
    const validation = validateFluxusRegistryFile(value);
    if (!validation.ok) {
        throw new Error(`Invalid Fluxus registry file: ${validation.errors.join("; ")}`);
    }
    const normalized = value;
    return {
        schemaVersion: FLUXUS_REGISTRY_SCHEMA_VERSION,
        fluxusExec: normalized.fluxusExec ?? {},
        fluxusTask: normalized.fluxusTask ?? {},
        fluxusFunc: normalized.fluxusFunc ?? {},
        fluxusConstants: normalized.fluxusConstants ?? {},
    };
}
function validateFunctionSection(value, sectionName, expectedKind, errors) {
    if (!isRecord(value)) {
        errors.push(`${sectionName} must be an object`);
        return;
    }
    for (const [functionId, entry] of Object.entries(value)) {
        const path = `${sectionName}.${functionId}`;
        if (!isRecord(entry)) {
            errors.push(`${path} must be an object`);
            continue;
        }
        if (typeof entry.code !== "string" || !entry.code) {
            errors.push(`${path}.code must be a non-empty string`);
        }
        if (typeof entry.sourceFile !== "string") {
            errors.push(`${path}.sourceFile must be a string`);
        }
        if (entry.kind !== expectedKind) {
            errors.push(`${path}.kind must be "${expectedKind}"`);
        }
        validateStringArray(entry.capturedVars, `${path}.capturedVars`, errors);
        validateStringArray(entry.params, `${path}.params`, errors);
        validateStringRecord(entry.capturedFunctionRefs, `${path}.capturedFunctionRefs`, errors);
        validateStringRecord(entry.capturedConstantRefs, `${path}.capturedConstantRefs`, errors);
    }
}
function validateConstantSection(value, sectionName, errors) {
    if (!isRecord(value)) {
        errors.push(`${sectionName} must be an object`);
        return;
    }
    for (const [constantKey, entry] of Object.entries(value)) {
        const path = `${sectionName}.${constantKey}`;
        if (!isRecord(entry)) {
            errors.push(`${path} must be an object`);
            continue;
        }
        if (entry.kind !== "const") {
            errors.push(`${path}.kind must be "const"`);
        }
        if (entry.constantKey !== constantKey) {
            errors.push(`${path}.constantKey must match the registry key`);
        }
        if (typeof entry.constantVersion !== "string" || !entry.constantVersion) {
            errors.push(`${path}.constantVersion must be a non-empty string`);
        }
        if (typeof entry.sourceFile !== "string") {
            errors.push(`${path}.sourceFile must be a string`);
        }
        if (typeof entry.declaredName !== "string" || !entry.declaredName) {
            errors.push(`${path}.declaredName must be a non-empty string`);
        }
    }
}
function validateStringArray(value, path, errors) {
    if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
        errors.push(`${path} must be a string array`);
    }
}
function validateStringRecord(value, path, errors) {
    if (!isRecord(value)) {
        errors.push(`${path} must be an object`);
        return;
    }
    for (const [key, item] of Object.entries(value)) {
        if (typeof item !== "string") {
            errors.push(`${path}.${key} must be a string`);
        }
    }
}
function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}
