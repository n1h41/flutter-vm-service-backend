# JSON-RPC TypeScript Client

A TypeScript project for connecting to JSON-RPC servers via WebSocket, supporting both requests/responses and notifications.

## Features

- Full JSON-RPC 2.0 specification support
- WebSocket-based communication
- Request/response pattern with promise-based API
- Notification support (one-way messages)
- Event subscription for server notifications
- Automatic reconnection
- Request timeout handling
- Full TypeScript type definitions

## Installation

```bash
npm install
```

## Building

```bash
npm run build
```

## Usage

### Basic Example

```typescript
import { JsonRpcClient } from './client';

const client = new JsonRpcClient({
  url: 'ws://localhost:8080/jsonrpc',
  reconnect: true,
  reconnectInterval: 5000,
  timeout: 30000,
});

// Connect
await client.connect();

// Send request and wait for response
const result = await client.request('methodName', { param: 'value' });

// Send notification (no response)
client.notify('notifyServer', { message: 'Hello' });

// Subscribe to server events
client.on('server.event', (params) => {
  console.log('Event received:', params);
});

// Disconnect
client.disconnect();
```

## API

### JsonRpcClient

#### Constructor Options

- `url` (string): WebSocket URL to connect to
- `reconnect` (boolean, optional): Enable automatic reconnection (default: true)
- `reconnectInterval` (number, optional): Reconnection interval in ms (default: 5000)
- `timeout` (number, optional): Request timeout in ms (default: 30000)

#### Methods

- `connect()`: Connect to the JSON-RPC server
- `disconnect()`: Disconnect from the server
- `request<T>(method, params)`: Send a request and wait for response
- `notify(method, params)`: Send a notification (no response)
- `on(method, handler)`: Subscribe to server notifications
- `off(method, handler)`: Unsubscribe from notifications
- `isConnected()`: Check connection status

## Project Structure

```
.
├── src/
│   ├── client.ts      # JSON-RPC client implementation
│   ├── types.ts       # TypeScript interfaces and types
│   ├── index.ts       # Main export file
│   └── example.ts     # Usage example
├── dist/              # Compiled JavaScript output
├── package.json
├── tsconfig.json
└── .gitignore
```

## Scripts

- `npm run build`: Compile TypeScript to JavaScript
- `npm run dev`: Watch mode for development
- `npm start`: Run the example
- `npm run clean`: Remove build artifacts

## License

MIT
