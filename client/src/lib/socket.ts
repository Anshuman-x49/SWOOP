/**
 * Future Socket.IO connection manager contract.
 * Axios interceptors do not apply to WebSocket/Socket.IO handshakes, so when
 * real-time messaging is enabled the connection must pass the latest Redux
 * session token via handshake headers (matching the backend's session auth).
 */
export interface SocketConnectionConfig {
  url: string;
  getToken: () => string | null;
}

export interface SocketManager {
  connect(config: SocketConnectionConfig): void;
  disconnect(): void;
  isConnected(): boolean;
}

export function createUnconfiguredSocketManager(): SocketManager {
  return {
    connect() {
      // Intentionally no-op until real-time messaging integration is enabled.
    },
    disconnect() {
      // Intentionally no-op.
    },
    isConnected() {
      return false;
    },
  };
}
