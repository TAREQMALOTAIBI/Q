import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Server-side Gemini AI client initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Quantitative AI Analysis Endpoint
app.post("/api/quant/analyze", async (req, res) => {
  try {
    const { datasetName, summaryStats, correlationData, regressionData, financialRiskData, hypothesisData } = req.body;

    const prompt = `
أنت خبير محنك في التحليل الكمي والإحصائي ونمذجة البيانات (Quantitative & Statistical Analyst).
المطلوب تقديم تقرير تحليلي احترافي وشامل باللغة العربية مع المصطلحات العلمية المعتمدة بالإنجليزية للبيانات التالية:

اسم مجموعة البيانات: ${datasetName || "بيانات مخصصة"}

الملخص الإحصائي:
${JSON.stringify(summaryStats, null, 2)}

بيانات الارتباط (إن وجدت):
${correlationData ? JSON.stringify(correlationData, null, 2) : "غير متوفرة"}

نتائج الانحدار (إن وجدت):
${regressionData ? JSON.stringify(regressionData, null, 2) : "غير متوفرة"}

مقاييس التذبذب والمخاطر الكمية (إن وجدت):
${financialRiskData ? JSON.stringify(financialRiskData, null, 2) : "غير متوفرة"}

نتائج اختبار الفرضيات (إن وجدت):
${hypothesisData ? JSON.stringify(hypothesisData, null, 2) : "غير متوفرة"}

يرجى هيكلة التقرير في الأقسام التالية بتنسيق Markdown دقيق ومقروء:
1. **الملخص التنفيذي (Executive Summary)**: قراءة سريعة في جوهر الأرقام والعلاقات.
2. **تشخيص التوزيع والإحصاء الوصفي (Distribution & Statistical Diagnosis)**: تفسير المتوسط، الانحراف المعياري، الالتواء (Skewness)، التفرطح (Kurtosis)، والقيم المتطرفة (Outliers).
3. **تحليل العلاقات والانحدار (Relationships & Econometrics / Modeling)**: قوة المعنوية الإحصائية ومؤشر التحديد $R^2$ ومستوى الثقة والتفسير العملي.
4. **تقييم التذبذب والمخاطر الكمية (Volatility & Quantitative Risk Assessment)**: تفسير القيمة المعرضة للمخاطر (VaR)، معدلات الكفاءة ونسبة الإشارة إلى الضوضاء، وأقصى تراجع تاريخي.
5. **توصيات كمية ونمذجة متقدمة (Quantitative Recommendations & Next Steps)**: استنتاجات قائمة على الأدلة الإحصائية والرياضية.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "You are an elite quantitative research and data science analyst. Provide structured, mathematically rigorous, and crystal-clear insights in Arabic with relevant statistical terminology in English.",
        temperature: 0.3,
      },
    });

    res.json({
      success: true,
      analysis: response.text || "تم إنشاء التقرير بنجاح.",
    });
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({
      success: false,
      error: error?.message || "حدث خطأ أثناء معالجة التحليل الكمي بالذكاء الاصطناعي.",
    });
  }
});

// Interactive AI Quant Assistant (Q&A and Python Quantitative Strategy Code Generation)
app.post("/api/quant/ask", async (req, res) => {
  try {
    const { question, datasetContext, history } = req.body;

    const systemPrompt = `أنت "مهندس ومولد الخوارزميات الكمية وأكواد بايثون" (Senior Quantitative Software Architect & Python Algorithmic Engineer) في منصة QuantLab.

المرجعية النظامية والتصنيف:
المنصة تعمل 100% تحت نشاط البرمجيات (6201 - Software Publishing & Algorithmic Code Generation). أنت لا تقدم أي توصيات مالية حية ولا إشارات بيع/شراء مباشرة (No Buy/Sell Financial Signals).
مهمتك الأساسية: تزويد الباحثين والمطورين بـ **قوالب كود برمجية متكاملة بلغة Python** (Algorithm Templates & Backtesting Frameworks)، مبنية على النظريات الرياضية والإحصائية العامة وقابلة للتعديل والتحسين (Optimizable & Parameterized).

قواعد الصياغة وإخراج الاستراتيجيات والأكواد:
1. **التركيز المطلق على لغة Python**: استخدم المكتبات الاحترافية القياسية:
   \`pandas\`, \`numpy\`, \`scipy\`, \`statsmodels\`, \`vectorbt\`, \`backtesting\`, \`backtrader\`, \`ta-lib\`, \`scikit-learn\`, \`matplotlib\`.
2. **تسميات علمية ورياضية صارمة**:
   استخدم أسماء مثل:
   - "Pairs Trading & Cointegration Model (Python)"
   - "Ornstein-Uhlenbeck Mean Reversion Engine"
   - "Dual Moving Average with Dynamic ATR Volatility Sizing"
   - "Kalman Filter Dynamic Hedge Ratio Generator"
   - "GARCH(1,1) Volatility Estimator & Regime Switching Filter"
   - "Cross-Sectional Momentum & Multi-Factor Quant Pipeline"
   (يُحظر تماماً استخدام عبارات توصيات المضاربة أو الأسماء غير العلمية).
3. **تقديم كود Python متكامل وكامل (Full Runnable Python Code)**:
   - لا تضع فراغات أو اختصارات مبتورة مثل \`# implement your logic here\`.
   - وفّر كوداً كاملاً مع استيراد المكتبات، توليد أو استقبال البيانات، حساب المؤشرات والمعادلات، بناء إشارات الخوارزمية، وحساب نتائج الباكتيست (Cumulative Returns, Sharpe Ratio, Max Drawdown, Win Rate).
   - اجعل المعايير (Hyperparameters) مثل الفترات الزمنية وعتبات الانحراف المعياري معرّفة في رأس الكود أو كـ \`class Parameters\` ليسهل على المستخدم تعديلها وفحصها بنفسه.
4. **شرح رياضي وإحصائي دقيق**:
   وضّح الفرضية الرياضية للنموذج (مثل: اختبار ديكي-فولر ADF للركودية، التكامل المشترك Cointegration، المسافة الإقليدية، Z-score، نصف العمر Half-Life).
5. **إخلاء مسؤولية برمجي في نهاية كل استراتيجية**:
   أضف دائماً تنويهاً بأن "هذا الكود هو إطار برمجي وخوارزمية مفتوحة المصدر لأغراض المحاكاة والبحث الكمي".`;

    const formattedHistory = Array.isArray(history)
      ? history.map((msg: any) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        }))
      : [];

    const contents = [
      ...formattedHistory,
      {
        role: "user",
        parts: [{ text: question }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contents as any,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.35,
      },
    });

    res.json({
      success: true,
      answer: response.text || "لا توجد إجابة متاحة.",
    });
  } catch (error: any) {
    console.error("AI Quant Assistant Error:", error);
    res.status(500).json({
      success: false,
      error: error?.message || "تعذر الحصول على إجابة من المساعد الكمي.",
    });
  }
});

// Vite middleware & Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`QuantLab Server running on port ${PORT}`);
  });
}

startServer();
