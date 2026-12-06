export type RoomLink = {
  socket: WebSocket | null;
  closed: boolean;
  retry: number;
  ping: number;
  reconnect: number;
};
