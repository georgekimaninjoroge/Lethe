import {
  assertFieldElement,
  toFieldElement,
  validatePublicSignals,
  FIELD_MODULUS,
} from "../src/utils/field"

describe("field utils", () => {
  describe("assertFieldElement", () => {
    it("passes for 0", () => {
      expect(() => assertFieldElement(0n)).not.toThrow()
    })

    it("passes for FIELD_MODULUS - 1", () => {
      expect(() => assertFieldElement(FIELD_MODULUS - 1n)).not.toThrow()
    })

    it("throws for negative", () => {
      expect(() => assertFieldElement(-1n)).toThrow(RangeError)
    })

    it("throws for FIELD_MODULUS", () => {
      expect(() => assertFieldElement(FIELD_MODULUS)).toThrow(RangeError)
    })

    it("throws for FIELD_MODULUS + 1", () => {
      expect(() => assertFieldElement(FIELD_MODULUS + 1n)).toThrow(RangeError)
    })
  })

  describe("toFieldElement", () => {
    it("reduces positive overflow", () => {
      expect(toFieldElement(FIELD_MODULUS + 5n)).toBe(5n)
    })

    it("handles negative by wrapping", () => {
      expect(toFieldElement(-1n)).toBe(FIELD_MODULUS - 1n)
    })

    it("identity on valid element", () => {
      expect(toFieldElement(42n)).toBe(42n)
    })
  })

  describe("validatePublicSignals", () => {
    it("passes for valid signals", () => {
      expect(() => validatePublicSignals(["100", "0"], 2)).not.toThrow()
    })

    it("throws on wrong length", () => {
      expect(() => validatePublicSignals(["1"], 2)).toThrow()
    })

    it("throws on non-integer signal", () => {
      expect(() => validatePublicSignals(["abc"], 1)).toThrow(TypeError)
    })

    it("throws on out-of-field signal — CVE-2023-33252 class", () => {
      const overflow = FIELD_MODULUS.toString()
      expect(() => validatePublicSignals([overflow], 1)).toThrow(RangeError)
    })

    it("throws on negative signal string", () => {
      expect(() => validatePublicSignals(["-1"], 1)).toThrow(RangeError)
    })
  })
})
