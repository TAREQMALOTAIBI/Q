import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import Papa from "papaparse";
import {
  Bot,
  User,
  Send,
  Sparkles,
  Paperclip,
  Trash2,
  Download,
  Copy,
  Check,
  RefreshCw,
  Code2,
  FileSpreadsheet,
  ShieldCheck,
  Cpu,
  Layers,
  Terminal,
  Database,
  Sliders,
  Play,
  FileCode,
} from "lucide-react";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  fileInfo?: {
    name: string;
    rowsCount: number;
    columns: string[];
  };
}

interface QuantChatPageProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  userPlan?: string;
  onOpenPricing?: () => void;
}

export const QuantChatPage: React.FC<QuantChatPageProps> = ({
  initialPrompt,
  onClearInitialPrompt,
  userPlan = "Pro",
  onOpenPricing,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      role: "model",
      content: `مرحباً بك في **AQT | المساعد ومولد استراتيجيات التحليل الكمي (Python Quant Engine)**! 🐍⚡

أنا هنا لمساعدتك في بناء وتطوير واختبار استراتيجيات التداول الكمي ونماذج الباكتيستنغ الرياضية بلغة **Python**.`,
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [inputMessage, setInputMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [attachedFile, setAttachedFile] = useState<{
    name: string;
    rowsCount: number;
    columns: string[];
    summary: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle initial prompt from landing page
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() !== "") {
      handleSendMessage(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // Copy message content or Python code
  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Download Python file directly from code block
  const handleDownloadPython = (content: string, filename = "quant_strategy.py") => {
    // Extract code block if markdown present
    const codeMatch = content.match(/```python([\s\S]*?)```/) || content.match(/```([\s\S]*?)```/);
    const pythonCode = codeMatch ? codeMatch[1].trim() : content;

    const blob = new Blob([pythonCode], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Clear Chat
  const handleClearChat = () => {
    if (window.confirm("هل تريد مسح سجل المحادثة؟")) {
      setMessages([
        {
          id: "welcome-clean",
          role: "model",
          content: "تم مسح المحادثة. اكتب اسم النموذج الكمي أو الاستراتيجية الرياضية التي تريد توليد كود بايثون كامل لها.",
          timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setAttachedFile(null);
    }
  };

  // Export Chat as Markdown
  const handleExportChat = () => {
    const chatExport = messages
      .map(
        (m) =>
          `### ${m.role === "user" ? "👤 الباحث / المطور" : "🤖 مهندس الخوارزميات (QuantLab)"} (${m.timestamp})\n\n${m.content}\n\n---\n`
      )
      .join("\n");

    const blob = new Blob([chatExport], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QuantLab_Python_Strategy_${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle CSV file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Record<string, any>[];
        if (rows.length === 0) {
          alert("الملف فارغ أو لا يحتوي على بيانات صحيحة.");
          return;
        }

        const columns = Object.keys(rows[0] || {});
        const numericCols = columns.filter((col) =>
          rows.some((r) => typeof r[col] === "number" && !isNaN(r[col]))
        );

        const preview = rows.slice(0, 5);
        const fileSummary = `اسم ملف البيانات: ${file.name}
عدد الأسطر/المشاهدات: ${rows.length}
الأعمدة المتوفرة: ${columns.join(", ")}
الأعمدة الرقمية: ${numericCols.join(", ")}
عينة من أول 5 صفوف:
${JSON.stringify(preview, null, 2)}`;

        setAttachedFile({
          name: file.name,
          rowsCount: rows.length,
          columns,
          summary: fileSummary,
        });

        setInputMessage(`قم ببناء كود بايثون متكامل (Python Backtesting Script) لتحليل واختبار استراتيجية كمية على بيانات (${file.name}): حساب الإشارات، المقاييس الإحصائية (Sharpe, Drawdown)، ومعايير التحسين.`);
      },
      error: (err) => {
        alert(`فشل تحليل الملف: ${err.message}`);
      },
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Send message
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    let fullQuery = query;
    let fileMeta: { name: string; rowsCount: number; columns: string[] } | undefined = undefined;

    if (attachedFile) {
      fullQuery = `${query}\n\n[بيانات الملف المرفق للاختبار]:\n${attachedFile.summary}`;
      fileMeta = {
        name: attachedFile.name,
        rowsCount: attachedFile.rowsCount,
        columns: attachedFile.columns,
      };
      setAttachedFile(null);
    }

    const userMessage: ChatMessage = {
      id: "user-" + Date.now(),
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
      fileInfo: fileMeta,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const historyContext = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/quant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: fullQuery,
          history: historyContext,
        }),
      });

      const data = await res.json();
      if (data.success && data.answer) {
        const botMessage: ChatMessage = {
          id: "bot-" + Date.now(),
          role: "model",
          content: data.answer,
          timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error(data.error || "تعذر توليد كود الاستراتيجية.");
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: "err-" + Date.now(),
        role: "model",
        content: `⚠️ **خطأ في معالجة النموذج الكمي**: ${err?.message || "يرجى المحاولة مجدداً."}`,
        timestamp: new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Scientific, mathematically named algorithm templates
  const strategyTemplates = [
    {
      label: "Pairs Trading & Cointegration (Python)",
      tag: "تكامل مشترك",
      prompt: "أريد كود بايثون متكامل لاستراتيجية Pairs Trading & Cointegration Model باستخدام statsmodels لاختبار ديكي-فولر ADF وحساب Z-score مع كود باكتيست لمعامل Sharpe و Max Drawdown.",
    },
    {
      label: "Ornstein-Uhlenbeck Mean Reversion Engine",
      tag: "ارتداد للمتوسط",
      prompt: "اكتب لي كود بايثون متكامل لتطبيق نموذج Ornstein-Uhlenbeck Mean Reversion مع حساب نصف العمر (Half-Life) وتحديد مستويات الدخول والخروج ومعايير التحسين.",
    },
    {
      label: "Dual Moving Average with Dynamic ATR Stop-Loss",
      tag: "متوسطات ديناميكية",
      prompt: "أريد كود بايثون متكامل لاستراتيجية Dual Moving Average with Dynamic ATR Stop-Loss باستخدام مكتبة pandas و vectorbt مع توفير فئة Parameters لتعديل الفترات بسهولة.",
    },
    {
      label: "Kalman Filter Dynamic Hedge Ratio Generator",
      tag: "مرشح كالمان",
      prompt: "اكتب كود بايثون متكامل لتطبيق مرشح كالمان (Kalman Filter) لتقدير نسبة التحوط الديناميكية (Dynamic Beta/Hedge Ratio) بين سلسلتين زمنيتين مع الباكتيست الكامل.",
    },
    {
      label: "GARCH(1,1) Volatility Estimator & Filter",
      tag: "نمذجة التذبذب",
      prompt: "قم بصياغة كود بايثون كامل لنموذج GARCH(1,1) لتقدير وتوقع التذبذب الشرطي واستخدامه كفلتر لتعديل حجم الصفقات في الباكتيست.",
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[600px] bg-[#0f0f12] border border-[#26262b] rounded-2xl overflow-hidden shadow-2xl animate-in fade-in duration-200">
      {/* Chat Header Bar */}
      <div className="p-3.5 sm:p-4 border-b border-[#26262b] bg-[#16161a] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#f3f3f5]">
                مولد ومطور الخوارزميات الكمية (Python Quant Studio)
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
            </div>
            <p className="text-[11px] text-[#888891] hidden sm:block">
              توليد قوالب الأكواد البرمجية الكاملة، أطر الباكتيستنغ، والمعادلات الرياضية القابلة للتعديل
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {onOpenPricing && (
            <button
              onClick={onOpenPricing}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-blue-400 text-xs border border-blue-500/30 font-medium transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>الباقة: {userPlan}</span>
            </button>
          )}

          <button
            onClick={handleExportChat}
            title="تصدير الأكواد والمحادثة بتنسيق Markdown"
            className="p-2 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#888891] hover:text-[#e0e0e0] border border-[#26262b] transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handleClearChat}
            title="مسح سجل المحادثة"
            className="p-2 rounded-lg bg-[#0f0f12] hover:bg-rose-950/40 text-[#888891] hover:text-rose-400 border border-[#26262b] hover:border-rose-900/50 transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Suggested Quant Algorithm Templates Bar */}
      <div className="px-3.5 py-2.5 bg-[#121216] border-b border-[#26262b] flex items-center gap-2 overflow-x-auto text-[11px] no-scrollbar">
        <span className="text-[#666670] whitespace-nowrap flex items-center gap-1 font-medium">
          <Terminal className="w-3 h-3 text-blue-400" />
          قوالب خوارزميات بايثون:
        </span>
        {strategyTemplates.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(item.prompt)}
            disabled={isLoading}
            className="px-3 py-1 rounded-lg bg-[#16161a] hover:bg-blue-600/20 hover:border-blue-500/50 text-[#c0c0c8] hover:text-blue-300 border border-[#26262b] whitespace-nowrap transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            <span className="font-mono text-xs">{item.label}</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-[#202028] text-[#888891]">
              {item.tag}
            </span>
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm bg-[#0a0a0c]">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const hasPythonCode = msg.content.includes("```python") || msg.content.includes("```");

          return (
            <div
              key={msg.id}
              className={`flex gap-3 items-start ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                  isUser
                    ? "bg-blue-600 text-white"
                    : "bg-[#16161a] text-blue-400 border border-[#26262b]"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble Container */}
              <div className={`max-w-[92%] sm:max-w-[85%] space-y-1.5 ${isUser ? "items-end text-left" : "items-start"}`}>
                {/* File Attachment Pill */}
                {msg.fileInfo && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#16161a] border border-[#26262b] text-[11px] text-emerald-400 font-mono mb-1">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>ملف بيانات: {msg.fileInfo.name} ({msg.fileInfo.rowsCount} سطر)</span>
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl leading-relaxed relative group ${
                    isUser
                      ? "bg-blue-600 text-white rounded-tr-none shadow-md"
                      : "bg-[#16161a] text-[#e0e0e0] border border-[#26262b] rounded-tl-none font-sans shadow-sm"
                  }`}
                >
                  {/* Top Bar for Code blocks if model output */}
                  {!isUser && hasPythonCode && (
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#26262b] text-[11px]">
                      <div className="flex items-center gap-1.5 text-blue-400 font-mono font-semibold">
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Python Algorithm Template</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDownloadPython(msg.content)}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-[#0f0f12] hover:bg-[#202026] text-[#d0d0d8] border border-[#26262b] hover:text-white transition cursor-pointer"
                          title="تحميل الكود كملف .py"
                        >
                          <Download className="w-3 h-3 text-emerald-400" />
                          <span>تحميل (.py)</span>
                        </button>
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-[#0f0f12] hover:bg-[#202026] text-[#d0d0d8] border border-[#26262b] hover:text-white transition cursor-pointer"
                          title="نسخ كود البايثون"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>نسخ الكود</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {isUser ? (
                    <div className="whitespace-pre-wrap font-sans leading-relaxed">{msg.content}</div>
                  ) : (
                    <div className="markdown-body text-[#e0e0e0] leading-relaxed space-y-2.5 select-text overflow-x-auto">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}

                  {/* Copy Button on simple model messages without top bar */}
                  {!isUser && !hasPythonCode && (
                    <button
                      onClick={() => handleCopyMessage(msg.id, msg.content)}
                      className="absolute top-2.5 left-2.5 p-1 rounded bg-[#0f0f12] text-[#888891] hover:text-white border border-[#26262b] opacity-0 group-hover:opacity-100 transition cursor-pointer"
                      title="نسخ النص"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {/* Timestamp */}
                <span className="text-[10px] text-[#666670] px-1 block font-mono">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 items-center text-[#888891] text-xs animate-in fade-in">
            <div className="w-8 h-8 rounded-xl bg-[#16161a] border border-[#26262b] flex items-center justify-center text-blue-400 shadow-sm">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-[#16161a] border border-[#26262b] rounded-tl-none">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
              <span>جاري صياغة النموذج الرياضي وكتابة كود بايثون للباكتيستنغ...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Attached File Preview Bar */}
      {attachedFile && (
        <div className="px-4 py-2 bg-[#16161a] border-t border-[#26262b] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-mono">
            <FileSpreadsheet className="w-4 h-4" />
            <span>
              تم إرفاق: <strong>{attachedFile.name}</strong> ({attachedFile.rowsCount} سطر - {attachedFile.columns.length} متغير)
            </span>
          </div>
          <button
            onClick={() => setAttachedFile(null)}
            className="text-[#888891] hover:text-rose-400 text-xs transition cursor-pointer"
          >
            إلغاء الإرفاق
          </button>
        </div>
      )}

      {/* Input Box Area */}
      <div className="p-3 sm:p-4 border-t border-[#26262b] bg-[#16161a]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* File Upload Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,.txt"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="إرفاق ملف بيانات CSV لاختبار الخوارزمية"
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-[#0f0f12] hover:bg-[#202026] text-[#888891] hover:text-blue-400 border border-[#26262b] transition cursor-pointer disabled:opacity-50"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Text Input */}
          <input
            type="text"
            placeholder="اطلب كود بايثون لاستراتيجية كمية (مثال: Pairs Trading بـ ADF test، أو Mean Reversion بـ Z-Score، أو Kalman Filter)..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-[#0f0f12] border border-[#26262b] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#f3f3f5] placeholder:text-[#666670] focus:outline-none focus:border-blue-500 transition font-sans"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
            className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white shadow-lg shadow-blue-600/25 transition cursor-pointer"
            title="إرسال وتوليد الكود"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
