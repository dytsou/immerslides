import { DurableObject } from 'cloudflare:workers';
import {
  applyRoomChange,
  emptyRoomState,
  type RoomChange,
  type RoomState,
} from './state.js';

/* The presenter room: one Durable Object holds the console's slide and the follow switch, and
   pushes both to every audience page over WebSocket. Sockets hibernate, so idle audiences cost
   nothing. Address it through `roomStub` in server.ts; export it from the Worker entry, because
   Cloudflare loads Durable Object classes from there. */

const noStore = { 'Cache-Control': 'no-store' };

export class PresenterRoom extends DurableObject {
  private state: RoomState | null = null;

  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env as never);
    /* Keep-alive pings are answered without waking the object. */
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('ping', 'pong'),
    );
  }

  private async load(): Promise<RoomState> {
    this.state ??=
      (await this.ctx.storage.get<RoomState>('state')) ?? emptyRoomState;
    return this.state;
  }

  async fetch(request: Request): Promise<Response> {
    const state = await this.load();
    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json(state, { headers: noStore });
    }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.send(JSON.stringify(state));
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Called through RPC by the Worker. Saves the change, then sends the new state to every audience. */
  async update(change: RoomChange): Promise<void> {
    const state = applyRoomChange(await this.load(), change);
    this.state = state;
    await this.ctx.storage.put('state', state);
    const message = JSON.stringify(state);
    for (const socket of this.ctx.getWebSockets()) {
      try {
        socket.send(message);
      } catch {
        /* closed in the meantime */
      }
    }
  }

  async webSocketMessage() {
    /* Audiences only listen. */
  }

  async webSocketClose(socket: WebSocket, code: number) {
    socket.close(code, 'closed');
  }
}
