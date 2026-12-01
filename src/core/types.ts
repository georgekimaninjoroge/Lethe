export type CircuitId =
  | "range"
  | "equality"
  | "membership"
  | "preimage"
  | "merkle"

export interface SnarkProof {
  pi_a: [string, string, string]
  pi_b: [[string, string], [string, string], [string, string]]
  pi_c: [string, string, string]
  protocol: "groth16"
  curve: "bn128"
}

export interface LetheProof {
  proof: SnarkProof
  publicSignals: string[]
  circuit: CircuitId
  createdAt: number
}

export interface RangeInput {
  circuit: "range"
  value: number | bigint
  threshold: number | bigint
}

export interface EqualityInput {
  circuit: "equality"
  a: number | bigint
  b: number | bigint
  commitment: number | bigint
}

export interface MembershipInput {
  circuit: "membership"
  value: number | bigint
  set: (number | bigint)[]
}

export interface PreimageInput {
  circuit: "preimage"
  secret: number | bigint
  commitment: number | bigint
}

export interface MerkleInput {
  circuit: "merkle"
  leaf: number | bigint
  pathElements: (number | bigint)[]
  pathIndices: (0 | 1)[]
  root: number | bigint
}

export type LetheInput = RangeInput | EqualityInput | MembershipInput | PreimageInput | MerkleInput

export interface VerifyResult {
  valid: boolean
  circuit: CircuitId
  publicSignals: string[]
}

export interface CircuitArtifacts {
  wasmPath: string
  zkeyPath: string
  vkeyPath: string
}
