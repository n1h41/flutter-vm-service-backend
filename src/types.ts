export interface JsonRpcRequest {
  jsonrpc: '2.0';
  method: string;
  params?: any[] | object;
  id: string | number | null;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  result?: any;
  error?: JsonRpcError;
  id: string | number | null;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: any;
}

export interface JsonRpcNotification {
  jsonrpc: '2.0';
  method: string;
  params?: any[] | object;
}

export type JsonRpcMessage = JsonRpcRequest | JsonRpcResponse | JsonRpcNotification;

export interface JsonRpcClientOptions {
  url: string;
  reconnect?: boolean;
  reconnectInterval?: number;
  timeout?: number;
}


export interface Isolate {
  type: '@Isolate';
  id: string;
  name: string;
  number: string;
  isSystemIsolate: boolean;
  isolateGroupId: string;
}

export interface IsolateGroup {
  type: '@IsolateGroup';
  id: string;
  name: string;
  number: string;
  isSystemIsolateGroup: boolean;
}

export interface VMResponse {
  type: 'VM';
  name: string;
  architectureBits: number;
  hostCPU: string;
  operatingSystem: string;
  targetCPU: string;
  version: string;
  _features: string;
  _profilerMode: string;
  pid: number;
  startTime: number;
  _embedder: string;
  _maxRSS: number;
  _currentRSS: number;
  isolates: Isolate[];
  systemIsolates: Isolate[];
  isolateGroups: IsolateGroup[];
  systemIsolateGroups: IsolateGroup[];
  _currentMemory: number;
}

export interface VMEvent {
	kind: string;
	timestamp: number;
	isolate?: Isolate;
	atAsyncSuspension?: boolean;
	extensionRPC?: string;
	extensionKind?: string;
	extensionData?: any;
	service?: string;
	method?: string;
}
