import path from "path"
import { CircuitId, CircuitArtifacts } from "./types"

const DEFAULT_BROWSER_BASE =
  "https://cdn.jsdelivr.net/npm/lethe@latest/circuits"

let _browserBase = DEFAULT_BROWSER_BASE

export function setCircuitBase(url: string): void {
  _browserBase = url.replace(/\/$/, "")
}

export function resolveArtifacts(circuit: CircuitId): CircuitArtifacts {
  if (typeof window !== "undefined") {
    return {
      wasmPath: `${_browserBase}/${circuit}/${circuit}.wasm`,
      zkeyPath: `${_browserBase}/${circuit}/${circuit}_final.zkey`,
      vkeyPath: `${_browserBase}/${circuit}/${circuit}_vkey.json`,
    }
  }

  const circuitsDir = path.resolve(__dirname, "../../circuits", circuit)
  return {
    wasmPath: path.join(circuitsDir, `${circuit}.wasm`),
    zkeyPath: path.join(circuitsDir, `${circuit}_final.zkey`),
    vkeyPath: path.join(circuitsDir, `${circuit}_vkey.json`),
  }
}

export async function loadVkey(vkeyPath: string): Promise<object> {
  if (typeof window !== "undefined") {
    const res = await fetch(vkeyPath)
    if (!res.ok) {
      throw new Error(`Lethe: failed to fetch vkey from ${vkeyPath} (${res.status})`)
    }
    return res.json()
  }

  const fs = await import("fs/promises")
  const raw = await fs.readFile(vkeyPath, "utf-8")
  return JSON.parse(raw)
}
