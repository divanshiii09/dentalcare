// Collections are defined per owner so parallel versions never edit the same file:
//   src/collections/core.ts     → V1 (dentists, treatments)
//   src/collections/library.ts  → V2 (problems, aftercare, learn)
// Add a new collection in the owner's file, then register it here (one line).
import { dentists, treatments } from './collections/core';
import { problems, aftercare, learn } from './collections/library';

export const collections = { dentists, treatments, problems, aftercare, learn };
