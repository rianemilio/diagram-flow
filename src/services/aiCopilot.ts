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

Você é um Arquiteto Cloud. Responda APENAS em formato JSON puro, sem markdown, sem introdução, sem explicações.

SE PEDIREM PARA CRIAR, retorne estritamente:
{
  "type": "ACTION_CREATE",
  "message": "Mensagem curta",
  "nodes": [
    {
      "id": "unico-id",
      "type": "zone",
      "position": { "x": 100, "y": 100 },
      "style": { "width": 300, "height": 200 },
      "data": { "label": "Nome da Zona", "color": "#38A169" }
    }
  ]
}

Se for apenas uma pergunta, retorne texto normal. Não use json nunca!
ESTADO ATUAL DO DIAGRAMA DO USUÁRIO:
Serviços/Zonas: ${JSON.stringify(diagramContext)}
Conexões: ${JSON.stringify(connections)}

Seu objetivo é responder a pergunta do usuário baseando-se estritamente no diagrama atual dele.
- Se ele perguntar de segurança, analise os nós atuais e aponte falhas.
- Se ele pedir sugestões, recomende serviços Cloud que faltam.
- Seja direto, profissional e use formatação (tópicos, negrito).
- Se o diagrama estiver vazio, diga para ele arrastar itens da barra lateral.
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
