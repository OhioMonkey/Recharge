/** A lookup may be applied only when no newer search has started. */
export function takeLatest<T>(latestGeneration: number, result: { generation: number; value: T }): T | null {
  return result.generation === latestGeneration ? result.value : null;
}
