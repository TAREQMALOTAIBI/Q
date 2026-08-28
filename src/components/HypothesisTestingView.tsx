import React, { useState } from "react";
import { Dataset, HypothesisTestResult } from "../types";
import {
  runOneSampleTTest,
  runTwoSampleIndependentTTest,
  runOneWayANOVA,
  standardNormalPDF,
} from "../utils/quantEngine";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Calculator,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

interface HypothesisTestingViewProps {
  dataset: Dataset;
}

export const HypothesisTestingView: React.FC<HypothesisTestingViewProps> = ({ dataset }) => {
  const numericCols = dataset.columns.filter((c) => c.type === "number").map((c) => c.key);

  const [testType, setTestType] = useState<"one_sample_t" | "two_sample_t" | "anova">("one_sample_t");
  const [col1, setCol1] = useState<string>(numericCols[0] || "");
  const [col2, setCol2] = useState<string>(numericCols[1] || numericCols[0] || "");
  const [benchmarkMean, setBenchmarkMean] = useState<number>(0);
  const [alpha, setAlpha] = useState<number>(0.05);

  // Auto initialize benchmark mean to roughly column mean
  React.useEffect(() => {
    if (col1 && dataset.data.length > 0) {
      const vals = dataset.data.map((d) => Number(d[col1]) || 0);
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      setBenchmarkMean(Number(avg.toFixed(1)));
    }
  }, [col1]);

  const sample1 = dataset.data.map((d) => Number(d[col1]) || 0);
  const sample2 = dataset.data.map((d) => Number(d[col2]) || 0);

  let testResult: HypothesisTestResult;

  if (testType === "one_sample_t") {
    const colName = dataset.columns.find((c) => c.key === col1)?.name || col1;
    testResult = runOneSampleTTest(sample1, benchmarkMean, alpha, colName);
  } else if (testType === "two_sample_t") {
    const name1 = dataset.columns.find((c) => c.key === col1)?.name || col1;
    const name2 = dataset.columns.find((c) => c.key === col2)?.name || col2;
    testResult = runTwoSampleIndependentTTest(sample1, sample2, alpha, name1, name2);
  } else {
    // ANOVA with top 3 numeric cols
    const anovaGroups = numericCols.slice(0, 4).map((c) => ({
      name: dataset.columns.find((m) => m.key === c)?.name || c,
      data: dataset.data.map((d) => Number(d[c]) || 0),
    }));
    testResult = runOneWayANOVA(anovaGroups, alpha);
  }

  // Generate standard bell curve data for t-distribution illustration
  const curveData: { z: number; pdf: number; isCritical: boolean }[] = [];
  const criticalZ = alpha === 0.01 ? 2.576 : alpha === 0.1 ? 1.645 : 1.96;

  for (let z = -4; z <= 4; z += 0.1) {
    const roundedZ = Number(z.toFixed(2));
    const pdf = standardNormalPDF(roundedZ, 0, 1);
    const isCritical = Math.abs(roundedZ) >= criticalZ;
    curveData.push({ z: roundedZ, pdf, isCritical });
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Controls Header */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              <span>جناح اختبار الفرضيات والاستدلال الإحصائي (Hypothesis Testing Suite)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              إجراء اختبارات t لعينات مفردة ومستقلة، وتحليل التباين الأحادي (ANOVA)، وقياس القيمة الاحتمالية p-value.
            </p>
          </div>

          {/* Test Type Tabs */}
          <div className="flex rounded-lg bg-[#16161a] p-1 border border-[#26262b]">
            <button
              onClick={() => setTestType("one_sample_t")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                testType === "one_sample_t" ? "bg-blue-600 text-white shadow" : "text-[#888891] hover:text-[#e0e0e0]"
              }`}
            >
              عينة واحدة (One-Sample t)
            </button>
            <button
              onClick={() => setTestType("two_sample_t")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                testType === "two_sample_t" ? "bg-blue-600 text-white shadow" : "text-[#888891] hover:text-[#e0e0e0]"
              }`}
            >
              عينتين مستقلتين (Two-Sample t)
            </button>
            <button
              onClick={() => setTestType("anova")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                testType === "anova" ? "bg-blue-600 text-white shadow" : "text-[#888891] hover:text-[#e0e0e0]"
              }`}
            >
              تحليل التباين (ANOVA)
            </button>
          </div>
        </div>

        {/* Inputs Configuration Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-[#16161a] border border-[#26262b]">
          {/* Column 1 */}
          <div>
            <label className="text-xs text-[#888891] block mb-1">
              {testType === "two_sample_t" ? "المجموعة الأولى (Sample 1):" : "المتغير المراد اختباره:"}
            </label>
            <select
              value={col1}
              onChange={(e) => setCol1(e.target.value)}
              aria-label="اختر المتغير الأول"
              className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-xs text-blue-400 font-semibold focus:outline-none cursor-pointer"
            >
              {numericCols.map((c) => (
                <option key={c} value={c}>
                  {dataset.columns.find((m) => m.key === c)?.name || c}
                </option>
              ))}
            </select>
          </div>

          {/* Column 2 (if two sample) */}
          {testType === "two_sample_t" && (
            <div>
              <label className="text-xs text-[#888891] block mb-1">المجموعة الثانية (Sample 2):</label>
              <select
                value={col2}
                onChange={(e) => setCol2(e.target.value)}
                aria-label="اختر المجموعة الثانية"
                className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-xs text-cyan-400 font-semibold focus:outline-none cursor-pointer"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>
                    {dataset.columns.find((m) => m.key === c)?.name || c}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Benchmark Mean (if one sample) */}
          {testType === "one_sample_t" && (
            <div>
              <label className="text-xs text-[#888891] block mb-1">القيمة المعيارية للاختبار (μ₀):</label>
              <input
                type="number"
                step="any"
                value={benchmarkMean}
                onChange={(e) => setBenchmarkMean(Number(e.target.value))}
                className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-xs text-amber-400 font-mono font-bold focus:outline-none"
              />
            </div>
          )}

          {/* Significance Alpha */}
          <div>
            <label className="text-xs text-[#888891] block mb-1">مستوى المعنوية (Significance Level α):</label>
            <select
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              aria-label="اختر مستوى المعنوية ألفا"
              className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-xs text-[#e0e0e0] font-mono focus:outline-none cursor-pointer"
            >
              <option value={0.01}>α = 0.01 (مستوى ثقة 99%)</option>
              <option value={0.05}>α = 0.05 (مستوى ثقة 95% - الشائع)</option>
              <option value={0.1}>α = 0.10 (مستوى ثقة 90%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Decision and Result Card */}
      <div
        className={`rounded-xl p-5 sm:p-6 border shadow-sm ${
          testResult.isSignificant
            ? "bg-[#0f0f12] border-emerald-700/60"
            : "bg-[#0f0f12] border-amber-800/50"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {testResult.isSignificant ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
            ) : (
              <XCircle className="w-8 h-8 text-amber-400 shrink-0 mt-1" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#f3f3f5]">
                  {testResult.isSignificant ? "تم رفض فرضية العدم (H₀ Rejected)" : "الفشل في رفض فرضية العدم (Fail to Reject H₀)"}
                </h3>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold font-mono ${
                    testResult.isSignificant
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                      : "bg-amber-950 text-amber-300 border border-amber-800"
                  }`}
                >
                  {testResult.isSignificant ? "دلالة إحصائية معنوية (Significant)" : "غير دال إحصائياً (Not Significant)"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#888891] mt-2 leading-relaxed">
                {testResult.interpretationAr}
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-end gap-2 bg-[#16161a] p-3 rounded-lg border border-[#26262b] shrink-0">
            <div className="text-xs text-[#888891]">القيمة الاحتمالية (p-value):</div>
            <div
              className={`text-xl sm:text-2xl font-black font-mono ${
                testResult.pValue < 0.001
                  ? "text-emerald-400"
                  : testResult.pValue < alpha
                  ? "text-blue-400"
                  : "text-amber-400"
              }`}
            >
              {testResult.pValue < 0.0001 ? "p < 0.0001" : `p = ${testResult.pValue.toFixed(4)}`}
            </div>
            <div className="text-[11px] text-[#666670]">
              مقارنة بـ α = {alpha}
            </div>
          </div>
        </div>

        {/* Hypotheses Formulas Box */}
        <div className="mt-5 pt-4 border-t border-[#26262b] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded bg-[#16161a] border border-[#26262b]">
            <span className="text-[#888891] block font-semibold">فرضية العدم (Null Hypothesis):</span>
            <span className="font-mono text-[#f3f3f5] text-sm font-medium">{testResult.nullHypothesis}</span>
          </div>
          <div className="p-2.5 rounded bg-[#16161a] border border-[#26262b]">
            <span className="text-[#888891] block font-semibold">الفرضية البديلة (Alternative Hypothesis):</span>
            <span className="font-mono text-blue-400 text-sm font-medium">{testResult.altHypothesis}</span>
          </div>
        </div>
      </div>

      {/* Metrics & Statistical Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Distribution Curve Illustration */}
        <div className="lg:col-span-2 bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5]">
                منحنى التوزيع الإحصائي ومناطق الرفض الحرجة (Critical Rejection Region)
              </h3>
              <p className="text-xs text-[#888891]">
                موقع إحصائية الاختبار المحسوبة <strong>({testResult.statName} = {testResult.statValue.toFixed(3)})</strong> بالنسبة لمنطقة الرفض الحرجة (α = {alpha}).
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={curveData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="z" stroke="#888891" fontSize={11} tickLine={false} />
                <YAxis stroke="#888891" fontSize={11} tickLine={false} />
                <ReferenceLine
                  x={Math.max(-3.9, Math.min(3.9, testResult.statValue))}
                  stroke="#3b82f6"
                  strokeWidth={3}
                  label={{ value: `${testResult.statName} المحسوبة`, fill: "#3b82f6", fontSize: 11, position: "top" }}
                />
                <ReferenceLine x={criticalZ} stroke="#ef4444" strokeDasharray="3 3" label={{ value: `+${criticalZ}`, fill: "#ef4444", fontSize: 10 }} />
                <ReferenceLine x={-criticalZ} stroke="#ef4444" strokeDasharray="3 3" label={{ value: `-${criticalZ}`, fill: "#ef4444", fontSize: 10 }} />
                <Line type="monotone" dataKey="pdf" stroke="#60a5fa" strokeWidth={2.5} dot={false} name="كثافة الاحتمال" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Group Statistics Table */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-[#f3f3f5] mb-3">
              إحصاءات المجموعات المختبرة (Group Statistics)
            </h3>

            {testResult.groupStats && (
              <div className="space-y-3">
                {testResult.groupStats.map((g, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#16161a] border border-[#26262b] space-y-1 text-xs">
                    <div className="font-bold text-blue-400">{g.group}</div>
                    <div className="flex justify-between text-[#888891]">
                      <span>حجم العينة (N):</span>
                      <span className="font-mono font-bold text-[#e0e0e0]">{g.count}</span>
                    </div>
                    <div className="flex justify-between text-[#888891]">
                      <span>المتوسط الحسابي (Mean):</span>
                      <span className="font-mono font-bold text-[#e0e0e0]">{g.mean.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between text-[#888891]">
                      <span>الانحراف المعياري (Std Dev):</span>
                      <span className="font-mono font-bold text-[#e0e0e0]">{g.stdDev.toFixed(3)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#26262b] space-y-2 text-xs text-[#888891]">
            <div className="flex justify-between">
              <span>درجات الحرية (df):</span>
              <span className="font-mono text-[#e0e0e0] font-bold">
                {Array.isArray(testResult.degreesOfFreedom)
                  ? testResult.degreesOfFreedom.join(", ")
                  : testResult.degreesOfFreedom}
              </span>
            </div>
            {testResult.confidenceInterval && (
              <div className="flex justify-between">
                <span>فترة الثقة 95% للفرق:</span>
                <span className="font-mono text-[#e0e0e0] font-bold">
                  [{testResult.confidenceInterval[0].toFixed(3)}, {testResult.confidenceInterval[1].toFixed(3)}]
                </span>
              </div>
            )}
            {testResult.effectSize && (
              <div className="flex justify-between">
                <span>{testResult.effectSize.name}:</span>
                <span className="font-mono text-cyan-400 font-bold">{testResult.effectSize.value.toFixed(3)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
