# Agent Guidelines for flutter-vm-service-backend

## Build & Test Commands
- Build: `npm run build` (compiles TypeScript to dist/)
- Clean: `npm run clean` (removes dist/)
- Dev mode: `npm run dev` (nodemon with ts-node)
- No test suite currently configured

## Code Style

### TypeScript Configuration
- Target: ES2020, Module: commonjs, strict mode enabled
- Source in `src/`, output to `dist/` with declaration files

### Imports & Exports
- Use named imports with destructuring: `import { JsonRpcClient } from './client'`
- Export classes/types with named exports: `export class JsonRpcClient`, `export interface`
- Re-export from index.ts: `export { JsonRpcClient } from './client'`

### Formatting & Naming
- Indentation: 2 spaces (consistent across all files)
- Classes: PascalCase (e.g., `JsonRpcClient`)
- Interfaces: PascalCase (e.g., `JsonRpcRequest`, `VMResponse`)
- Private members: camelCase with `private` keyword (e.g., `private ws`, `private requestId`)
- Methods: camelCase (e.g., `connect()`, `handleMessage()`)
- Constants: camelCase (e.g., `objectGroup`)

### Types & Error Handling
- Strict TypeScript: all types explicit, use generics for flexible return types (e.g., `async request<T = any>()`)
- Error handling: Promise-based with reject(), console.error() for logging
- Optional params: use `??` for defaults (e.g., `options.reconnect ?? true`)
- JSDoc comments for public methods explaining purpose

### Architecture Patterns
- Event-driven with Map-based handlers for pub/sub
- Promise-based async/await throughout
- WebSocket reconnection logic with configurable intervals
- Timeout handling for requests with cleanup
