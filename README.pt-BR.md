# Diagram Flow

[English](README.md) | **Português**

Um app no navegador para desenhar diagramas de arquitetura, fluxogramas,
diagramas de sequência e de entidade-relacionamento (ER), no canvas ou como
código. A sintaxe do código segue
o diagram-as-code do [Eraser](https://www.eraser.io/).

Disponível em <https://rianemilio.github.io/diagram-flow/>. Os diagramas
ficam salvos no navegador; nada é enviado a um servidor.

![Diagram Flow no modo Código, com um diagrama de arquitetura AWS](.github/screenshot.png)

## Funcionalidades

- **Quatro tipos de diagrama**, escolhidos por diagrama:
  - **Arquitetura**: serviços de nuvem com ícones de AWS, Azure, GCP e
    tecnologias, grupos aninhados e conexões com rótulo.
  - **Fluxograma**: etapas desenhadas como formas (losango, cilindro,
    documento…).
  - **Sequência**: atores, mensagens, ativações e blocos `loop` / `alt` /
    `opt` / `par` / `break`.
  - **ER**: tabelas com colunas tipadas, chaves `pk` / `fk` (que também
    avisam ao app que o código é ER) e relações um para muitos, muitos para
    muitos… desenhadas com pé de galinha.
- **Dois modos**:
  - **Livre**: desenhe no canvas, com paleta, painel de propriedades,
    desfazer/refazer, copiar/colar e alinhamento à grade.
  - **Código**: escreva o diagrama; ele é posicionado automaticamente (ELK
    para arquitetura, fluxogramas e ER, linhas e colunas para sequências).
    Os nós ainda podem ser movidos à mão, e "Reset layout" desfaz isso.
  - Diagramas de sequência e ER também podem ser editados no canvas; cada
    edição reescreve o código.
- **Estilos**: temas claro e escuro, além de `colorMode`, `styleMode` e
  `typeface` do Eraser, incluindo um visual desenhado à mão
  (`typeface rough`).
- **Vários diagramas**, guardados no navegador, com importação de arquivos
  de código e **templates** prontos para começar. Notas entram na tela como
  `[shape: text]`.
- **Instalável e offline**: depois de uma visita o app pode ser instalado e
  abre sem rede.
- **Exportação** para PNG ou SVG (tudo ou a seleção), cópia como PNG,
  download do código ou cópia de um **link de compartilhamento** que leva o
  diagrama inteiro no fragmento da URL.
- **Funciona com qualquer LLM**: copie um prompt para um chat, ou deixe o
  Claude Code desenhar por um servidor MCP (veja abaixo).
- Pressione <kbd>?</kbd> no app para ver a sintaxe e os atalhos.

## A sintaxe em resumo

```
// Architecture
direction right
User [icon: user]
AWS [color: orange] {
  API [icon: aws-api-gateway]
  Fn [icon: aws-lambda]
}
User > API: HTTPS
API --> Fn: async [color: red]
```

```
// Flowchart: a bare name is a rectangle
Start [shape: oval]
Start > Load data > Ok? [shape: diamond]
Ok? > Load data: no
```

```
// Sequence
autoNumber on
User > API: login
activate API
alt [label: valid] {
  API --> User: token
} else [label: invalid] {
  API --> User: 401
}
deactivate API
```

```
// ER: o operador é a cardinalidade (> muitos para um, < um para muitos,
// - um para um, <> muitos para muitos)
users [color: blue] {
  id string pk
  team_id string fk
}
teams { id string pk, name string }
users.team_id > teams.id: member of
```

As conexões usam `>`, `<`, `<>` e `-`, ou `-->`, `<--`, `<-->` e `--` para
linhas tracejadas.

## Diagramas com uma LLM

### O menu IA

Sem chave de API nem backend: o app passa o trabalho para qualquer chat de
LLM e recebe a resposta de volta.

1. **IA → Copiar prompt para LLM** copia um prompt com a sintaxe do tipo do
   diagrama aberto, os slugs de ícones mais usados e o código atual (ou um
   aviso para começar do zero).
2. Cole no ChatGPT, no Claude ou em outro chat e escreva o pedido no fim,
   abaixo de `## Request`.
3. **IA → Colar resposta da LLM…** recebe a resposta inteira, extrai o
   bloco de código e mostra se ele é válido. Depois, substitua o diagrama
   aberto (dá para desfazer) ou abra como um novo, com o nome do `title`.

### Direto de um chat, com o llms.txt

O app publicado serve o
[`llms.txt`](https://rianemilio.github.io/diagram-flow/llms.txt): a
sintaxe de cada tipo de diagrama, os ícones mais usados e como devolver um
diagrama como link. Peça a um chat com acesso à web (Claude, ChatGPT) que
leia o arquivo e desenhe o que precisa; ele responde com um link como

```
https://rianemilio.github.io/diagram-flow/#code=title%20Shop%0AUser%20%3E%20API
```

que abre o código como um diagrama novo, já com o layout automático. O
código não é validado antes de o link abrir: o app mostra os erros no
editor.

### Servidor MCP para o Claude Code

`mcp/` é um servidor MCP local que dá ao Claude as ferramentas do próprio
app:

| Ferramenta | O que faz |
| --- | --- |
| `diagram_syntax` | A sintaxe de um tipo de diagrama e os ícones populares |
| `search_icons` | Busca nos ~1.200 ícones por nome, categoria ou slug |
| `validate_diagram` | Erros de sintaxe e ícones desconhecidos, por linha |
| `create_diagram_link` | Valida o código e devolve um link que o abre no app |
| `read_diagram_link` | Devolve o código por trás de um link, para editá-lo |

Ele funciona por links de compartilhamento, então o app não muda e os
diagramas continuam no navegador. Para usar:

1. `npm run build:mcp` gera `dist-mcp/server.js` (de novo depois de mudar o
   código do app).
2. Suba o app (`npm run dev`) e abra o Claude Code nesta pasta. Ele acha o
   servidor no `.mcp.json` e pede para aprová-lo.
3. Peça um diagrama; o Claude responde com um link. Para mudar um que já
   existe, cole o link dele (**Exportar → Copiar link do diagrama**) e diga
   o que mudar.

Os links apontam para `http://localhost:5173/`; defina `DIAGRAM_APP_URL`
para usar outro endereço, como o do GitHub Pages. No Claude Desktop,
adicione o mesmo servidor com o caminho absoluto de `dist-mcp/server.js`.

## Desenvolvimento

Requer Node.js 20 ou superior.

```sh
npm install
npm run dev      # servidor de dev em http://localhost:5173
npm test         # testes unitários (Vitest)
npm run lint
npm run format   # formata src/ e mcp/ com Prettier (format:check para verificar)
npm run build    # checa tipos e gera o build em dist/
npm run build:mcp  # gera o servidor MCP em dist-mcp/
```

Com Docker, `docker compose up` sobe o servidor de dev na porta 5173.

### Estrutura

- `src/dsl/` – parsers, serializer e layout do código (`sequence/` e `er/`
  para esses tipos de diagrama)
- `src/components/` – canvas, nós, conexões, painéis, barra lateral e
  cabeçalho
- `src/hooks/` – stores (diagrama, biblioteca, configurações) e
  comportamento do editor
- `src/llm/` – o prompt para chats de LLM, o `llms.txt` e os ícones que eles listam
- `mcp/` – o servidor MCP e suas ferramentas
- `public/icons/` – arquivos de ícones, listados no build por um plugin do
  Vite

## Deploy

Todo push na `main` roda os testes, faz o build com `BASE_PATH` definido
como o nome do repositório e publica `dist/` no GitHub Pages
(`.github/workflows/deploy.yml`).
