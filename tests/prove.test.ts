import { prove } from "../src/core/prove"

jest.mock("snarkjs", () => ({
  groth16: {
    fullProve: jest.fn().mockResolvedValue({
      proof: { pi_a: [], pi_b: [], pi_c: [], protocol: "groth16", curve: "bn128" },
      publicSignals: Array(64).fill("1000"),
    }),
  },
}))

jest.mock("../src/core/artifacts", () => ({
  resolveArtifacts: () => ({
    wasmPath: "mock.wasm",
    zkeyPath: "mock.zkey",
    vkeyPath: "mock_vkey.json",
  }),
}))

describe("prove — input validation", () => {
  describe("range circuit", () => {
    it("throws when value < threshold", async () => {
      await expect(
        prove({ circuit: "range", value: 500n, threshold: 1000n })
      ).rejects.toThrow("less than threshold")
    })

    it("throws on negative value", async () => {
      await expect(
        prove({ circuit: "range", value: -1n, threshold: 100n })
      ).rejects.toThrow(RangeError)
    })

    it("throws when value exceeds field modulus", async () => {
      const BIG = BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617")
      await expect(
        prove({ circuit: "range", value: BIG, threshold: 0n })
      ).rejects.toThrow(RangeError)
    })

    it("does not throw when value === threshold", async () => {
      await expect(
        prove({ circuit: "range", value: 1000n, threshold: 1000n })
      ).resolves.toBeDefined()
    })

    it("does not throw when value > threshold", async () => {
      await expect(
        prove({ circuit: "range", value: 5000n, threshold: 1000n })
      ).resolves.toBeDefined()
    })
  })

  describe("equality circuit", () => {
    it("throws when a !== b", async () => {
      await expect(
        prove({ circuit: "equality", a: 1n, b: 2n, commitment: 999n })
      ).rejects.toThrow("a !== b")
    })

    it("throws on negative commitment", async () => {
      await expect(
        prove({ circuit: "equality", a: 42n, b: 42n, commitment: -1n })
      ).rejects.toThrow(RangeError)
    })

    it("does not throw when a === b and commitment is valid field element", async () => {
      await expect(
        prove({ circuit: "equality", a: 42n, b: 42n, commitment: 999n })
      ).resolves.toBeDefined()
    })
  })

  describe("membership circuit", () => {
    it("throws when value not in set", async () => {
      await expect(
        prove({ circuit: "membership", value: 99n, set: [1n, 2n, 3n] })
      ).rejects.toThrow("not found in set")
    })

    it("throws on empty set", async () => {
      await expect(
        prove({ circuit: "membership", value: 1n, set: [] })
      ).rejects.toThrow("empty")
    })

    it("throws when set exceeds 64 elements", async () => {
      const bigSet = Array.from({ length: 65 }, (_, i) => BigInt(i))
      await expect(
        prove({ circuit: "membership", value: 0n, set: bigSet })
      ).rejects.toThrow("capped at 64")
    })

    it("does not throw when value is in set", async () => {
      await expect(
        prove({ circuit: "membership", value: 7n, set: [3n, 7n, 11n] })
      ).resolves.toBeDefined()
    })
  })

  describe("preimage circuit", () => {
    it("throws on negative secret", async () => {
      await expect(
        prove({ circuit: "preimage", secret: -1n, commitment: 999n })
      ).rejects.toThrow(RangeError)
    })

    it("throws on negative commitment", async () => {
      await expect(
        prove({ circuit: "preimage", secret: 42n, commitment: -1n })
      ).rejects.toThrow(RangeError)
    })

    it("throws when secret exceeds field modulus", async () => {
      const BIG = BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617")
      await expect(
        prove({ circuit: "preimage", secret: BIG, commitment: 1n })
      ).rejects.toThrow(RangeError)
    })

    it("does not throw with valid secret and commitment", async () => {
      await expect(
        prove({ circuit: "preimage", secret: 42n, commitment: 999n })
      ).resolves.toBeDefined()
    })
  })

  describe("merkle circuit", () => {
    const DEPTH = 20
    const validPath = {
      pathElements: Array(DEPTH).fill(1n),
      pathIndices: Array(DEPTH).fill(0) as (0 | 1)[],
    }

    it("throws when pathElements length != 20", async () => {
      await expect(
        prove({ circuit: "merkle", leaf: 1n, root: 2n, pathElements: [1n], pathIndices: [0] })
      ).rejects.toThrow("pathElements must have exactly 20")
    })

    it("throws when pathIndices length != 20", async () => {
      await expect(
        prove({ circuit: "merkle", leaf: 1n, root: 2n, pathElements: Array(DEPTH).fill(1n), pathIndices: [0] })
      ).rejects.toThrow("pathIndices must have exactly 20")
    })

    it("throws on negative leaf", async () => {
      await expect(
        prove({ circuit: "merkle", leaf: -1n, root: 2n, ...validPath })
      ).rejects.toThrow(RangeError)
    })

    it("throws on negative root", async () => {
      await expect(
        prove({ circuit: "merkle", leaf: 1n, root: -1n, ...validPath })
      ).rejects.toThrow(RangeError)
    })

    it("throws when pathIndices contains value other than 0 or 1", async () => {
      const badIndices = Array(DEPTH).fill(0) as (0 | 1)[]
      ;(badIndices as number[])[5] = 2
      await expect(
        prove({ circuit: "merkle", leaf: 1n, root: 2n, pathElements: Array(DEPTH).fill(1n), pathIndices: badIndices })
      ).rejects.toThrow("must be 0 or 1")
    })

    it("does not throw with valid merkle inputs", async () => {
      await expect(
        prove({ circuit: "merkle", leaf: 1n, root: 2n, ...validPath })
      ).resolves.toBeDefined()
    })
  })
})
