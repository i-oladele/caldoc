/**
 * Accounts and feedback need a server, and CalDoc is published without one, so both are switched
 * off: their pages lead home and nothing links to them. The code is complete and tested against
 * the on-device stand-in (services/backend/local.ts). To switch them on, connect a real backend
 * in services/backend/index.ts and set this to true.
 */
export const ACCOUNTS_AND_FEEDBACK: boolean = false;
