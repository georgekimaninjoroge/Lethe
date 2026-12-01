declare module "snarkjs" {
  export const groth16: {
    fullProve(
      input: Record<string, string>,
      wasmFile: string,
      zkeyFile: string
    ): Promise<{ proof: object; publicSignals: string[] }>

    verify(
      vkey: object,
      publicSignals: string[],
      proof: object
    ): Promise<boolean>
  }

  export const zKey: {
    newZKey(r1cs: string, ptau: string, zkey: string): Promise<void>
    contribute(zkey: string, zkeyOut: string, name: string, entropy: string): Promise<void>
    exportVerificationKey(zkey: string): Promise<object>
  }
}
