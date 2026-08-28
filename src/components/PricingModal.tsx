import React, { useState } from "react";
import { PricingPlan } from "./HomePage";
import {
  X,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Sparkles,
  Zap,
  ArrowLeft,
  Lock,
} from "lucide-react";

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PricingPlan | null;
  onConfirmPlan: (planId: string) => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  plan,
  onConfirmPlan,
}) => {
  const [email, setEmail] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !plan) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      onConfirmPlan(plan.id);
      setIsSuccess(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#0f0f12] border border-[#26262b] w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-2xl text-[#e0e0e0] relative space-y-6"
        dir="rtl"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-1.5 rounded-lg bg-[#16161a] hover:bg-[#202026] text-[#888891] hover:text-[#e0e0e0] border border-[#26262b] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#f3f3f5]">
              تم تفعيل {plan.name} بنجاح!
            </h3>
            <p className="text-xs text-[#888891] max-w-sm mx-auto">
              أصبح بإمكانك الآن الاستفادة من جميع الميزات المتقدمة واستشارات الذكاء الاصطناعي الكمي بلا حدود.
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-400 border border-blue-500/30 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>تأكيد الاشتراك</span>
              </div>
              <h2 className="text-xl font-bold text-[#f3f3f5]">
                الاشتراك في {plan.name}
              </h2>
              <p className="text-xs text-[#888891] mt-1">
                {plan.description}
              </p>
            </div>

            {/* Plan Price Summary */}
            <div className="bg-[#16161a] border border-[#26262b] rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#888891] block">السعر الشهري للباقة:</span>
                <span className="text-2xl font-black font-mono text-[#f3f3f5]">
                  ${plan.monthlyPrice === 0 ? "0 (مجاني)" : `${plan.monthlyPrice} / شهرياً`}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
            </div>

            {/* Plan Highlights */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-[#888891] uppercase tracking-wider block">
                أبرز المميزات المتضمنة:
              </span>
              <div className="space-y-1.5">
                {plan.features.slice(0, 4).map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-[#d0d0d8]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <label className="text-xs text-[#888891] block mb-1.5">
                  البريد الإلكتروني للباحث / المشترك:
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@university.edu أو name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0a0a0c] border border-[#26262b] rounded-xl px-3.5 py-2.5 text-xs text-[#f3f3f5] placeholder:text-[#666670] focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#888891]">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>إلغاء الاشتراك متاح في أي وقت دون أي التزام أو رسوم إضافية.</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>تأكيد والبدء الفوري</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
