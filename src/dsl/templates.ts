import type { DiagramType } from "../types/diagram";

export type Template = {
  name: string;
  // One line on what the diagram shows, for the picker.
  description: string;
  type: DiagramType;
  code: string;
};

// Starting points offered by "Novo a partir de template". Each one is plain
// code so it can be edited like anything the user writes.
export const TEMPLATES: Template[] = [
  {
    name: "App web em 3 camadas",
    description:
      "CDN, servidor web, API e banco de dados dentro de uma conta AWS.",
    type: "architecture",
    code: `title Web app, three tiers
direction right

User [icon: user]
AWS [color: orange] {
  CDN [icon: aws-cloudfront]
  Web [icon: aws-ec2]
  API [icon: aws-api-gateway]
  DB [icon: aws-rds]
}

User > CDN: HTTPS
CDN > Web
Web > API: REST
API > DB: SQL`,
  },
  {
    name: "API serverless",
    description:
      "API Gateway chamando Lambda, com DynamoDB e uma fila SQS para o trabalho em segundo plano.",
    type: "architecture",
    code: `title Serverless API
direction right

Client [icon: user]
AWS [color: orange] {
  Gateway [icon: aws-api-gateway]
  Handler [icon: aws-lambda]
  Table [icon: aws-dynamodb]
  Queue [icon: aws-sqs]
  Worker [icon: aws-lambda]
}

Client > Gateway: HTTPS
Gateway > Handler
Handler > Table
Handler > Queue
Queue > Worker`,
  },
  {
    name: "Pipeline de CI/CD",
    description:
      "Do push ao deploy, com uma decisão no meio: os testes passaram?",
    type: "flowchart",
    code: `title CI/CD pipeline
direction right

Push [shape: oval]
Build
Tests pass? [shape: diamond, color: yellow]
Deploy [color: green]
Notify author [shape: document, color: red]

Push > Build > Tests pass?
Tests pass? > Deploy: yes
Tests pass? > Notify author: no`,
  },
  {
    name: "Fluxo de login",
    description:
      "Credenciais, validação e o caminho de erro que volta ao formulário.",
    type: "flowchart",
    code: `title Login flow

Start [shape: oval]
Enter credentials [shape: parallelogram]
Valid? [shape: diamond, color: yellow]
Home [color: green]
Show error [color: red]

Start > Enter credentials > Valid?
Valid? > Home: yes
Valid? > Show error: no
Show error > Enter credentials`,
  },
  {
    name: "Loja online (ER)",
    description:
      "Clientes, pedidos, itens e produtos, com chaves e relações um para muitos.",
    type: "er",
    code: `title Online store
direction right

customers [color: blue] {
  id uuid pk
  name string
  email string
}
orders [color: green] {
  id uuid pk
  customer_id uuid fk
  placed_at timestamp
}
order_items {
  order_id uuid fk
  product_id uuid fk
  quantity int
}
products [color: orange] {
  id uuid pk
  name string
  price decimal(10,2)
}

customers.id < orders.customer_id: places
orders.id < order_items.order_id
products.id < order_items.product_id`,
  },
  {
    name: "Login com token",
    description:
      "Usuário, API e banco, com ativação e um bloco alt para senha válida ou inválida.",
    type: "sequence",
    code: `title Token login
autoNumber on

User [icon: user]
API [icon: aws-api-gateway, color: blue]
DB [icon: aws-rds]

User > API: POST /login
activate API
API > DB: find user
DB --> API: user
alt [label: valid password, color: green] {
  API --> User: token
} else [label: invalid password, color: red] {
  API --> User: 401
}
deactivate API`,
  },
];
