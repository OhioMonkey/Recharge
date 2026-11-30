/** Run jobs one after another, waiting `gapMs` after each one before the next starts. */
export function createPacedQueue(gapMs: number) {
  let chain: Promise<void> = Promise.resolve();

  return function pace<T>(run: () => Promise<T>): Promise<T> {
    const job = chain.then(run);
    chain = job.then(
      () => new Promise((resolve) => setTimeout(resolve, gapMs)),
      () => new Promise((resolve) => setTimeout(resolve, gapMs)),
    );
    return job;
  };
}
