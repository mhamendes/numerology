/**
 * `server-only` is provided by Next.js at build time and is not an installed
 * package, so a plain script cannot import a module that uses it. Importing
 * this file first makes `server-only` resolve to this (empty) module.
 */
import Module from 'node:module';

type Resolver = (request: string, ...rest: unknown[]) => string;
const loader = Module as unknown as { _resolveFilename: Resolver };
const resolveFilename = loader._resolveFilename;

loader._resolveFilename = function (request, ...rest) {
  if (request === 'server-only') return __filename;
  return resolveFilename.call(this, request, ...rest);
};
