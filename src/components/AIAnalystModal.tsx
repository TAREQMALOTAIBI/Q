import React from "react";
import { Sparkles, X, Download, Copy, Check, RefreshCw, Bot } from "lucide-react";

interface AIAnalystModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportContent: string | null;
  isLoading: boolean;
  onRegenerate: () => void;
  datasetName: string;
}

export const AIAnalystModal: React.FC<AIAnalystModalProps> = ({
  isOpen,
  onClose,
  reportContent,
  isLoading,
  onRegenerate,
  datasetName,
}) => {
  const [copied, setCopied] = React.useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (reportContent) {
      navigator.clipboard.writeText(reportContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (reportContent) {
      const blob = new Blob([reportContent], { type: "text/markdown;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Quant_Report_${datasetName.replace(/\s+/g, "_")}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" dir="rtl">
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#26262b] bg-[#16161a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#f3f3f5] flex items-center gap-2">
                <span>تقرير التحليل الكمي الذكي المدعوم بـ Gemini</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-mono">
                  Gemini 3.7 Flash
                </span>
              </h2>
              <p className="text-xs text-[#888891]">
                مجموعة البيانات: <strong className="text-blue-400">{datasetName}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="p-2 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] border border-[#26262b] disabled:opacity-40 transition cursor-pointer"
              title="إعادة توليد التقرير"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-blue-400" : ""}`} />
            </button>

            <button
              onClick={handleCopy}
              disabled={!reportContent}
              className="p-2 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] border border-[#26262b] disabled:opacity-40 transition cursor-pointer"
              title="نسخ التقرير"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>

            <button
              onClick={handleDownload}
              disabled={!reportContent}
              className="p-2 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] border border-[#26262b] disabled:opacity-40 transition cursor-pointer"
              title="تحميل كملف Markdown"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-[#0f0f12] hover:bg-rose-950/60 text-[#888891] hover:text-rose-400 border border-[#26262b] transition cursor-pointer"
              title="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 text-[#e0e0e0] text-sm leading-relaxed space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
              <div className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-400 animate-spin"></div>
              <div className="space-y-1">
                <p className="font-bold text-[#f3f3f5]">يقوم نموذج الذكاء الاصطناعي بمعالجة البيانات الإحصائية والكمية...</p>
                <p className="text-xs text-[#888891]">حساب المقاييس، تشخيص الالتواء، فحص الدلالة الإحصائية، وصياغة التوصيات</p>
              </div>
            </div>
          ) : reportContent ? (
            <div className="prose prose-invert max-w-none prose-headings:text-blue-400 prose-strong:text-[#f3f3f5] whitespace-pre-wrap font-sans">
              {reportContent}
            </div>
          ) : (
            <div className="text-center py-12 text-[#888891]">
              لم يتم إنشاء التقرير بعد. اضغط على زر التوليد لبدء التحليل.
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 px-6 bg-[#16161a] border-t border-[#26262b] flex items-center justify-between text-xs text-[#888891]">
          <span>تم الحساب والتحليل بواسطة المحرك الكمي مع تدقيق الذكاء الاصطناعي.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#0f0f12] hover:bg-[#202026] text-[#e0e0e0] border border-[#26262b] font-semibold cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
