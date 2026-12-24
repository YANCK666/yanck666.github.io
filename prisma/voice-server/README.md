# PRISMA — serviço de sinalização de voz

Este serviço é necessário para conectar participantes em chamadas de voz WebRTC. O site estático do GitHub Pages não mantém conexões WebSocket de servidor, então o sinalizador precisa ser hospedado separadamente.

## Implantação

1. Publique esta pasta em um serviço que execute Node.js e aceite WebSockets (por exemplo, Render, Railway ou Fly.io).
2. Comando de build: `npm install`.
3. Comando de início: `npm start`.
4. Configure o serviço para expor a porta definida pela variável `PORT`.
5. Copie a URL pública segura do serviço, usando `wss://`.

## Ligar o PRISMA ao serviço

No arquivo `prisma/voice-config.js`, configure:

```js
window.PRISMA_VOICE_CONFIG = {
  signalingUrl: 'wss://SEU-SERVICO'
};
```

Use a URL WebSocket segura fornecida pelo host. Não coloque senhas, tokens privados ou credenciais de servidor nesse arquivo público.

## Como funciona

- Os participantes entram com nome e identificador de sala.
- O navegador solicita permissão de microfone.
- O áudio é transmitido diretamente entre navegadores por WebRTC (malha P2P).
- O servidor apenas troca mensagens de sinalização e presença; não recebe nem grava o áudio.
- O botão de microfone desativa/ativa a faixa de áudio local.
- Limite inicial: 8 participantes por sala, adequado apenas a salas pequenas em malha P2P.

## Limitações e segurança

- O serviço de sinalização usa WebSocket sem autenticação nesta versão inicial. Não o exponha como sala privada ou confidencial sem adicionar autenticação, autorização, limites de uso e proteção contra abuso.
- STUN público ajuda a descobrir rotas de rede; redes restritivas podem exigir TURN. Sem TURN, algumas conexões podem falhar.
- O áudio P2P não é gravado pelo PRISMA.
- O site precisa estar em HTTPS e o serviço em WSS.
- A lista de participantes e o estado do microfone dependem da conexão ativa com o serviço.

## Estado

A interface e o cliente WebRTC estão no `prisma/index.html`. Este serviço é a peça de backend que precisa ser implantada e conectada para chamadas reais funcionarem.
