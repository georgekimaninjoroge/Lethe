import { groth16 } from "snarkjs"
import { LetheProof, VerifyResult, CircuitId } from "./types"
import { resolveArtifacts, loadVkey } from "./artifacts"
import { validatePublicSignals } from "../utils/field"

const CIRCUIT_SIGNAL_COUNTS: Record<CircuitId, number> = {
  range: 1,
  equality: 1,
  membership: 64,
  preimage: 1,
  merkle: 1,
}

export async function verify(letheProof: LetheProof): Promise<VerifyResult> {
  const { proof, publicSignals, circuit } = letheProof

  const expectedCount = CIRCUIT_SIGNAL_COUNTS[circuit]
  validatePublicSignals(publicSignals, expectedCount)

  const artifacts = resolveArtifacts(circuit)
  const vkey = await loadVkey(artifacts.vkeyPath)

  const valid = await groth16.verify(vkey, publicSignals, proof)

  return {
    valid,
    circuit,
    publicSignals,
  }
}
