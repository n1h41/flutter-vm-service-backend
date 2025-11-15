import WebSocket from 'ws';
import {
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcNotification,
  JsonRpcClientOptions,
  JsonRpcMessage,
} from './types';

export class JsonRpcClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnect: boolean;
  private reconnectInterval: number;
  private timeout: number;
  private pendingRequests: Map<string | number, {
    resolve: (value: any) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }> = new Map();
  private requestId = 0;
  private eventHandlers: Map<string, Set<(params: any) => void>> = new Map();

  constructor(options: JsonRpcClientOptions) {
    this.url = options.url;
    this.reconnect = options.reconnect ?? true;
    this.reconnectInterval = options.reconnectInterval ?? 5000;
    this.timeout = options.timeout ?? 30000;
  }

  /**
   * Connect to the JSON-RPC server
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);

      this.ws.on('open', () => {
        console.log('Connected to JSON-RPC server');
        resolve();
      });

      this.ws.on('message', (data: WebSocket.Data) => {
        this.handleMessage(data.toString());
      });

      this.ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        reject(error);
      });

      this.ws.on('close', () => {
        console.log('Disconnected from JSON-RPC server');
        this.handleDisconnect();
      });
    });
  }

  /**
   * Disconnect from the JSON-RPC server
   */
  disconnect(): void {
    this.reconnect = false;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    // Reject all pending requests
    for (const [id, pending] of this.pendingRequests) {
      clearTimeout(pending.timeout);
      pending.reject(new Error('Connection closed'));
    }
    this.pendingRequests.clear();
  }

  /**
   * Send a JSON-RPC request and wait for response
   */
  async request<T = any>(method: string, params?: any[] | object): Promise<T> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const id = ++this.requestId;
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id,
    };

    return new Promise((resolve, reject) => {
      const timeoutHandle = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error(`Request timeout: ${method}`));
      }, this.timeout);

      this.pendingRequests.set(id, {
        resolve,
        reject,
        timeout: timeoutHandle,
      });

      this.ws!.send(JSON.stringify(request), (error) => {
        if (error) {
          clearTimeout(timeoutHandle);
          this.pendingRequests.delete(id);
          reject(error);
        }
      });
    });
  }

  /**
   * Send a JSON-RPC notification (no response expected)
   */
  notify(method: string, params?: any[] | object): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const notification: JsonRpcNotification = {
      jsonrpc: '2.0',
      method,
      params,
    };

    this.ws.send(JSON.stringify(notification));
  }

  /**
   * Subscribe to server notifications/events
   */
  on(method: string, handler: (params: any) => void): void {
    if (!this.eventHandlers.has(method)) {
      this.eventHandlers.set(method, new Set());
    }
    this.eventHandlers.get(method)!.add(handler);
  }

  /**
   * Unsubscribe from server notifications/events
   */
  off(method: string, handler: (params: any) => void): void {
    const handlers = this.eventHandlers.get(method);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.eventHandlers.delete(method);
      }
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private handleMessage(data: string): void {
    try {
      const message: JsonRpcMessage = JSON.parse(data);


      // Handle response
      if ('result' in message || 'error' in message) {
        const response = message as JsonRpcResponse;
        const pending = this.pendingRequests.get(response.id!);

        if (pending) {
          clearTimeout(pending.timeout);
          this.pendingRequests.delete(response.id!);

          if (response.error) {
            pending.reject(new Error(response.error.message));
          } else {
            pending.resolve(response.result);
          }
        }
      }
      // Handle notification/event
      else if ('method' in message) {

        const notification = message as JsonRpcNotification;
        const handlers = this.eventHandlers.get(notification.method);

        if (handlers) {
          handlers.forEach((handler) => {
            try {
              handler(notification.params);
            } catch (error) {
              console.error(`Error in event handler for ${notification.method}:`, error);
            }
          });
        }
      }
    } catch (error) {
      console.error('Failed to parse JSON-RPC message:', error);
    }
  }

  private handleDisconnect(): void {
    if (this.reconnect) {
      console.log(`Reconnecting in ${this.reconnectInterval}ms...`);
      setTimeout(() => {
        this.connect().catch((error) => {
          console.error('Reconnection failed:', error);
        });
      }, this.reconnectInterval);
    }
  }
}
