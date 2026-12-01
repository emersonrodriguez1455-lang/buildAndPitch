declare module "onnxruntime-web" {
  export const env: { wasm: { wasmPaths: string; numThreads: number } };
  export class Tensor {
    constructor(type: string, data: Float32Array, dims: number[]);
  }
  export class InferenceSession {
    static create(data: ArrayBuffer, options: { executionProviders: string[] }): Promise<InferenceSession>;
    run(feeds: Record<string, unknown>): Promise<Record<string, { data: Float32Array }>>;
  }
}
