/**
 * compile-circuits.js
 *
 * Compiles all .circom circuits to .wasm + .r1cs using circom.
 * Run: node scripts/compile-circuits.js
 *
 * Requires circom installed: https://docs.circom.io/getting-started/installation/
 */

const { execSync } = require("child_process")
const path = require("path")
const fs = require("fs")

const CIRCUITS = ["range", "equality", "membership", "preimage", "merkle"]
const ROOT = path.resolve(__dirname, "..")

function run(cmd) {
  console.log(`\n> ${cmd}`)
  execSync(cmd, { stdio: "inherit" })
}

for (const circuit of CIRCUITS) {
  const dir = path.join(ROOT, "circuits", circuit)
  const circom = path.join(dir, `${circuit}.circom`)

  if (!fs.existsSync(circom)) {
    console.error(`Missing: ${circom}`)
    process.exit(1)
  }

  console.log(`\n── Compiling ${circuit} ──`)
  run(
    `circom ${circom} --r1cs --wasm --sym --output ${dir} -l ${path.join(ROOT, "node_modules")}`
  )

  // circom outputs ${circuit}_js/ dir with the wasm — move it up
  const wasmSrc = path.join(dir, `${circuit}_js`, `${circuit}.wasm`)
  const wasmDst = path.join(dir, `${circuit}.wasm`)
  if (fs.existsSync(wasmSrc)) {
    fs.renameSync(wasmSrc, wasmDst)
    console.log(`Moved wasm → ${wasmDst}`)
  }

  console.log(`✓ ${circuit} compiled`)
}

console.log("\nAll circuits compiled. Run scripts/setup-circuits.js next.")
