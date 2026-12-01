pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/comparators.circom";
include "../../node_modules/circomlib/circuits/bitify.circom";

/**
 * Range circuit: proves value >= threshold without revealing value.
 *
 * Private inputs: value, difference (= value - threshold)
 * Public inputs:  threshold
 *
 * SECURITY NOTES:
 * - difference === value - threshold binds the three signals together
 * - Num2Bits(252) proves difference fits in 252 bits (non-negative in BN128 field)
 * - LessThan(252) proves threshold <= value at the circuit level, preventing
 *   field-wrap attacks: a negative difference wraps to a large field element
 *   and would pass Num2Bits alone, but LessThan catches it
 * - n=252: safely under BN128 field (~254 bits)
 */
template Range(n) {
    signal input value;
    signal input difference;

    signal input threshold;

    difference === value - threshold;

    component rangeCheck = Num2Bits(n);
    rangeCheck.in <== difference;

    component lt = LessThan(n);
    lt.in[0] <== threshold;
    lt.in[1] <== value + 1;
    lt.out === 1;
}

component main {public [threshold]} = Range(252);
