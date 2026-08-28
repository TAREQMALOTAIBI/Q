import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  CheckCircle2,
  XCircle,
  Zap,
  Shield,
  Layers,
  BarChart3,
  Cpu,
  Calculator,
  ArrowLeft,
  ChevronDown,
  HelpCircle,
  CreditCard,
  Building,
  GraduationCap,
  Code2,
  Terminal,
  Database,
  Sliders,
  ShieldCheck,
  FileCode,
  FileSpreadsheet,
} from "lucide-react";

interface HomePageProps {
  onNavigateToChat: (initialPrompt?: string) => void;
  onSelectPlan: (plan: PricingPlan) => void;
}

export interface PricingPlan {
  id: string;
  name: string;
  nameEn: string;
  badge?: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  icon: any;
  features: string[];
  recommended?: boolean;
  ctaText: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "باقة الباحث والمطور المبتدئ",
    nameEn: "Quant Starter / Academic",
    description: "مثالية للطلاب ومطوري الخوارزميات المبتدئين لتوليد نماذج بايثون الرياضية والإحصائية الأساسية.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    icon: GraduationCap,
    features: [
      "50 استفسار وتوليد كود شهرياً عبر المساعد الكمي",
      "قوالب بايثون الأساسية (Moving Averages, RSI, Z-Score)",
      "أكواد الإحصاء الوصفي واختبارات الفرضيات (t-test, ANOVA)",
      "تحليل واختبار ملفات CSV حتى 1,000 سطر",
      "تصدير الأكواد بصيغة Python (.py) و Markdown",
      "دعم كامل لتشغيل وتعديل الأكواد في بيئتك المحلية",
    ],
    ctaText: "ابدأ مجاناً الآن",
  },
  {
    id: "pro",
    name: "باقة مطور الخوارزميات المحترف",
    nameEn: "Pro Quant Developer",
    badge: "الأكثر طلباً",
    recommended: true,
    description: "مصممة لمطوري النماذج الكمية والباحثين الذين يحتاجون لأكواد بايثون متقدمة وأطر باكتيست متكاملة.",
    monthlyPrice: 29,
    yearlyPrice: 24, // billed annually
    icon: Zap,
    features: [
      "توليد غير محدود لأكواد واستراتيجيات بايثون الكمية",
      "نماذج متقدمة: Pairs Trading & Cointegration و Ornstein-Uhlenbeck",
      "نماذج مرشح كالمان (Kalman Filter) وتنبؤ التذبذب GARCH",
      "أطر باكتيستنغ متكاملة (VectorBT, Backtesting.py, Pandas)",
      "هيكلة المعايير القابلة للتحسين التلقائي (Hyperparameters Tuning)",
      "تصدير واستيراد استراتيجيات مخصصة للبيانات الكبيرة",
      "دعم فني متخصص لمراجعة وتدقيق الأكواد الرياضية",
    ],
    ctaText: "اشترك في باقة Pro",
  },
  {
    id: "enterprise",
    name: "باقة المؤسسات ومختبرات الأبحاث",
    nameEn: "Enterprise & Research Labs",
    description: "حل متكامل لمختبرات الأبحاث الكمية والمؤسسات مع خوادم مكرسة وحلول مخصصة.",
    monthlyPrice: 99,
    yearlyPrice: 79,
    icon: Building,
    features: [
      "كل مميزات باقة Pro لمستخدمين متعددين (حتى 10 مقاعد)",
      "واجهات برمجة تطبيقات (API) لتوليد الأكواد آلياً ودمجها في أنظمتكم",
      "بناء أطر باكتيست مخصصة للبيانات الضخمة (High-Frequency / Multi-Asset)",
      "اتفاقية مستوى الخدمة المضمونة (SLA 99.9%)",
      "مدير حساب تقني مخصص واستشارات هندسية كمية",
      "إمكانية الدفع عبر الفواتير الرسمية والتحويل البنكي للمؤسسات",
    ],
    ctaText: "تواصل للاشتراك المؤسسي",
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigateToChat, onSelectPlan }) => {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const quickPrompts = [
    {
      title: "Pairs Trading & Cointegration (Python)",
      category: "تكامل مشترك",
      prompt: "أريد كود بايثون متكامل لاستراتيجية Pairs Trading & Cointegration Model باستخدام statsmodels لاختبار ديكي-فولر ADF وحساب Z-score مع كود باكتيست لمعامل Sharpe و Max Drawdown.",
      icon: Terminal,
    },
    {
      title: "Ornstein-Uhlenbeck Mean Reversion Engine",
      category: "ارتداد للمتوسط",
      prompt: "اكتب لي كود بايثون متكامل لتطبيق نموذج Ornstein-Uhlenbeck Mean Reversion مع حساب نصف العمر (Half-Life) وتحديد مستويات الدخول والخروج ومعايير التحسين.",
      icon: Cpu,
    },
    {
      title: "Dual Moving Average with Dynamic ATR Stop-Loss",
      category: "متوسطات ديناميكية",
      prompt: "أريد كود بايثون متكامل لاستراتيجية Dual Moving Average with Dynamic ATR Stop-Loss باستخدام مكتبة pandas و vectorbt مع توفير فئة Parameters لتعديل الفترات بسهولة.",
      icon: Layers,
    },
    {
      title: "Kalman Filter Dynamic Hedge Ratio Generator",
      category: "مرشح كالمان",
      prompt: "اكتب كود بايثون متكامل لتطبيق مرشح كالمان (Kalman Filter) لتقدير نسبة التحوط الديناميكية (Dynamic Beta/Hedge Ratio) بين سلسلتين زمنيتين مع الباكتيست الكامل.",
      icon: Code2,
    },
  ];

  const faqs = [
    {
      q: "ما هي صيغة وطبيعة الأكواد المولدة عبر المنصة؟",
      a: "توفر المنصة قوالب برمجية كاملة وقابلة للتشغيل المباشر بلغة Python، تشمل جلب البيانات، حساب المؤشرات الرياضية، تطبيق شروط الاستراتيجية، وحساب مقاييس الأداء (Sharpe, Drawdown, Returns).",
    },
    {
      q: "ما هي المكتبات البرمجية المستخدمة في أكواد بايثون؟",
      a: "نعتمد على المعايير القياسية العالمية في التحليل الكمي باستخدام Python: pandas, numpy, scipy, statsmodels, vectorbt, backtesting.py, scikit-learn, و ta-lib. جميع الأكواد مكتوبة بطريقة تركيبية (Modular) ونظيفة وسهلة التعديل.",
    },
    {
      q: "هل يمكنني تعديل المعايير (Hyperparameters) للاستراتيجيات؟",
      a: "نعم تماماً! كل كود يتم توليده يحتوي على فئة معايير (Parameters Class) أو متغيرات في الرأس (مثل فترات المتوسط، عتبات Z-score، ونسب وقف الخسارة) لتمكينك من فحص حساسية النموذج وإجراء التحسين الذاتي (Optimization).",
    },
    {
      q: "هل يمكنني تصدير الأكواد بصيغة Python مباشرة؟",
      a: "نعم، يمكنك نسخ الأكواد مباشرة أو تحميلها بضغطة زر كملف `.py` جاهز للتشغيل في بيئة التطوير الخاصة بك (Jupyter Notebook, VS Code, أو خوادمك السحابية).",
    },
  ];

  return (
    <div className="space-y-16 pb-12 animate-in fade-in duration-300">
      {/* Hero Section */}
      <section className="relative pt-6 pb-10 sm:pt-10 sm:pb-16 text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10"></div>

        {/* Feature Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16161a] border border-[#26262b] text-blue-400 text-xs font-medium mb-6">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>محرك النماذج الكمية وهندسة الخوارزميات بلغة Python</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#f3f3f5] tracking-tight max-w-4xl mx-auto leading-[1.25]">
          مولد ومطور الخوارزميات واستراتيجيات <br />
          <span className="text-blue-500">التحليل الكمي بلغة Python</span>
        </h1>

        <p className="mt-5 text-sm sm:text-base text-[#888891] max-w-2xl mx-auto leading-relaxed">
          توليد قوالب كود برمجية كاملة، أطر باكتيستنغ رياضية، ومعايير قابلة للتحسين (Optimizable & Parameterized) لتمكينك من اختبار أفكارك البحثية والكمية بنفسك.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <button
            onClick={() => onNavigateToChat()}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all hover:scale-102 cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>ابدأ توليد أكواد الاستراتيجيات الآن</span>
            <ArrowLeft className="w-4 h-4" />
          </button>

          <a
            href="#strategy-templates"
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#16161a] hover:bg-[#202026] text-[#e0e0e0] border border-[#26262b] font-medium text-sm transition cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-blue-400" />
            <span>استعراض نماذج الأكواد</span>
          </a>
        </div>
      </section>

      {/* Core Features Bento */}
      <section className="space-y-6">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-[#f3f3f5]">
            قدرات ومميزات محرك التحليل الكمي
          </h2>
          <p className="text-xs sm:text-sm text-[#888891] mt-2">
            بيئة برمجية متكاملة مصممة لتسريع تطوير واختبار النماذج الرياضية واستراتيجيات الباكتيستنغ
          </p>
        </div>

        {/* 3 Core Rules Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0f0f12] border border-[#26262b] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 border border-blue-500/30 flex items-center justify-center mb-4 font-bold">
                <FileCode className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#f3f3f5] mb-2">أكواد بايثون كاملة وقابلة للتشغيل</h3>
              <p className="text-xs text-[#888891] leading-relaxed">
                تحصل على كود Python متكامل ونظيف يتضمن استيراد المكتبات، معالجة البيانات، بناء شروط الاستراتيجية، وحساب النتائج الإحصائية ومعدل شارب وأقصى هبوط.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1f1f26] text-[11px] text-blue-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full Python Source Code</span>
            </div>
          </div>

          <div className="bg-[#0f0f12] border border-[#26262b] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-600/15 text-purple-400 border border-purple-500/30 flex items-center justify-center mb-4 font-bold">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#f3f3f5] mb-2">نماذج رياضية وإحصائية رصينة</h3>
              <p className="text-xs text-[#888891] leading-relaxed">
                تطبيق نماذج متقدمة مثل التكامل المشترك (Cointegration & Pairs Trading)، الارتداد للمتوسط (Ornstein-Uhlenbeck)، مرشح كالمان، ونماذج التذبذب الشرطي GARCH.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1f1f26] text-[11px] text-purple-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Scientific & Quantitative Models</span>
            </div>
          </div>

          <div className="bg-[#0f0f12] border border-[#26262b] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-600/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mb-4 font-bold">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#f3f3f5] mb-2">معايير قابلة للتحسين والضبط</h3>
              <p className="text-xs text-[#888891] leading-relaxed">
                هيكلة واضحة للمعايير والمتغيرات عبر فئات مخصصة (Parameters Class)، مما يتيح لك فحص الحساسية وتعديل الأرقام واختبار النتائج في بيئتك بسهولة.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1f1f26] text-[11px] text-emerald-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Tunable Hyperparameters</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Strategy Code Templates Bento */}
      <section id="strategy-templates" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#f3f3f5] flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>قوالب خوارزميات بايثون الجاهزة للبدء السريع</span>
            </h2>
            <p className="text-xs text-[#888891] mt-0.5">
              انقر على أي نموذج لتوليد الكود البرمجي الكامل في التشات لنسخه وتعديله
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickPrompts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                onClick={() => onNavigateToChat(item.prompt)}
                className="bg-[#0f0f12] border border-[#26262b] hover:border-blue-500/50 hover:bg-[#16161a] rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/30 text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#1c1c22] text-[#888891] font-mono">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-[#f3f3f5] mb-1.5 group-hover:text-blue-400 transition font-mono">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#888891] line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </p>
                </div>
                <div className="mt-3.5 flex items-center gap-1 text-[11px] text-blue-400 font-medium">
                  <span>توليد كود بايثون</span>
                  <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing & Subscription Section */}
      <section id="pricing-section" className="space-y-8 pt-4">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-500/30 text-blue-400 text-xs font-semibold mb-3">
            <CreditCard className="w-3.5 h-3.5" />
            <span>باقات وخطط الاشتراك (Software Licenses)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#f3f3f5]">
            اختر رخصة الاستخدام والاشتراك المناسبة لك
          </h2>
          <p className="text-xs sm:text-sm text-[#888891] mt-2">
            رخص برمجية مرنة وموجهة لمطوري الخوارزميات، الباحثين الأكاديميين، والمؤسسات
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-6 inline-flex items-center bg-[#16161a] border border-[#26262b] p-1 rounded-xl">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-[#26262b] text-[#f3f3f5] shadow"
                  : "text-[#888891] hover:text-[#e0e0e0]"
              }`}
            >
              الدفع شهرياً
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                billingCycle === "yearly"
                  ? "bg-blue-600 text-white shadow"
                  : "text-[#888891] hover:text-[#e0e0e0]"
              }`}
            >
              <span>الدفع سنوياً</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                وفر 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`relative bg-[#0f0f12] rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all border ${
                  plan.recommended
                    ? "border-blue-500 shadow-xl shadow-blue-500/10 ring-1 ring-blue-500/50"
                    : "border-[#26262b] hover:border-[#383842]"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold shadow">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#16161a] border border-[#26262b] text-blue-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-[#888891] font-mono">{plan.nameEn}</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#f3f3f5]">{plan.name}</h3>
                  <p className="text-xs text-[#888891] mt-1.5 min-h-[36px] leading-relaxed">
                    {plan.description}
                  </p>

                  {/* Price */}
                  <div className="mt-5 mb-6 pt-4 border-t border-[#1f1f26] flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-black font-mono text-[#f3f3f5]">
                      ${price}
                    </span>
                    <span className="text-xs text-[#888891]">
                      {price === 0 ? "مجاناً دائماً" : billingCycle === "yearly" ? "/ شهرياً (تُدفع سنوياً)" : "/ شهرياً"}
                    </span>
                  </div>

                  {/* Features List */}
                  <div className="space-y-2.5 mb-8">
                    <span className="text-[11px] font-semibold text-[#888891] uppercase tracking-wider block mb-3">
                      المميزات المتضمنة:
                    </span>
                    {plan.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#d0d0d8]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onSelectPlan(plan)}
                  className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    plan.recommended
                      ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25"
                      : "bg-[#16161a] hover:bg-[#202026] text-[#f3f3f5] border border-[#26262b]"
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto space-y-4 pt-6">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center justify-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-400" />
            <span>الأسئلة الشائعة حول النشاط البرمجي والاشتراكات</span>
          </h2>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[#0f0f12] border border-[#26262b] rounded-xl overflow-hidden transition"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-4 text-right flex items-center justify-between text-xs sm:text-sm font-bold text-[#f3f3f5] hover:bg-[#16161a] transition cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#888891] transition-transform ${
                    openFaq === idx ? "rotate-180 text-blue-400" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 text-xs text-[#888891] leading-relaxed border-t border-[#1f1f26] pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
