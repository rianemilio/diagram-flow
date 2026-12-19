import type { DiagramType } from "../../types/diagram";

export type Shortcut = { keys: string; action: string };

export const SHORTCUTS: Shortcut[] = [
  { keys: "Ctrl Z", action: "Desfazer" },
  { keys: "Ctrl Shift Z  ·  Ctrl Y", action: "Refazer" },
  { keys: "Ctrl A", action: "Selecionar tudo" },
  { keys: "Ctrl C  ·  Ctrl V", action: "Copiar e colar (modo livre)" },
  { keys: "Ctrl D", action: "Duplicar a seleção (modo livre)" },
  { keys: "Delete  ·  Backspace", action: "Excluir a seleção" },
  { keys: "Duplo clique", action: "Renomear um elemento ou rotular conexão" },
  { keys: "Arrastar de uma alça", action: "Conectar dois elementos" },
  { keys: "?", action: "Abrir esta ajuda" },
];

// One syntax topic: what it does and a sample to copy.
export type SyntaxTopic = { title: string; code: string };

const CONNECTIONS: SyntaxTopic = {
  title: "Conexões: > < <> - (sólidas) e --> <-- <--> -- (tracejadas)",
  code: "User > API: HTTPS\nAPI > Fn, Queue\nFn --> DB: async [color: red]",
};

const STYLE: SyntaxTopic = {
  title: "Estilo do diagrama",
  code: "title Meu diagrama\ncolorMode bold      // pastel, bold, outline\nstyleMode plain     // shadow, plain, watercolor\ntypeface rough      // clean, mono, rough",
};

export const SYNTAX: Record<DiagramType, SyntaxTopic[]> = {
  architecture: [
    {
      title: "Elementos com ícone, cor e rótulo",
      code: "API [icon: aws-api-gateway]\nDB [icon: aws-rds, label: Banco principal]",
    },
    {
      title: "Grupos aninhados",
      code: "AWS [color: orange] {\n  VPC {\n    Fn [icon: aws-lambda]\n  }\n}",
    },
    CONNECTIONS,
    {
      title: "Direção e legenda",
      code: "direction down      // right, down, left, up\nlegend [position: bottom-left] {\n  [connection: -->, label: Assíncrono]\n  [color: red, label: Crítico]\n}",
    },
    STYLE,
  ],
  flowchart: [
    {
      title: "Passos: um nome solto é um retângulo",
      code: "Início [shape: oval]\nLer dados\nOk? [shape: diamond, color: yellow]",
    },
    {
      title: "Formas",
      code: "rectangle, oval, ellipse, diamond, cylinder, document,\nhexagon, parallelogram, trapezoid, triangle, star,\ntext (só o rótulo, como uma nota)",
    },
    {
      title: "Decisões e laços",
      code: "Início > Ler dados > Ok?\nOk? > Salvar: sim\nOk? > Ler dados: não",
    },
    { ...CONNECTIONS, title: "Conexões, como na arquitetura" },
    STYLE,
  ],
  er: [
    {
      title: "Tabelas: colunas com tipo e chave (pk, fk)",
      code: "users [color: blue] {\n  id string pk\n  name string\n  team_id string fk\n}\nteams { id string pk, name string }",
    },
    {
      title: "Relações: > muitos→um, < um→muitos, - um→um, <> muitos↔muitos",
      code: "users.team_id > teams.id\nusers.id < posts.user_id: escreve\nprofiles.id - users.id",
    },
    {
      title: "Direção e estilo",
      code: "direction down\ntitle Loja\ncolorMode bold\ntypeface rough",
    },
  ],
  sequence: [
    {
      title: "Atores: colunas na ordem em que aparecem",
      code: "User [icon: user]\nAPI [icon: aws-api-gateway, color: blue]",
    },
    {
      title: "Mensagens, de cima para baixo",
      code: "User > API: login\nAPI --> User: token\nAPI > API: valida",
    },
    {
      title: "Ativação e numeração",
      code: "autoNumber on\nactivate API\nUser > API: pedido\ndeactivate API",
    },
    {
      title: "Blocos: loop, alt/else, opt, par/and, break",
      code: "alt [label: válido, color: green] {\n  API > DB: salva\n} else [label: inválido] {\n  API --> User: erro\n}",
    },
    STYLE,
  ],
};
