# Lethe

> Zero-knowledge proofs without the PhD.

[![npm version](https://img.shields.io/npm/v/lethe)](https://www.npmjs.com/package/lethe)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![zero config](https://img.shields.io/badge/zero-config-green)]()
[![browser native](https://img.shields.io/badge/browser-native-blue)]()

Pre-built zk-SNARK circuits. Browser-native. One import.

Existing ZK libraries make you learn Circom, run a trusted setup ceremony, manage `.zkey` files, and hand-write arithmetic circuits. Lethe ships pre-built circuits for the most common proof statements — you just call `prove()`.

> ⚠️ **Status:** Lethe is an experimental library. Circuits have not undergone independent cryptographic audit. Do not use for production systems requiring formal security guarantees.

---

## Install

```bash
npm install lethe
```

---

## Usage

### Range proof
Prove a value is above a threshold **without revealing the value**.

```ts
import { prove, verify } from "lethe"

// Prove balance >= 1000 (balance stays private)
const proof = await prove({
  circuit: "range",
  value: 5000n,       // private — never leaves your device
  threshold: 1000n,   // public — verifier sees this
})

const result = await verify(proof)
console.log(result.valid) // true
```

### Equality proof
Prove knowledge of a secret that matches a known hash commitment, **without revealing the secret**.

```ts
import { poseidon1 } from "circomlibjs"

const secret = 42n
const commitment = poseidon1([secret]) // Poseidon hash — share this publicly

const proof = await prove({
  circuit: "equality",
  a: secret,       // private
  b: secret,       // private (must equal a)
  commitment,      // public — verifier checks against this
})

await verify(proof) // { valid: true }
```

### Membership proof
Prove a value is in a set **without revealing which element**.

```ts
const proof = await prove({
  circuit: "membership",
  value: 7n,                  // private — which element
  set: [3n, 7n, 11n, 42n],   // public — the full set (max 64)
})

await verify(proof) // { valid: true }
```

### Hash preimage proof
Prove knowledge of a secret that hashes to a known commitment, **without revealing the secret**.

```ts
import { poseidon1 } from "circomlibjs"

const secret = 42n
const commitment = poseidon1([secret]) // compute once, store publicly

const proof = await prove({
  circuit: "preimage",
  secret,      // private — never revealed
  commitment,  // public — verifier checks against stored commitment
})

await verify(proof) // { valid: true }
```

### Merkle membership proof
Prove a leaf exists in a Merkle tree of up to 1,048,576 entries, **without revealing the leaf or its position**.

```ts
// Build your Merkle tree with any Poseidon-based library
// then supply the proof path
const proof = await prove({
  circuit: "merkle",
  leaf: myLeafHash,              // private
  root: treeRoot,                // public — the tree's root hash
  pathElements: siblingHashes,   // private — sibling at each level (20 elements)
  pathIndices: [0, 1, 0, ...],   // private — 0=left, 1=right at each level (20 elements)
})

await verify(proof) // { valid: true }
```

---

## Real-world examples

```ts
// KYC: prove age >= 18 without revealing age
await prove({ circuit: "range", value: BigInt(age), threshold: 18n })

// Auth: prove you know the preimage of a stored Poseidon commitment
await prove({ circuit: "equality", a: secret, b: secret, commitment: storedCommitment })

// Access control: prove your role ID is in the allowed set
await prove({ circuit: "membership", value: roleId, set: allowedRoles })
```

---

## Browser

Lethe works in the browser out of the box. Circuit files are fetched from jsDelivr CDN.

If you're self-hosting:

```ts
import { setCircuitBase } from "lethe"
setCircuitBase("https://myapp.com/zk/circuits")
```

---

## Security

- Built on [Groth16](https://eprint.iacr.org/2016/260) + BN128 (same curve as Ethereum)
- Powered by [snarkjs](https://github.com/iden3/snarkjs) `>=0.7.6` (CVE-2023-33252 patched)
- All inputs validated against the BN128 field modulus before proving — prevents out-of-field signal attacks
- Range circuit uses both `Num2Bits` and `LessThan` constraints — prevents field-wrap attacks
- Equality circuit uses Poseidon commitment — proves preimage knowledge, not just "some equal pair exists"
- Pre-built circuits means you can't accidentally write an under-constrained circuit
- Circuit source in `/circuits/*.circom` — inspectable
- Circuits have **not** been independently audited. Do not use in production without review.

---

## Development: compile circuits

```bash
# Install circom: https://docs.circom.io/getting-started/installation/
npm install
node scripts/compile-circuits.js
node scripts/setup-circuits.js
```

> ⚠️ The setup script uses a single-contributor trusted setup (dev only).
> For production, run a proper multi-party ceremony.

---

## License

MIT © [George Kimani Njoroge](https://github.com/georgekimaninjoroge)

---

*Lethe — the river of oblivion. The verifier learns the truth, then forgets the secret.*
