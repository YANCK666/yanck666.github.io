# PRISMA
**Capture. Create. Share.**

Protótipo inicial de uma ferramenta audiovisual independente.

## Escopo atual
- Compartilhamento de tela pelo navegador (Screen Capture API / getDisplayMedia).
- Gravação da captura em WebM usando MediaRecorder, com download local.
- Abertura e pré-visualização local de vídeos.
- Área visual reservada para o editor; edição avançada e exportação editada ainda não implementadas.

## Testar
Abra `index.html` por uma origem segura (HTTPS ou localhost), em um navegador compatível como Chrome ou Edge. O compartilhamento de tela normalmente não funciona ao abrir o arquivo diretamente via `file://`.

## Próximas etapas
1. Implementar editor real com linha do tempo, cortes e exportação.
2. Adicionar seleção de fontes de áudio e controles de gravação.
3. Empacotar como aplicativo Windows (Tauri) se essa continuar sendo a plataforma desejada.

## Privacidade
A captura, gravação e pré-visualização são processadas no navegador. Este protótipo não envia vídeos para um servidor.

## Licença
A definir antes de uma publicação comunitária estável.
