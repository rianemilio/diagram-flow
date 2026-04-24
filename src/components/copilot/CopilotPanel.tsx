// src/components/copilot/CopilotPanel.tsx
import { useState, useRef, useEffect } from "react";
import { FaRobot, FaPaperPlane, FaTimes, FaSpinner } from "react-icons/fa";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { askCopilot } from "../../services/aiCopilot";

type Message = { role: "user" | "ai"; text: string };

export const CopilotPanel = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { nodes, edges, addNode, addEdges } = useDiagramStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Olá! Sou seu Copilot de Arquitetura. Como posso ajudar com seu diagrama hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll automático para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      const rawResponse = await askCopilot(userText, nodes, edges);

      // LIMPEZA: Remove qualquer coisa que não seja o JSON (Markdown, blocos de código)
      const jsonString = rawResponse
        .replace(/```json/gi, "")
        .replace(/```/gi, "")
        .trim();

      const json = JSON.parse(jsonString);

      if (json.type === "ACTION_CREATE") {
        json.nodes.forEach((n: any) => {
          addNode({
            ...n,
            data: {
              label: n.name || n.data?.label || "Nó",
              icon: n.icon || n.data?.icon || "FaGlobe",
              color: n.color || n.data?.color || "#D69E2E",
            },
          } as any);
        });

        // INJETA AS LINHAS (EDGES) AQUI 👇
        if (json.edges && json.edges.length > 0) {
          // Formata as arestas para o padrão do React Flow
          const formattedEdges = json.edges.map((e: any) => ({
            id: e.id || `edge-${Date.now()}-${Math.random()}`,
            source: e.source,
            target: e.target,
            animated: e.animated !== false,
            style: { stroke: "#888", strokeWidth: 2 },
          }));
          addEdges(formattedEdges);
        }

        setMessages((prev) => [
          ...prev,
          { role: "ai", text: json.message || "Pronto!" },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "ai", text: rawResponse }]);
      }
    } catch (err) {
      console.error("Erro ao processar IA:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Desculpe, recebi um formato inválido da IA. Tente novamente.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div
      className="absolute top-0 right-0 h-full flex flex-col bg-[#1e1e1e] border-l border-gray-800 shadow-2xl z-30 transition-transform duration-300"
      style={{
        width: "350px",
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
      }}
    >
      {/* HEADER COPILOT */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-[#18181b]">
        <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
          <FaRobot className="text-lg" /> AI Copilot
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <FaTimes />
        </button>
      </div>

      {/* CHAT MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar text-sm">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] ${msg.role === "user" ? "self-end" : "self-start"}`}
          >
            <span className="text-[10px] text-gray-500 mb-1 ml-1">
              {msg.role === "user" ? "Você" : "Copilot"}
            </span>
            <div
              className={`p-3 rounded-lg leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-purple-600 text-white rounded-tr-none"
                  : "bg-[#2a2a2d] text-gray-200 border border-gray-700 rounded-tl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="self-start bg-[#2a2a2d] border border-gray-700 p-3 rounded-lg rounded-tl-none flex items-center gap-2 text-gray-400">
            <FaSpinner className="animate-spin text-purple-500" /> Analisando
            diagrama...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* CHAT INPUT */}
      <div className="p-4 border-t border-gray-800 bg-[#18181b]">
        <div className="relative flex items-center">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Pergunte sobre a arquitetura..."
            className="w-full bg-[#121212] border border-gray-700 rounded-lg py-2 pl-3 pr-10 text-xs text-gray-200 outline-none focus:border-purple-500 resize-none custom-scrollbar"
            rows={2}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 text-purple-500 hover:text-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
};
