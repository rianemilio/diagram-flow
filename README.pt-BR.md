# Diagram Flow

[English](README.md) | **Português**

Um app no navegador para desenhar diagramas de arquitetura, fluxogramas e
diagramas de sequência, no canvas ou como código. A sintaxe do código segue
o diagram-as-code do [Eraser](https://www.eraser.io/).

Disponível em <https://rianemilio.github.io/diagram-flow/>. Os diagramas
ficam salvos no navegador; nada é enviado a um servidor.

![Diagram Flow no modo Código, com um diagrama de arquitetura AWS](.github/screenshot.png)

## Funcionalidades

- **Três tipos de diagrama**, escolhidos por diagrama:
  - **Arquitetura**: serviços de nuvem com ícones de AWS, Azure, GCP e
    tecnologias, grupos aninhados e conexões com rótulo.
  - **Fluxograma**: etapas desenhadas como formas (losango, cilindro,
    documento…).
  - **Sequência**: atores, mensagens, ativações e blocos `loop` / `alt` /
    `opt` / `par` / `break`.
- **Dois modos**:
  - **Livre**: desenhe no canvas, com paleta, painel de propriedades,
    desfazer/refazer, copiar/colar e alinhamento à grade.
  - **Código**: escreva o diagrama; ele é posicionado automaticamente (ELK
    para arquitetura e fluxogramas, linhas e colunas para sequências). Os
    nós ainda podem ser movidos à mão, e "Reset layout" desfaz isso.
  - Diagramas de sequência também podem ser editados no canvas; cada edição
    reescreve o código.
- **Estilos**: temas claro e escuro, além de `colorMode`, `styleMode` e
  `typeface` do Eraser, incluindo um visual desenhado à mão
  (`typeface rough`).
- **Vários diagramas**, guardados no navegador, com importação de arquivos
  de código.
- **Exportação** para PNG ou SVG (tudo ou a seleção), cópia como PNG,
  download do código ou cópia de um **link de compartilhamento** que leva o
  diagrama inteiro no fragmento da URL.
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

As conexões usam `>`, `<`, `<>` e `-`, ou `-->`, `<--`, `<-->` e `--` para
linhas tracejadas.

## Desenvolvimento

Requer Node.js 20 ou superior.

```sh
npm install
npm run dev      # servidor de dev em http://localhost:5173
npm test         # testes unitários (Vitest)
npm run lint
npm run format   # formata src/ com Prettier (format:check para verificar)
npm run build    # checa tipos e gera o build em dist/
```

Com Docker, `docker compose up` sobe o servidor de dev na porta 5173.

### Estrutura

- `src/dsl/` – parsers, serializer e layout do código (`sequence/` para
  diagramas de sequência)
- `src/components/` – canvas, nós, conexões, painéis, barra lateral e
  cabeçalho
- `src/hooks/` – stores (diagrama, biblioteca, configurações) e
  comportamento do editor
- `public/icons/` – arquivos de ícones, listados no build por um plugin do
  Vite

## Deploy

Todo push na `main` roda os testes, faz o build com `BASE_PATH` definido
como o nome do repositório e publica `dist/` no GitHub Pages
(`.github/workflows/deploy.yml`).
