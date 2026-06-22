export const FLUXUS_REGISTRY_SCHEMA_VERSION = 1

export type FluxusRegistryFunctionKind = "exec" | "task" | "func"

export interface FluxusRegistryEntry {
  code: string
  capturedVars: string[]
  capturedFunctionRefs: Record<string, string>
  capturedConstantRefs: Record<string, string>
  params: string[]
  kind: FluxusRegistryFunctionKind
  sourceFile: string
}

export interface FluxusConstantRegistryEntry {
  constantKey: string
  constantVersion: string
  value: unknown
  sourceFile: string
  declaredName: string
  kind: "const"
}

export interface FluxusRegistryFileFormat {
  schemaVersion: typeof FLUXUS_REGISTRY_SCHEMA_VERSION
  fluxusExec: Record<string, FluxusRegistryEntry>
  fluxusTask: Record<string, FluxusRegistryEntry>
  fluxusFunc: Record<string, FluxusRegistryEntry>
  fluxusConstants: Record<string, FluxusConstantRegistryEntry>
}

export interface FluxusRegistrySnapshot {
  functions: Record<string, FluxusRegistryEntry>
  constants: Record<string, FluxusConstantRegistryEntry>
}

export interface FluxusRegistryValidationResult {
  ok: boolean
  errors: string[]
}

export function createEmptyFluxusRegistryFile(): FluxusRegistryFileFormat {
  return {
    schemaVersion: FLUXUS_REGISTRY_SCHEMA_VERSION,
    fluxusExec: {},
    fluxusTask: {},
    fluxusFunc: {},
    fluxusConstants: {},
  }
}

export function validateFluxusRegistryFile(value: unknown): FluxusRegistryValidationResult {
  const errors: string[] = []

  if (!isRecord(value)) {
    return {
      ok: false,
      errors: ["registry must be an object"],
    }
  }

  if (
    value.schemaVersion !== undefined
    && value.schemaVersion !== FLUXUS_REGISTRY_SCHEMA_VERSION
  ) {
    errors.push(`schemaVersion must be ${FLUXUS_REGISTRY_SCHEMA_VERSION}`)
  }

  validateFunctionSection(value.fluxusExec, "fluxusExec", "exec", errors)
  validateFunctionSection(value.fluxusTask, "fluxusTask", "task", errors)
  validateFunctionSection(value.fluxusFunc, "fluxusFunc", "func", errors)
  validateConstantSection(value.fluxusConstants, "fluxusConstants", errors)

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function parseFluxusRegistryFile(value: unknown): FluxusRegistryFileFormat {
  const validation = validateFluxusRegistryFile(value)
  if (!validation.ok) {
    throw new Error(`Invalid Fluxus registry file: ${validation.errors.join("; ")}`)
  }

  const normalized = value as Partial<FluxusRegistryFileFormat> & Record<string, unknown>
  return {
    schemaVersion: FLUXUS_REGISTRY_SCHEMA_VERSION,
    fluxusExec: normalized.fluxusExec ?? {},
    fluxusTask: normalized.fluxusTask ?? {},
    fluxusFunc: normalized.fluxusFunc ?? {},
    fluxusConstants: normalized.fluxusConstants ?? {},
  }
}

function validateFunctionSection(
  value: unknown,
  sectionName: string,
  expectedKind: FluxusRegistryFunctionKind,
  errors: string[]
) {
  if (!isRecord(value)) {
    errors.push(`${sectionName} must be an object`)
    return
  }

  for (const [functionId, entry] of Object.entries(value)) {
    const path = `${sectionName}.${functionId}`
    if (!isRecord(entry)) {
      errors.push(`${path} must be an object`)
      continue
    }

    if (typeof entry.code !== "string" || !entry.code) {
      errors.push(`${path}.code must be a non-empty string`)
    }
    if (typeof entry.sourceFile !== "string") {
      errors.push(`${path}.sourceFile must be a string`)
    }
    if (entry.kind !== expectedKind) {
      errors.push(`${path}.kind must be "${expectedKind}"`)
    }
    validateStringArray(entry.capturedVars, `${path}.capturedVars`, errors)
    validateStringArray(entry.params, `${path}.params`, errors)
    validateStringRecord(entry.capturedFunctionRefs, `${path}.capturedFunctionRefs`, errors)
    validateStringRecord(entry.capturedConstantRefs, `${path}.capturedConstantRefs`, errors)
  }
}

function validateConstantSection(value: unknown, sectionName: string, errors: string[]) {
  if (!isRecord(value)) {
    errors.push(`${sectionName} must be an object`)
    return
  }

  for (const [constantKey, entry] of Object.entries(value)) {
    const path = `${sectionName}.${constantKey}`
    if (!isRecord(entry)) {
      errors.push(`${path} must be an object`)
      continue
    }

    if (entry.kind !== "const") {
      errors.push(`${path}.kind must be "const"`)
    }
    if (entry.constantKey !== constantKey) {
      errors.push(`${path}.constantKey must match the registry key`)
    }
    if (typeof entry.constantVersion !== "string" || !entry.constantVersion) {
      errors.push(`${path}.constantVersion must be a non-empty string`)
    }
    if (typeof entry.sourceFile !== "string") {
      errors.push(`${path}.sourceFile must be a string`)
    }
    if (typeof entry.declaredName !== "string" || !entry.declaredName) {
      errors.push(`${path}.declaredName must be a non-empty string`)
    }
  }
}

function validateStringArray(value: unknown, path: string, errors: string[]) {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    errors.push(`${path} must be a string array`)
  }
}

function validateStringRecord(value: unknown, path: string, errors: string[]) {
  if (!isRecord(value)) {
    errors.push(`${path} must be an object`)
    return
  }

  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "string") {
      errors.push(`${path}.${key} must be a string`)
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}
