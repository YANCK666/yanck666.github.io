const http = require('node:http');
const { WebSocketServer } = require('ws');
const { randomUUID } = require('node:crypto');

const port = Number(process.env.PORT || 8787);
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ service: 'prisma-voice', status: 'ok' }));
  }
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('PRISMA voice signaling service');
});
const wss = new WebSocketServer({ server });
const rooms = new Map();
const clients = new Map();
const MAX_ROOM_SIZE = 8;

function send(ws, payload) {
  if (ws.readyState === 1) ws.send(JSON.stringify(payload));
}
function broadcast(room, payload, exceptId) {
  for (const [id, client] of clients) {
    if (client.room === room && id !== exceptId) send(client.ws, payload);
  }
}
function leave(id) {
  const client = clients.get(id);
  if (!client) return;
  clients.delete(id);
  const members = rooms.get(client.room);
  if (members) {
    members.delete(id);
    if (!members.size) rooms.delete(client.room);
  }
  broadcast(client.room, { type: 'peer-left', id, name: client.name });
}
wss.on('connection', ws => {
  let clientId = null;
  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return send(ws, { type: 'error', message: 'Mensagem inválida.' }); }
    if (msg.type === 'join') {
      if (clientId) return;
      const room = String(msg.room || '').trim().slice(0, 48);
      const name = String(msg.name || '').trim().slice(0, 32);
      if (!room || !name) return send(ws, { type: 'error', message: 'Nome e sala são obrigatórios.' });
      const members = rooms.get(room) || new Set();
      if (members.size >= MAX_ROOM_SIZE) return send(ws, { type: 'error', message: 'Sala cheia. O limite atual é 8 participantes.' });
      clientId = randomUUID();
      const peers = [...members].map(id => {
        const c = clients.get(id);
        return { id, name: c.name, muted: c.muted };
      });
      clients.set(clientId, { ws, room, name, muted: false });
      members.add(clientId);
      rooms.set(room, members);
      send(ws, { type: 'joined', id: clientId, peers });
      broadcast(room, { type: 'peer-joined', id: clientId, name, muted: false }, clientId);
      return;
    }
    if (!clientId || !clients.has(clientId)) return send(ws, { type: 'error', message: 'Entre em uma sala primeiro.' });
    const client = clients.get(clientId);
    if (msg.type === 'signal') {
      const target = clients.get(String(msg.to || ''));
      if (target && target.room === client.room) {
        send(target.ws, { type: 'signal', from: clientId, name: client.name, data: msg.data });
      }
    } else if (msg.type === 'presence') {
      client.muted = !!msg.muted;
      broadcast(client.room, { type: 'presence', id: clientId, name: client.name, muted: client.muted }, clientId);
    } else if (msg.type === 'leave') {
      leave(clientId);
      clientId = null;
    }
  });
  ws.on('close', () => { if (clientId) leave(clientId); });
  ws.on('error', () => { if (clientId) leave(clientId); });
});
server.listen(port, '0.0.0.0', () => console.log(`PRISMA signaling server listening on :${port}`));
