# Lethe

Lightweight ZK proofs with Circom and Groth16.Pre-built zk-SNARK circuits. Browser-native. One import. Existing ZK libraries make you learn Circom, run a trusted setup ceremony, manage `.zkey` files, and hand-write arithmetic circuits. Lethe ships pre-built circuits for the most common proof statements ... you just call `prove()`.

> ⚠️ **Status:** Lethe is an experimental library. Circuits have not undergone independent cryptographic audit. Do not use for production systems requiring formal security guarantees.

---

## Install

Not on the npm registry (`lethe` name blocked by npm's typo-squat filter — too close to the existing `pathe` package). Get it from GitHub instead, three ways:

**1. GitHub Release (recommended)** — download the prebuilt bundle from [Releases](https://github.com/georgekimaninjoroge/Lethe/releases), unzip, and import from the folder:

```bash
curl -LO https://github.com/georgekimaninjoroge/Lethe/releases/download/v0.1.0/lethe-0.1.0.zip
unzip lethe-0.1.0.zip
```

```ts
import { prove, verify } from "./lethe-0.1.0/dist/index.js"
```

**2. Browser, zero install** — served straight off GitHub via jsDelivr, no build step:

```html
<script type="module">
  import { prove, verify } from "https://cdn.jsdelivr.net/gh/georgekimaninjoroge/Lethe@v0.1.0/dist/index.esm.js"
</script>
```

**3. Git install** (via npm CLI, but skips the npm *registry* entirely):

```bash
npm install github:georgekimaninjoroge/Lethe#v0.1.0
```

---

## Usage

### Range proof
Prove a value is above a threshold **without revealing the value**.

```ts
import { prove, verify } from "lethe"

const proof = await prove({
  circuit: "range",
  value: 5000n,
  threshold: 1000n,
})

const result = await verify(proof)
console.log(result.valid) // true
```

### Equality proof
Prove knowledge of a secret that matches a known hash commitment, **without revealing the secret**.

```ts
import { poseidon1 } from "circomlibjs"

const secret = 42n
const commitment = poseidon1([secret])

const proof = await prove({
  circuit: "equality",
  a: secret,
  b: secret,
  commitment,
})

await verify(proof) // { valid: true }
```

### Membership proof
Prove a value is in a set **without revealing which element**.

```ts
const proof = await prove({
  circuit: "membership",
  value: 7n,
  set: [3n, 7n, 11n, 42n],
})

await verify(proof) // { valid: true }
```

### Hash preimage proof
Prove knowledge of a secret that hashes to a known commitment, **without revealing the secret**.

```ts
import { poseidon1 } from "circomlibjs"

const secret = 42n
const commitment = poseidon1([secret])

const proof = await prove({
  circuit: "preimage",
  secret,
  commitment,
})

await verify(proof) // { valid: true }
```

### Merkle membership proof
Prove a leaf exists in a Merkle tree of up to 1,048,576 entries, **without revealing the leaf or its position**.

```ts
const proof = await prove({
  circuit: "merkle",
  leaf: myLeafHash,
  root: treeRoot,
  pathElements: siblingHashes,
  pathIndices: [0, 1, 0, ...],
})

await verify(proof) // { valid: true }
```

---

## Real-world examples

```ts
// KYC: prove age >= 18 without revealing age
await prove({ circuit: "range", value: BigInt(age), threshold: 18n })

// Auth: prove knowledge of a stored Poseidon commitment preimage
await prove({ circuit: "equality", a: secret, b: secret, commitment: storedCommitment })

// Access control: prove role ID is in the allowed set
await prove({ circuit: "membership", value: roleId, set: allowedRoles })
```

---

## Browser

Lethe works in the browser out of the box. Circuit files are fetched from jsDelivr CDN.

Self-hosting:

```ts
import { setCircuitBase } from "lethe"
setCircuitBase("https://myapp.com/zk/circuits")
```

---

## Security

Built on [Groth16](https://eprint.iacr.org/2016/260) + BN128 (same curve as Ethereum)

Powered by [snarkjs](https://github.com/iden3/snarkjs) `>=0.7.6` (CVE-2023-33252 patched)

: All inputs validated against the BN128 field modulus before proving ... prevents out-of-field signal attacks
: Range circuit uses both `Num2Bits` and `LessThan` constraints ... prevents field-wrap attacks
: Equality circuit uses Poseidon commitment ... proves preimage knowledge, not just "some equal pair exists"
: Pre-built circuits ... you can't accidentally write an under-constrained circuit
: Circuit source in `/circuits/*.circom` ... inspectable

Circuits have **not** been independently audited. Do not use in production without review.

---

## Development: compile circuits

```bash
npm install
node scripts/compile-circuits.js
node scripts/setup-circuits.js
```

Install circom first: https://docs.circom.io/getting-started/installation/

> ⚠️ The setup script uses a single-contributor trusted setup (dev only). For production, run a proper multi-party ceremony.

---

## License

MIT © [George Kimani Njoroge](https://github.com/georgekimaninjoroge)
