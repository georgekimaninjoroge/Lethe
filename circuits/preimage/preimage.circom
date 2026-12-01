pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";

/**
 * Hash preimage circuit: proves knowledge of secret such that Poseidon(secret) == commitment.
 *
 * Private inputs: secret
 * Public inputs:  commitment (= Poseidon(secret))
 *
 * SECURITY NOTES:
 * - Poseidon is ZK-friendly: designed for R1CS, cheap constraint count
 * - commitment is public — verifier supplies it; prover cannot fake hash preimage
 * - Proves: prover knows secret s such that Poseidon(s) == commitment
 * - Unlike equality circuit, no "b" required — single secret, single hash
 * - Use case: password proofs, key ownership, credential binding
 */
template HashPreimage() {
    signal input secret;
    signal input commitment;

    component hasher = Poseidon(1);
    hasher.inputs[0] <== secret;
    hasher.out === commitment;
}

component main {public [commitment]} = HashPreimage();
