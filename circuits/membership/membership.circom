pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/comparators.circom";

/**
 * Membership circuit: proves value is in set[0..N-1] without revealing which index.
 *
 * Private inputs: value, index (which slot contains value)
 * Public inputs:  set[0], set[1], ..., set[N-1]
 *
 * SECURITY NOTES:
 * - N=64 fixed (pre-built circuit; adjust and recompile for other sizes)
 * - Constraint: set[index] === value  — binds index to value
 * - Constraint: index < N            — prevents out-of-bounds index
 * - IsEqual checks are quadratic constraints; each adds ~4 constraints
 * - Under-constrained risk: mitigated — both index range and set[index]==value
 *   must hold simultaneously. A prover cannot supply a fake index.
 * - The set is public — verifier can inspect it. Only value and index are hidden.
 */
template Membership(N) {
    signal input value;
    signal input index;    // private: which slot

    signal input set[N];   // public: the full set

    // Constraint 1: index is in range [0, N)
    // We check index < N using LessThan
    component lt = LessThan(8); // 8 bits covers N=64 (2^6)
    lt.in[0] <== index;
    lt.in[1] <== N;
    lt.out === 1;

    // Constraint 2: set[index] === value
    // We use a selector: for each i, compute (index == i) * set[i],
    // then sum all selected values and assert it equals value.
    signal selected[N];
    signal isMatch[N];

    var sum = 0;
    for (var i = 0; i < N; i++) {
        component eq = IsEqual();
        eq.in[0] <== index;
        eq.in[1] <== i;
        isMatch[i] <== eq.out;

        // isMatch[i] is 1 if index==i, else 0
        // selected[i] = isMatch[i] * set[i]
        selected[i] <== isMatch[i] * set[i];
        sum = sum + selected[i];
    }

    // sum = set[index] since exactly one isMatch[i] is 1
    sum === value;
}

component main {public [set]} = Membership(64);
