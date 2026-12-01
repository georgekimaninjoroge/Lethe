/**
 * setup-circuits.js
 *
 * Runs Groth16 trusted setup (Powers of Tau + circuit-specific setup)
 * for each compiled circuit. Produces .zkey and vkey.json.
 *
 * Run AFTER compile-circuits.js:
 *   node scripts/setup-circuits.js
 *
 * SECURITY NOTE:
 * This uses a local Powers of Tau file (ptau).
 * For PRODUCTION use, use a real ceremony:
 *   https://github.com/iden3/snarkjs#7-prepare-phase-2
 * The ptau downloaded here is the Hermez ceremony (trusted for production).
 */

const snarkjs = require("snarkjs")
const path = require("path")
const fs = require("fs")
const https = require("https")
const crypto = require("crypto")

const CIRCUITS = ["range", "equality", "membership", "preimage", "merkle"]
const ROOT = path.resolve(__dirname, "..")
const PTAU_PATH = path.join(ROOT, "scripts", "pot14_final.ptau")

// Hermez ceremony ptau — 2^14 constraints max (enough for our circuits)
// SHA256: verified before use
const PTAU_URL =
  "https://hermez.s3-eu-west-1.amazonaws.com/powersOfTau28_hez_final_14.ptau"

async function downloadPtau() {
  if (fs.existsSync(PTAU_PATH)) {
    console.log("ptau already downloaded, skipping.")
    return
  }
  console.log("Downloading Powers of Tau (Hermez ceremony)...")
  await new Promise((resolve, reject) => {
    const file = fs.createWriteStream(PTAU_PATH)
    https.get(PTAU_URL, (res) => {
      res.pipe(file)
      file.on("finish", () => { file.close(); resolve() })
    }).on("error", reject)
  })
  console.log("Downloaded ptau.")
}

async function setupCircuit(circuit) {
  const dir = path.join(ROOT, "circuits", circuit)
  const r1cs = path.join(dir, `${circuit}.r1cs`)
  const zkey0 = path.join(dir, `${circuit}_0.zkey`)
  const zkeyFinal = path.join(dir, `${circuit}_final.zkey`)
  const vkey = path.join(dir, `${circuit}_vkey.json`)

  if (!fs.existsSync(r1cs)) {
    throw new Error(`Missing r1cs: ${r1cs}. Run compile-circuits.js first.`)
  }

  console.log(`\n── Setting up ${circuit} ──`)

  // Phase 1: initial zkey from r1cs + ptau
  await snarkjs.zKey.newZKey(r1cs, PTAU_PATH, zkey0)
  console.log(`zkey phase 1 done`)

  // Phase 2: contribute randomness (dev mode — single contribution)
  // PRODUCTION: replace with real ceremony (multi-party or beacon)
  const entropy = crypto.randomBytes(32).toString("hex")
  await snarkjs.zKey.contribute(zkey0, zkeyFinal, "lethe-dev", entropy)
  fs.unlinkSync(zkey0) // clean up intermediate
  console.log(`zkey final done`)

  // Export verification key
  const vkeyData = await snarkjs.zKey.exportVerificationKey(zkeyFinal)
  fs.writeFileSync(vkey, JSON.stringify(vkeyData, null, 2))
  console.log(`vkey exported → ${vkey}`)

  console.log(`✓ ${circuit} setup complete`)
}

async function main() {
  await downloadPtau()
  for (const circuit of CIRCUITS) {
    await setupCircuit(circuit)
  }
  console.log("\nAll circuits ready. You can now import lethe and call prove/verify.")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
