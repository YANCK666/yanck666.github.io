export class PrismaVoiceRoom {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch(request) {
    const requestedRoom = String(new URL(request.url).searchParams.get("room") || "").trim().slice(0, 48);
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("PRISMA voice room is ready", { status: 200 });
    }
    if (!requestedRoom) return new Response("Missing room parameter", { status: 400 });
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.serializeAttachment({ requestedRoom });
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, payload) {
    try { ws.send(JSON.stringify(payload)); } catch {}
  }

  webSocketMessage(ws, message) {
    let msg;
    try { msg = JSON.parse(typeof message === "string" ? message : new TextDecoder().decode(message)); }
    catch { return this.send(ws, { type: "error", message: "Mensagem inválida." }); }

    const sockets = this.ctx.getWebSockets();
    let self = ws.deserializeAttachment() || {};

    if (msg.type === "join") {
      if (self.id) return;
      const room = String(msg.room || "").trim().slice(0, 48);
      const name = String(msg.name || "").trim().slice(0, 32);
      if (!room || !name) return this.send(ws, { type: "error", message: "Nome e sala são obrigatórios." });
      if (!self.requestedRoom || room !== self.requestedRoom) return this.send(ws, { type: "error", message: "A sala solicitada não corresponde à conexão." });

      const members = sockets.filter(socket => {
        const data = socket.deserializeAttachment() || {};
        return !!data.id && data.room === room;
      });
      if (members.length >= 8) return this.send(ws, { type: "error", message: "Sala cheia. O limite atual é 8 participantes." });

      const peers = members.map(socket => {
        const data = socket.deserializeAttachment() || {};
        return { id: data.id, name: data.name, muted: !!data.muted };
      });
      self = { id: crypto.randomUUID(), name, muted: false, room, requestedRoom: self.requestedRoom };
      ws.serializeAttachment(self);
      this.send(ws, { type: "joined", id: self.id, peers });
      for (const socket of members) this.send(socket, { type: "peer-joined", id: self.id, name, muted: false });
      return;
    }

    if (!self.id) return this.send(ws, { type: "error", message: "Entre em uma sala primeiro." });

    if (msg.type === "signal") {
      const targetId = String(msg.to || "");
      const target = sockets.find(socket => { const data = socket.deserializeAttachment() || {}; return data.id === targetId && data.room === self.room; });
      if (target) this.send(target, { type: "signal", from: self.id, name: self.name, data: msg.data });
    } else if (msg.type === "presence") {
      self.muted = !!msg.muted;
      ws.serializeAttachment(self);
      for (const socket of sockets) {
        const data = socket.deserializeAttachment() || {};
        if (socket !== ws && data.id && data.room === self.room) {
          this.send(socket, { type: "presence", id: self.id, name: self.name, muted: self.muted });
        }
      }
    } else if (msg.type === "leave") {
      this.disconnect(ws);
    }
  }

  disconnect(ws) {
    const self = ws.deserializeAttachment() || {};
    if (!self.id) return;
    ws.serializeAttachment({});
    for (const socket of this.ctx.getWebSockets()) {
      const data = socket.deserializeAttachment() || {};
      if (socket !== ws && data.id && data.room === self.room) this.send(socket, { type: "peer-left", id: self.id, name: self.name });
    }
    try { ws.close(1000, "left"); } catch {}
  }

  webSocketClose(ws) { this.disconnect(ws); }
  webSocketError(ws) { this.disconnect(ws); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ service: "prisma-voice", status: "ok", provider: "cloudflare-workers" });
    }
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("PRISMA voice signaling service. Use WebSocket at /", { status: 200 });
    }
    const room = String(url.searchParams.get("room") || "").trim().slice(0, 48);
    if (!room) return new Response("Missing room parameter", { status: 400 });
    const id = env.PRISMA_VOICE_ROOMS.idFromName(room);
    return env.PRISMA_VOICE_ROOMS.get(id).fetch(request);
  }
};
