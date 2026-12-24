/**
 * Accounts need a server that CalDoc does not have yet, so they are switched off: the account
 * page leads home and nothing links to it. The code is complete and tested against the on-device
 * stand-in (services/backend/local.ts). To switch accounts on, connect a real backend in
 * services/backend/index.ts and set this to true.
 */
export const ACCOUNTS: boolean = false;
