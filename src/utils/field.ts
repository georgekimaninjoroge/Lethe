export const FIELD_MODULUS = BigInt(
  "21888242871839275222246405745257275088548364400416034343698204186575808495617"
)

export function assertFieldElement(value: bigint, label = "value"): void {
  if (value < 0n) {
    throw new RangeError(`Lethe: ${label} must be non-negative, got ${value}`)
  }
  if (value >= FIELD_MODULUS) {
    throw new RangeError(
      `Lethe: ${label} exceeds field modulus. Reduce mod p first.`
    )
  }
}

export function toFieldElement(value: bigint): bigint {
  const r = value % FIELD_MODULUS
  return r < 0n ? r + FIELD_MODULUS : r
}

export function validatePublicSignals(
  signals: string[],
  expectedLength: number
): bigint[] {
  if (signals.length !== expectedLength) {
    throw new Error(
      `Lethe: expected ${expectedLength} public signals, got ${signals.length}`
    )
  }

  return signals.map((s, i) => {
    let n: bigint
    try {
      n = BigInt(s)
    } catch {
      throw new TypeError(`Lethe: publicSignals[${i}] is not a valid integer`)
    }
    assertFieldElement(n, `publicSignals[${i}]`)
    return n
  })
}

export function toSignalString(value: number | bigint | string): string {
  const n = BigInt(value)
  assertFieldElement(n, "signal")
  return n.toString()
}
