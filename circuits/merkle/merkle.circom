pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";
include "../../node_modules/circomlib/circuits/mux1.circom";
include "../../node_modules/circomlib/circuits/bitify.circom";

/**
 * Merkle inclusion circuit: proves a leaf is in a Merkle tree without revealing the leaf or path.
 *
 * Private inputs: leaf, pathElements[DEPTH], pathIndices[DEPTH]
 * Public inputs:  root
 *
 * DEPTH = 20 → supports trees up to 2^20 = 1,048,576 leaves.
 *
 * SECURITY NOTES:
 * - Each level: hash = Poseidon(left, right), where order determined by pathIndices[i]
 * - pathIndices[i] = 0 means leaf is on left; 1 means leaf is on right
 * - Mux1 selects ordering — prevents prover from supplying wrong sibling position
 * - root is public — verifier checks computed root matches expected
 * - leaf stays private — verifier learns only that some valid leaf exists in tree
 * - Use case: anonymous allowlists, airdrop eligibility, Semaphore-style group membership
 */
template MerkleInclusion(DEPTH) {
    signal input leaf;
    signal input pathElements[DEPTH];
    signal input pathIndices[DEPTH];

    signal input root;

    signal hashes[DEPTH + 1];
    hashes[0] <== leaf;

    for (var i = 0; i < DEPTH; i++) {
        // pathIndices[i] is 0 or 1 — must be binary
        pathIndices[i] * (pathIndices[i] - 1) === 0;

        // Select left/right: if pathIndices[i]==0, current is left; else current is right
        component mux = MultiMux1(2);
        mux.c[0][0] <== hashes[i];
        mux.c[0][1] <== pathElements[i];
        mux.c[1][0] <== pathElements[i];
        mux.c[1][1] <== hashes[i];
        mux.s <== pathIndices[i];

        component hasher = Poseidon(2);
        hasher.inputs[0] <== mux.out[0];
        hasher.inputs[1] <== mux.out[1];
        hashes[i + 1] <== hasher.out;
    }

    hashes[DEPTH] === root;
}

component main {public [root]} = MerkleInclusion(20);
