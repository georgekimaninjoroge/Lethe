import { groth16 } from "snarkjs"
import { LetheInput, LetheProof, RangeInput, EqualityInput, MembershipInput, PreimageInput, MerkleInput } from "./types"
import { resolveArtifacts } from "./artifacts"
import { assertFieldElement, toSignalString, FIELD_MODULUS } from "../utils/field"

const MERKLE_DEPTH = 20

function buildRangeInputs(input: RangeInput): Record<string, string> {
  const value = BigInt(input.value)
  const threshold = BigInt(input.threshold)

  assertFieldElement(value, "value")
  assertFieldElement(threshold, "threshold")

  if (value < threshold) {
    throw new RangeError(
      `Lethe: value (${value}) is less than threshold (${threshold}). Proof would be invalid.`
    )
  }

  return {
    value: toSignalString(value),
    threshold: toSignalString(threshold),
    difference: toSignalString(value - threshold),
  }
}

function buildEqualityInputs(input: EqualityInput): Record<string, string> {
  const a = BigInt(input.a)
  const b = BigInt(input.b)
  const commitment = BigInt(input.commitment)

  assertFieldElement(a, "a")
  assertFieldElement(b, "b")
  assertFieldElement(commitment, "commitment")

  if (a !== b) {
    throw new Error("Lethe: a !== b. Proof would be invalid.")
  }

  return {
    a: toSignalString(a),
    b: toSignalString(b),
    commitment: toSignalString(commitment),
  }
}

function buildMembershipInputs(input: MembershipInput): Record<string, string> {
  const value = BigInt(input.value)
  assertFieldElement(value, "value")

  if (input.set.length === 0) {
    throw new Error("Lethe: set must not be empty")
  }
  if (input.set.length > 64) {
    throw new Error("Lethe: set size capped at 64 for pre-built circuit")
  }

  const setValues = input.set.map((v, i) => {
    const n = BigInt(v)
    assertFieldElement(n, `set[${i}]`)
    return n
  })

  const idx = setValues.indexOf(value)
  if (idx === -1) {
    throw new Error("Lethe: value not found in set. Proof would be invalid.")
  }

  const MAX_SET = 64
  const paddedSet = [...setValues]
  while (paddedSet.length < MAX_SET) paddedSet.push(0n)

  return {
    value: toSignalString(value),
    index: toSignalString(BigInt(idx)),
    ...Object.fromEntries(paddedSet.map((v, i) => [`set[${i}]`, v.toString()])),
  }
}

function buildPreimageInputs(input: PreimageInput): Record<string, string> {
  const secret = BigInt(input.secret)
  const commitment = BigInt(input.commitment)

  assertFieldElement(secret, "secret")
  assertFieldElement(commitment, "commitment")

  return {
    secret: toSignalString(secret),
    commitment: toSignalString(commitment),
  }
}

function buildMerkleInputs(input: MerkleInput): Record<string, string> {
  const leaf = BigInt(input.leaf)
  const root = BigInt(input.root)

  assertFieldElement(leaf, "leaf")
  assertFieldElement(root, "root")

  if (input.pathElements.length !== MERKLE_DEPTH) {
    throw new Error(`Lethe: pathElements must have exactly ${MERKLE_DEPTH} elements, got ${input.pathElements.length}`)
  }
  if (input.pathIndices.length !== MERKLE_DEPTH) {
    throw new Error(`Lethe: pathIndices must have exactly ${MERKLE_DEPTH} elements, got ${input.pathIndices.length}`)
  }

  const pathElements = input.pathElements.map((v, i) => {
    const n = BigInt(v)
    assertFieldElement(n, `pathElements[${i}]`)
    return n
  })

  for (let i = 0; i < input.pathIndices.length; i++) {
    const idx = input.pathIndices[i]
    if (idx !== 0 && idx !== 1) {
      throw new Error(`Lethe: pathIndices[${i}] must be 0 or 1, got ${idx}`)
    }
  }

  return {
    leaf: toSignalString(leaf),
    root: toSignalString(root),
    ...Object.fromEntries(pathElements.map((v, i) => [`pathElements[${i}]`, v.toString()])),
    ...Object.fromEntries(input.pathIndices.map((v, i) => [`pathIndices[${i}]`, v.toString()])),
  }
}

export async function prove(input: LetheInput): Promise<LetheProof> {
  const artifacts = resolveArtifacts(input.circuit)

  let circuitInputs: Record<string, string>

  switch (input.circuit) {
    case "range":
      circuitInputs = buildRangeInputs(input)
      break
    case "equality":
      circuitInputs = buildEqualityInputs(input)
      break
    case "membership":
      circuitInputs = buildMembershipInputs(input)
      break
    case "preimage":
      circuitInputs = buildPreimageInputs(input)
      break
    case "merkle":
      circuitInputs = buildMerkleInputs(input)
      break
    default:
      throw new Error(`Lethe: unknown circuit "${(input as LetheInput).circuit}"`)
  }

  const { proof: rawProof, publicSignals } = await groth16.fullProve(
    circuitInputs,
    artifacts.wasmPath,
    artifacts.zkeyPath
  )

  for (const sig of publicSignals) {
    const n = BigInt(sig)
    if (n < 0n || n >= FIELD_MODULUS) {
      throw new Error("Lethe: snarkjs returned an out-of-field public signal. Aborting.")
    }
  }

  const proof = rawProof as import("./types").SnarkProof

  return {
    proof,
    publicSignals,
    circuit: input.circuit,
    createdAt: Date.now(),
  }
}
