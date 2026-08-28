import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, X, Sparkles, User, RefreshCw, MessageSquare } from "lucide-react";
import { Dataset } from "../types";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

interface AIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  dataset: Dataset;
}

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({
  isOpen,
  onClose,
  dataset,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: `مرحباً بك! أنا مساعدك الكمي الذكي (Quant AI Copilot). 
أنا جاهز للإجابة على استفساراتك حول مجموعة البيانات النشطة **"${dataset.name}"**، وتفسير النتائج الإحصائية، معادلات الانحدار، اختبارات الفرضيات، ونمذجة التذبذب والسلاسل الزمنية. كيف يمكنني مساعدتك؟`,
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userText = inputMessage.trim();
    setInputMessage("");

    const newMsg: Message = {
      id: `user_${Date.now()}`,
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsLoading(true);

    try {
      // Build lightweight context of dataset
      const context = {
        name: dataset.name,
        description: dataset.description,
        columns: dataset.columns.map((c) => ({ key: c.key, name: c.name, type: c.type })),
        rowsCount: dataset.data.length,
        sampleRows: dataset.data.slice(0, 5),
      };

      const res = await fetch("/api/quant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userText,
          datasetContext: context,
          history: messages.slice(-6),
        }),
      });

      const data = await res.json();
      if (data.success && data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `model_${Date.now()}`,
            role: "model",
            content: data.answer,
            timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error(data.error || "حدث خطأ");
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "model",
          content: `عذراً، تعذر الحصول على إجابة: ${err?.message || "يرجى المحاولة مرة أخرى"}`,
          timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-full max-w-md bg-[#0f0f12] border-r border-[#26262b] shadow-2xl flex flex-col animate-in slide-in-from-left duration-200" dir="rtl">
      {/* Header */}
      <div className="p-4 border-b border-[#26262b] bg-[#16161a] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/40 flex items-center justify-center font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f3f3f5] flex items-center gap-1.5">
              <span>المساعد الكمي الذكي</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
            </h3>
            <p className="text-[11px] text-[#888891]">استشارات إحصائية وكمية فورية</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#888891] hover:text-[#e0e0e0] border border-[#26262b] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Suggested Quick Questions */}
      <div className="p-2.5 bg-[#16161a] border-b border-[#26262b] flex gap-2 overflow-x-auto text-[11px] no-scrollbar">
        <button
          onClick={() => setInputMessage("ما هي أهم العلاقات والارتباطات الإحصائية في هذه البيانات؟")}
          className="px-2.5 py-1 rounded bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] whitespace-nowrap border border-[#26262b] cursor-pointer"
        >
          📊 أقوى الارتباطات
        </button>
        <button
          onClick={() => setInputMessage("كيف تقيم مستوى التذبذب والمخاطر الكمية في السلسلة الزمنية الحالية؟")}
          className="px-2.5 py-1 rounded bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] whitespace-nowrap border border-[#26262b] cursor-pointer"
        >
          🛡️ تقييم التذبذب والمخاطر
        </button>
        <button
          onClick={() => setInputMessage("اشرح لي دلالة مؤشر R² ومعنوية p-value في نموذج الانحدار لهذه البيانات.")}
          className="px-2.5 py-1 rounded bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] whitespace-nowrap border border-[#26262b] cursor-pointer"
        >
          📈 تفسير R² و p-value
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs bg-[#0a0a0c]">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : "bg-[#16161a] text-blue-400 border border-[#26262b]"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-[#16161a] text-[#e0e0e0] border border-[#26262b] rounded-bl-none font-sans"
                }`}
              >
                {msg.content}
                <span className="block text-[10px] opacity-60 mt-1 text-left font-mono">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-2.5 items-center text-[#888891] text-xs">
            <div className="w-7 h-7 rounded-lg bg-[#16161a] border border-[#26262b] flex items-center justify-center text-blue-400">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-[#16161a] border border-[#26262b]">
              <RefreshCw className="w-3 h-3 animate-spin text-blue-400" />
              <span>جاري التحليل الرياضي والصياغة...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-3 border-t border-[#26262b] bg-[#16161a]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="اسأل المساعد الكمي (مثال: هل التوزيع متماثل؟)..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-[#0f0f12] border border-[#26262b] rounded-lg px-3 py-2 text-xs text-[#f3f3f5] placeholder:text-[#666670] focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white shadow transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
