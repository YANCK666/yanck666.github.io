# PRISMA Voice — Cloudflare Workers

Servidor de sinalização WebSocket para a sala de voz do PRISMA. O áudio continua sendo transmitido diretamente entre navegadores via WebRTC; este serviço apenas gerencia presença e sinalização.

## Plano e cobrança

A configuração usa Workers Free e Durable Objects com SQLite. Não configure Workers Paid nem habilite cobrança. Confira os limites e condições atuais do plano gratuito na sua conta Cloudflare antes de implantar.

## Implantação

1. Crie uma conta Cloudflare e confirme que a conta está no plano Workers Free.
2. Instale Node.js 20 ou superior.
3. No terminal, entre nesta pasta e execute:

   `npm install`

4. Autentique:

   `npx wrangler login`

5. Faça a implantação:

   `npm run deploy`

6. O Wrangler mostrará um endereço parecido com `https://prisma-voice.<seu-subdominio>.workers.dev`.
7. Teste `https://prisma-voice.<seu-subdominio>.workers.dev/health`; deve retornar JSON com `"status":"ok"`.
8. Converta o endereço para WebSocket seguro: `wss://prisma-voice.<seu-subdominio>.workers.dev`.

## Testes locais

Execute `npm test` para verificar isolamento entre salas, presença, sinalização e saída. Esses testes validam a lógica do Durable Object em Node; eles não substituem um teste real de WebSocket/WebRTC no navegador.

## Conectar ao site

Edite `prisma/voice-config.js` no repositório do site e defina:

`window.PRISMA_VOICE_CONFIG = { signalingUrl: 'wss://prisma-voice.<seu-subdominio>.workers.dev' };`

Use o endereço real exibido pelo Wrangler, não o exemplo. O cliente acrescenta automaticamente `?room=` com o nome da sala; não coloque um nome de sala fixo na configuração.

## Limitações conhecidas

- O serviço limita cada sala a 8 participantes.
- A voz é WebRTC peer-to-peer em malha; redes restritivas podem exigir um servidor TURN.
- O serviço não grava nem armazena áudio.
- Esta versão é sinalização básica, sem autenticação de identidade ou salas privadas. Qualquer pessoa que conheça o nome de uma sala pode tentar entrar. Não use para conversas confidenciais.
- O plano gratuito tem limites de uso sujeitos às regras vigentes da Cloudflare.
