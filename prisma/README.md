# PRISMA
**Capture. Create. Share.**

Protótipo inicial de uma ferramenta audiovisual independente.

## Escopo atual
- Compartilhamento de tela pelo navegador (Screen Capture API / getDisplayMedia).
- Gravação da captura em WebM usando MediaRecorder, com download local.
- Abertura e pré-visualização local de vídeos.
- Editor local com seleção de início/fim, pré-visualização do trecho e exportação do trecho em WebM em tempo real (navegadores compatíveis com `HTMLMediaElement.captureStream` e `MediaRecorder`).
- Sala de voz WebRTC preparada, mas depende de publicar o servidor de sinalização e configurar `voice-config.js`.

## Testar
Abra `index.html` por uma origem segura (HTTPS ou localhost), em um navegador compatível como Chrome ou Edge. O compartilhamento de tela normalmente não funciona ao abrir o arquivo diretamente via `file://`.

## Próximas etapas
1. Hospedar e conectar o servidor de sinalização da sala de voz; adicionar autenticação e TURN antes de uso privado/estável.
2. Evoluir o editor com timeline visual, múltiplas faixas, cortes não destrutivos e controles de áudio.
3. Empacotar como aplicativo Windows (Tauri) se essa continuar sendo a plataforma desejada.

## Privacidade
A captura, gravação e pré-visualização são processadas no navegador. Este protótipo não envia vídeos para um servidor.

## Licença
A definir antes de uma publicação comunitária estável.
