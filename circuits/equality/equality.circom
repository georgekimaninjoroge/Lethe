pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";

/**
 * Equality circuit: proves knowledge of secret s such that Poseidon(s) == commitment.
 *
 * Private inputs: a, b  (must be equal; the shared secret)
 * Public inputs:  commitment (= Poseidon(a) = Poseidon(b))
 *
 * SECURITY NOTES:
 * - a === b binds the two secret inputs
 * - commitment = Poseidon(a) is a public output — verifier supplies it
 * - Proves: prover knows s such that s == s' AND Poseidon(s) == commitment
 * - Without commitment, circuit only proved "some equal pair exists" (meaningless)
 * - Poseidon is ZK-friendly: cheap in R1CS, collision-resistant for this use
 * - Use case: prove you know a preimage of a known hash without revealing it
 */
template Equality() {
    signal input a;
    signal input b;

    signal input commitment;

    a === b;

    component hasher = Poseidon(1);
    hasher.inputs[0] <== a;
    hasher.out === commitment;
}

component main {public [commitment]} = Equality();
