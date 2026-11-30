export type AccountState = {
  ready: boolean;
  configured: boolean;
  email: string | null;
  schoolId: string | null;
  schoolName: string | null;
};

let current: AccountState = {
  ready: true,
  configured: false,
  email: null,
  schoolId: null,
  schoolName: null,
};

/** Synchronous read for device and offer storage. */
export function getAccount(): AccountState {
  return current;
}

export function setAccount(next: AccountState) {
  current = next;
}
