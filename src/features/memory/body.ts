export const MEMORY_BODY_LIMIT = 20_000

export function memoryBodyLength(text: string) {
  return Array.from(text).length
}
