import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { PrismaVoiceRoom } from "./index.js";

globalThis.crypto ??= webcrypto;

class FakeSocket {
  constructor(requestedRoom) {
    this.attachment = { requestedRoom };
    this.messages = [];
    this.closed = false;
  }
  serializeAttachment(value) { this.attachment = structuredClone(value); }
  deserializeAttachment() { return structuredClone(this.attachment); }
  send(value) { this.messages.push(JSON.parse(value)); }
  close() { this.closed = true; }
  take(type) { return this.messages.filter(message => message.type === type); }
}

function makeRoom() {
  const sockets = [];
  const ctx = { getWebSockets: () => sockets, acceptWebSocket: socket => sockets.push(socket) };
  return { room: new PrismaVoiceRoom(ctx), sockets };
}

function join(room, socket, name, roomName) {
  room.webSocketMessage(socket, JSON.stringify({ type: "join", name, room: roomName }));
}

test("rejects a join when payload room differs from the WebSocket room", () => {
  const { room, sockets } = makeRoom();
  const socket = new FakeSocket("alpha");
  sockets.push(socket);
  join(room, socket, "Ana", "beta");
  assert.equal(socket.take("error").length, 1);
  assert.equal(socket.deserializeAttachment().id, undefined);
});

test("keeps presence and signaling isolated by room", () => {
  const { room, sockets } = makeRoom();
  const ana = new FakeSocket("alpha");
  const bia = new FakeSocket("alpha");
  const caio = new FakeSocket("beta");
  sockets.push(ana, bia, caio);

  join(room, ana, "Ana", "alpha");
  join(room, bia, "Bia", "alpha");
  join(room, caio, "Caio", "beta");

  assert.equal(bia.take("joined")[0].peers.length, 1);
  assert.equal(ana.take("peer-joined").length, 1);
  assert.equal(ana.take("peer-joined")[0].name, "Bia");
  assert.equal(caio.take("peer-joined").length, 0);

  room.webSocketMessage(ana, JSON.stringify({ type: "signal", to: bia.deserializeAttachment().id, data: { candidate: { candidate: "local-test" } } }));
  assert.equal(bia.take("signal").length, 1);

  room.webSocketMessage(ana, JSON.stringify({
    type: "signal",
    to: caio.deserializeAttachment().id,
    data: { description: { type: "offer", sdp: "test" } }
  }));
  assert.equal(caio.take("signal").length, 0);

  room.webSocketMessage(ana, JSON.stringify({ type: "presence", muted: true }));
  assert.equal(bia.take("presence").length, 1);
  assert.equal(caio.take("presence").length, 0);

  room.webSocketMessage(ana, JSON.stringify({ type: "leave" }));
  assert.equal(bia.take("peer-left").length, 1);
  assert.equal(caio.take("peer-left").length, 0);
});
