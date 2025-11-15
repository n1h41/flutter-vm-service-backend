import { JsonRpcClient } from './client';
import { VMResponse } from './types';

async function main() {
  // Create a JSON-RPC client
  const client = new JsonRpcClient({
    url: 'ws://127.0.0.1:36783/Ax8QM01MR3Q=/ws',
    reconnect: true,
    reconnectInterval: 5000,
    timeout: 30000,
  });

  try {
    // Connect to the server
    await client.connect();
    console.log('Successfully connected!');

    // Subscribe to server events/notifications
    client.on('server.event', (params) => {
      console.log('Received server event:', params);
    });

    // Send a request and wait for response
    const result: VMResponse = await client.request('getVM', {
      param1: 'value1',
      param2: 'value2',
    });
    console.log('Response:', result);

    const mainIsolateId = result.isolates.at(0)?.id

    const result2 = await client.request('ext.flutter.inspector.show', {
      isolateId: mainIsolateId,
      enabled: true,
    });
    console.log('Response 2:', result2);

    // Send another request with array params
    /* const result2 = await client.request('anotherMethod', ['arg1', 'arg2']);
    console.log('Response 2:', result2); */

    // Send a notification (no response expected)
    // client.notify('notifyServer', { message: 'Hello from client' });

    // Keep the connection alive
    // In a real application, you would handle this differently
    setTimeout(() => {
      client.disconnect();
      console.log('Disconnected');
      process.exit(0);
    }, 60000);

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the example
if (require.main === module) {
  main();
}
