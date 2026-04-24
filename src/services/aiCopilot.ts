import { GoogleGenAI } from "@google/genai";
import type { AppNode, AppEdge } from "../types/diagram";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = new GoogleGenAI({
  apiKey: API_KEY || "",
});

export const askCopilot = async (
  userPrompt: string,
  nodes: AppNode[],
  edges: AppEdge[],
): Promise<string> => {
  if (!API_KEY) {
    return "Erro: Chave da API (VITE_GEMINI_API_KEY) não encontrada no .env.";
  }

  try {
    // Simplificamos o diagrama
    const diagramContext = nodes.map((n) => ({
      id: n.id,
      type: n.type,
      name: n.data.label,
      parentZone: n.parentId
        ? nodes.find((p) => p.id === n.parentId)?.data.label
        : "Nenhuma",
    }));

    const connections = edges.map((e) => {
      const source = nodes.find((n) => n.id === e.source)?.data.label;
      const target = nodes.find((n) => n.id === e.target)?.data.label;
      return `${source} -> ${target}`;
    });

    const systemPrompt = `
Você é um Arquiteto Cloud. Responda APENAS em JSON puro, sem markdown.
Para pedidos de CRIAÇÃO de arquitetura, retorne ESTRITAMENTE:
{
  "type": "ACTION_CREATE",
  "message": "Mensagem curta explicando o que fez",
  "nodes":[
    { "id": "z1", "type": "zone", "position": { "x": 100, "y": 100 }, "style": { "width": 300, "height": 300 }, "data": { "label": "App Layer", "color": "#3182CE" } },
    { "id": "s1", "type": "service", "parentId": "z1", "position": { "x": 20, "y": 50 }, "data": { "label": "Mobile App", "icon": "FaMobileAlt" } },
    { "id": "z2", "type": "zone", "position": { "x": 500, "y": 100 }, "style": { "width": 300, "height": 300 }, "data": { "label": "Backend", "color": "#D69E2E" } },
    { "id": "s2", "type": "service", "parentId": "z2", "position": { "x": 20, "y": 50 }, "data": { "label": "API Gateway", "icon": "API Gateway" } }
  ],
  "edges":[
    { "id": "e1", "source": "s1", "target": "s2", "animated": true }
  ]
}

REGRAS:
1. SEMPRE crie ícones de serviço (type: "service") DENTRO das zonas (usando parentId).
2. SEMPRE crie "edges" conectando os serviços.
3. Para ícones genéricos use: FaMobileAlt, FaLaptop, FaUser, FaGlobe, FaDatabase.
4. Para nuvem use nomes óbvios como: "Cloud SQL", "Amazon S3", "Cloud Run", "AWS Lambda".
`;

    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${systemPrompt}\n\nPergunta do usuário: ${userPrompt}`,
            },
          ],
        },
      ],
    });

    return response.text ?? "Sem resposta da IA.";
  } catch (error) {
    console.error("Erro no Copilot:", error);
    return "Desculpe, ocorreu um erro ao analisar sua arquitetura. Tente novamente.";
  }
};
