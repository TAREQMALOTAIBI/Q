import React, { useState } from "react";
import { Dataset, DescriptiveStats } from "../types";
import { computeDescriptiveStats } from "../utils/quantEngine";
import {
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Info,
  TrendingUp,
  Percent,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface DescriptiveStatsViewProps {
  dataset: Dataset;
}

export const DescriptiveStatsView: React.FC<DescriptiveStatsViewProps> = ({ dataset }) => {
  const numericCols = dataset.columns.filter((c) => c.type === "number").map((c) => c.key);
  const [selectedCol, setSelectedCol] = useState<string>(numericCols[0] || "");

  // Fallback if column selection changes
  const activeColKey = numericCols.includes(selectedCol) ? selectedCol : numericCols[0] || "";
  const values = dataset.data.map((d) => Number(d[activeColKey])).filter((v) => !isNaN(v));

  const stats: DescriptiveStats = computeDescriptiveStats(values, activeColKey);
  const colMeta = dataset.columns.find((c) => c.key === activeColKey);

  // Skewness verbal interpretation
  const getSkewnessBadge = (skew: number) => {
    if (Math.abs(skew) < 0.5) {
      return { text: "متماثل تقريباً (Symmetric)", color: "text-emerald-400 bg-[#16161a] border-[#26262b]" };
    } else if (skew >= 0.5) {
      return { text: "التواء موجب لليمين (Right Skewed)", color: "text-amber-400 bg-[#16161a] border-[#26262b]" };
    } else {
      return { text: "التواء سالب لليسار (Left Skewed)", color: "text-blue-400 bg-[#16161a] border-[#26262b]" };
    }
  };

  // Kurtosis verbal interpretation
  const getKurtosisBadge = (kurt: number) => {
    if (Math.abs(kurt) < 0.5) {
      return { text: "تفرطح معتدل (Mesokurtic)", color: "text-emerald-400 bg-[#16161a] border-[#26262b]" };
    } else if (kurt > 0.5) {
      return { text: "تفرطح مدبب / ذيول ثقيلة (Leptokurtic)", color: "text-purple-400 bg-[#16161a] border-[#26262b]" };
    } else {
      return { text: "تفرطح مفلطح / ذيول خفيفة (Platykurtic)", color: "text-cyan-400 bg-[#16161a] border-[#26262b]" };
    }
  };

  const skewBadge = getSkewnessBadge(stats.skewness);
  const kurtBadge = getKurtosisBadge(stats.kurtosis);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Header & Variable Selector */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span>الإحصاء الوصفي واختبارات التوزيع</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              حساب المقاييس المركزية، مقاييس التشتت، العزوم الإحصائية، وتشخيص النزعة الطبيعية للمتغير.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#16161a] border border-[#26262b] rounded-lg px-3 py-1.5 self-start sm:self-auto">
            <span className="text-xs text-[#888891] whitespace-nowrap">المتغير المراد تحليله:</span>
            <select
              id="descriptive-variable-select"
              value={activeColKey}
              onChange={(e) => setSelectedCol(e.target.value)}
              aria-label="اختر المتغير المراد تحليله"
              className="bg-transparent text-sm font-semibold text-blue-400 focus:outline-none cursor-pointer pr-1"
            >
              {numericCols.map((c) => {
                const meta = dataset.columns.find((m) => m.key === c);
                return (
                  <option key={c} value={c} className="bg-[#0f0f12] text-[#e0e0e0]">
                    {meta?.name || c}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Normality & Distribution Diagnostic Banner */}
        <div className="mt-4 pt-4 border-t border-[#26262b] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2.5 bg-[#16161a] p-2.5 rounded-lg border border-[#26262b]">
            {stats.isNormalApprox ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <div className="text-xs">
              <div className="text-[#888891]">تشخيص التوزيع الطبيعي:</div>
              <span className={stats.isNormalApprox ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
                {stats.isNormalApprox ? "يقارب التوزيع الطبيعي Gaussian" : "يظهر انحرافاً عن التوزيع الطبيعي"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#16161a] p-2.5 rounded-lg border border-[#26262b]">
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="text-xs">
              <div className="text-[#888891]">معامل الالتواء (Skewness):</div>
              <span className="font-mono text-[#e0e0e0] font-bold ml-1">{stats.skewness.toFixed(3)}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${skewBadge.color}`}>
                {skewBadge.text}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#16161a] p-2.5 rounded-lg border border-[#26262b]">
            <TrendingUp className="w-4 h-4 text-purple-400 shrink-0" />
            <div className="text-xs">
              <div className="text-[#888891]">معامل التفرطح (Kurtosis):</div>
              <span className="font-mono text-[#e0e0e0] font-bold ml-1">{stats.kurtosis.toFixed(3)}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${kurtBadge.color}`}>
                {kurtBadge.text}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Key Stats Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Mean */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">المتوسط الحسابي (Mean)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-blue-400">
              {stats.mean.toLocaleString(undefined, { maximumFractionDigits: 3 })}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">المجموع: {stats.sum.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
        </div>

        {/* Median */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الوسيط (Median)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-cyan-400">
              {stats.median.toLocaleString(undefined, { maximumFractionDigits: 3 })}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">الربيع الثاني Q2 (50%)</span>
        </div>

        {/* Std Dev */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الانحراف المعياري (Std Dev s)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
              {stats.sampleStdDev.toLocaleString(undefined, { maximumFractionDigits: 3 })}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">التباين: {stats.variance.toFixed(2)}</span>
        </div>

        {/* Standard Error */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الخطأ المعياري (Std Error SE)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-indigo-400">
              {stats.stdError.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">حجم العينة N = {stats.count}</span>
        </div>

        {/* IQR */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">المدى الربيعي (IQR)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-amber-400">
              {stats.iqr.toLocaleString(undefined, { maximumFractionDigits: 3 })}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">Q3 - Q1</span>
        </div>

        {/* CV % */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">معامل الاختلاف (CV %)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-rose-400">
              {stats.cv.toFixed(2)}
            </span>
            <Percent className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">مؤشر التشتت النسبي</span>
        </div>
      </div>

      {/* Main Chart Section: Histogram with Normal Curve Overlay */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Histogram & PDF Line */}
        <div className="lg:col-span-2 bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#f3f3f5]">
                المدرج التكراري ومنحنى التوزيع الطبيعي (Histogram & Normal Curve)
              </h3>
              <p className="text-xs text-[#888891]">
                مقارنة التوزيع التكراري الفعلي للبيانات مع المنحنى الطبيعي النظري المتوقع.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#e0e0e0]">
                <span className="w-3 h-3 rounded bg-blue-500 inline-block"></span>
                التكرار الفعلي
              </span>
              <span className="flex items-center gap-1.5 text-[#e0e0e0]">
                <span className="w-4 h-0.5 bg-amber-400 inline-block"></span>
                المنحنى الطبيعي النظري
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={stats.histogramBins} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis
                  dataKey="binLabel"
                  stroke="#888891"
                  fontSize={11}
                  tickLine={false}
                  angle={-20}
                  textAnchor="end"
                  height={40}
                />
                <YAxis stroke="#888891" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(value: any, name: any) => [
                    Number(value).toFixed(1),
                    name === "count" ? "التكرار الفعلي" : "التردد الطبيعي المتوقع",
                  ]}
                  labelFormatter={(label) => `الفئة: ${label}`}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.85} name="count" />
                <Line
                  type="monotone"
                  dataKey="normalFreq"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#f59e0b" }}
                  name="normalFreq"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quantile & Five-Number Summary Table */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-base font-bold text-[#f3f3f5] mb-1">
              ملخص الأرقام الخمسة والنسب المئوية
            </h3>
            <p className="text-xs text-[#888891] mb-4">Five-Number Summary & Percentiles</p>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between p-2 rounded bg-[#16161a] border border-[#26262b]">
                <span className="text-[#888891]">القيمة الصغرى (Minimum):</span>
                <span className="font-mono font-bold text-[#e0e0e0]">{stats.min.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#16161a] border border-[#26262b]">
                <span className="text-[#888891]">الربيع الأول Q1 (25th):</span>
                <span className="font-mono font-bold text-cyan-400">{stats.q1.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#1a1a1f] border border-[#26262b]">
                <span className="text-blue-400 font-semibold">الوسيط Q2 (Median):</span>
                <span className="font-mono font-bold text-blue-400">{stats.median.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#16161a] border border-[#26262b]">
                <span className="text-[#888891]">الربيع الثالث Q3 (75th):</span>
                <span className="font-mono font-bold text-cyan-400">{stats.q3.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#16161a] border border-[#26262b]">
                <span className="text-[#888891]">القيمة العظمى (Maximum):</span>
                <span className="font-mono font-bold text-[#e0e0e0]">{stats.max.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-[#16161a] border border-[#26262b]">
                <span className="text-[#888891]">المدى الكلي (Range):</span>
                <span className="font-mono font-bold text-amber-400">{stats.range.toLocaleString(undefined, { maximumFractionDigits: 3 })}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#26262b] flex items-center justify-between text-xs text-[#888891]">
            <span>النسبة المئوية 5%: <strong className="text-[#e0e0e0] font-mono">{stats.p5.toFixed(2)}</strong></span>
            <span>النسبة المئوية 95%: <strong className="text-[#e0e0e0] font-mono">{stats.p95.toFixed(2)}</strong></span>
          </div>
        </div>
      </div>

      {/* Outliers Section */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-[#f3f3f5]">
              تحليل القيم المتطرفة والشاذة (Outlier Detection)
            </h3>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#16161a] text-[#e0e0e0] border border-[#26262b] font-mono">
            {stats.outliers.length} قيم متطرفة مكتشفة
          </span>
        </div>

        {stats.outliers.length === 0 ? (
          <div className="p-4 rounded-lg bg-[#16161a] border border-[#26262b] text-emerald-400 text-xs sm:text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>لا توجد قيم متطرفة خارج سياج Tukey (1.5 × IQR) أو بمعيار الدرجة المعيارية |Z| &gt; 3. البيانات تتمتع بتجانس ممتاز.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="bg-[#16161a] text-[#888891] border-b border-[#26262b]">
                  <th className="p-2.5 font-semibold">رقم السجل</th>
                  <th className="p-2.5 font-semibold">القيمة الفعلية</th>
                  <th className="p-2.5 font-semibold">الدرجة المعيارية Z-Score</th>
                  <th className="p-2.5 font-semibold">نوع التطرف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26262b]">
                {stats.outliers.map((o, idx) => (
                  <tr key={idx} className="hover:bg-[#16161a]/60">
                    <td className="p-2.5 font-mono text-[#888891]">#{o.index + 1}</td>
                    <td className="p-2.5 font-mono font-bold text-amber-400">{o.value.toFixed(3)}</td>
                    <td className="p-2.5 font-mono text-[#e0e0e0]">
                      <span className={Math.abs(o.zScore) > 3 ? "text-rose-400 font-bold" : "text-amber-400"}>
                        {o.zScore > 0 ? `+${o.zScore.toFixed(2)}` : o.zScore.toFixed(2)}σ
                      </span>
                    </td>
                    <td className="p-2.5 text-[#888891]">
                      {o.value > stats.mean ? "قيمة متطرفة عليا (High Outlier)" : "قيمة متطرفة دنيا (Low Outlier)"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
