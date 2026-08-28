import React, { useState } from "react";
import { Dataset, RiskAndReturnsMetrics, TechnicalIndicatorData } from "../types";
import {
  computeRiskAndReturnMetrics,
  computeTechnicalIndicators,
} from "../utils/quantEngine";
import {
  Activity,
  ShieldAlert,
  Percent,
  Layers,
  ArrowDownRight,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  AreaChart,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

interface FinancialRiskViewProps {
  dataset: Dataset;
}

export const FinancialRiskView: React.FC<FinancialRiskViewProps> = ({ dataset }) => {
  const numericCols = dataset.columns.filter((c) => c.type === "number").map((c) => c.key);
  const dateColKey = dataset.dateColumn || "Date";

  // Select price/series column
  const [selectedPriceCol, setSelectedPriceCol] = useState<string>(
    numericCols.find((c) => c.toLowerCase().includes("portfolio") || c.toLowerCase().includes("sp500") || c.toLowerCase().includes("nvda") || c.toLowerCase().includes("revenue")) ||
      numericCols[0] ||
      ""
  );

  const [riskFreeRatePct, setRiskFreeRatePct] = useState<number>(4.0); // 4% default annual
  const [activeTechnicalOverlay, setActiveTechnicalOverlay] = useState<"bollinger" | "sma" | "none">("bollinger");

  const prices = dataset.data.map((d) => Number(d[selectedPriceCol]) || 0);
  const dates = dataset.data.map((d) => (d[dateColKey] ? String(d[dateColKey]) : ""));

  // Calculate discrete returns from price series
  const returns: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    if (prices[i - 1] > 0) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    } else {
      returns.push(0);
    }
  }

  // Risk and Return metrics
  const riskMetrics: RiskAndReturnsMetrics = computeRiskAndReturnMetrics(
    returns,
    prices.slice(1),
    252,
    riskFreeRatePct / 100
  );

  // Technical Indicators
  const technicalData: TechnicalIndicatorData[] = computeTechnicalIndicators(prices, dates, 15, 35, 14);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Header & Settings */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <span>تحليل السلاسل الزمنية والتذبذب والمخاطر الكمية (Quantitative Risk & Volatility)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              حساب القيمة المعرضة للمخاطر (VaR)، مؤشرات الكفاءة (Sharpe & Sortino)، أقصى تراجع (Max Drawdown)، وقنوات الانحراف المعياري.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-[#16161a] p-2 rounded-lg border border-[#26262b]">
            {/* Price Column Selector */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#888891]">المتغير / السلسلة الزمنية:</span>
              <select
                id="risk-price-col-select"
                value={selectedPriceCol}
                onChange={(e) => setSelectedPriceCol(e.target.value)}
                aria-label="اختر المتغير أو السلسلة الزمنية"
                className="bg-[#0f0f12] border border-[#26262b] text-blue-400 text-xs rounded px-2.5 py-1 focus:outline-none"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>
                    {dataset.columns.find((m) => m.key === c)?.name || c}
                  </option>
                ))}
              </select>
            </div>

            {/* Risk-Free Rate */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#888891]">معدل العائد المعياري (Rf %):</span>
              <input
                type="number"
                step="0.5"
                min="0"
                max="20"
                value={riskFreeRatePct}
                onChange={(e) => setRiskFreeRatePct(Number(e.target.value))}
                className="w-16 bg-[#0f0f12] border border-[#26262b] text-[#e0e0e0] text-xs rounded px-2 py-1 focus:outline-none font-mono font-bold text-center"
              />
            </div>

            {/* Overlay Selector */}
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setActiveTechnicalOverlay("bollinger")}
                className={`px-2.5 py-1 rounded transition cursor-pointer ${
                  activeTechnicalOverlay === "bollinger"
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-[#888891] hover:text-[#e0e0e0]"
                }`}
              >
                قنوات بولينجر
              </button>
              <button
                onClick={() => setActiveTechnicalOverlay("sma")}
                className={`px-2.5 py-1 rounded transition cursor-pointer ${
                  activeTechnicalOverlay === "sma"
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-[#888891] hover:text-[#e0e0e0]"
                }`}
              >
                المتوسطات المتحركة
              </button>
              <button
                onClick={() => setActiveTechnicalOverlay("none")}
                className={`px-2.5 py-1 rounded transition cursor-pointer ${
                  activeTechnicalOverlay === "none"
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-[#888891] hover:text-[#e0e0e0]"
                }`}
              >
                بدون مؤشر
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quantitative Risk Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Sharpe Ratio */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">مؤشر شارب (Sharpe Ratio)</span>
          <div className="mt-2">
            <span
              className={`text-xl sm:text-2xl font-black font-mono ${
                riskMetrics.sharpeRatio >= 1
                  ? "text-emerald-400"
                  : riskMetrics.sharpeRatio > 0
                  ? "text-blue-400"
                  : "text-rose-400"
              }`}
            >
              {riskMetrics.sharpeRatio.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">العائد الزائد / التذبذب الكلي</span>
        </div>

        {/* Sortino Ratio */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">مؤشر سورتينو (Sortino Ratio)</span>
          <div className="mt-2">
            <span
              className={`text-xl sm:text-2xl font-black font-mono ${
                riskMetrics.sortinoRatio >= 1.5
                  ? "text-emerald-400"
                  : riskMetrics.sortinoRatio > 0
                  ? "text-cyan-400"
                  : "text-rose-400"
              }`}
            >
              {riskMetrics.sortinoRatio.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">مخاطر الهبوط Downside فقط</span>
        </div>

        {/* Annualized Volatility */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">التذبذب السنوي (Volatility σ)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-amber-400">
              {(riskMetrics.annualizedVolatility * 100).toFixed(2)}
            </span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">اليومي: {(riskMetrics.dailyVolatility * 100).toFixed(2)}%</span>
        </div>

        {/* Max Drawdown */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">أقصى تراجع (Max Drawdown)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-rose-400">
              -{(riskMetrics.maxDrawdown * 100).toFixed(2)}
            </span>
            <Percent className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">المدة: {riskMetrics.maxDrawdownDurationPeriods} فترات</span>
        </div>

        {/* VaR 95% */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">القيمة المعرضة للمخاطر (VaR 95%)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-purple-400">
              {(riskMetrics.var95Historical * 100).toFixed(2)}
            </span>
            <Percent className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">يومياً عند ثقة 95%</span>
        </div>

        {/* Conditional VaR (CVaR 95%) */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الخسارة المتوقعة (CVaR 95%)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-rose-400">
              {(riskMetrics.cvar95 * 100).toFixed(2)}
            </span>
            <Percent className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">Expected Shortfall</span>
        </div>
      </div>

      {/* Main Chart: Time Series with Overlays */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-[#f3f3f5]">
              السلسلة الزمنية مع قنوات الانحراف المعياري (Time Series & Standard Deviation Bands)
            </h3>
            <p className="text-xs text-[#888891]">
              المتغير: <strong>{selectedPriceCol}</strong> | حجم البيانات: {prices.length} نقطة قياس
            </p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={technicalData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
              <XAxis dataKey="date" stroke="#888891" fontSize={11} tickLine={false} />
              <YAxis stroke="#888891" fontSize={11} domain={["auto", "auto"]} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f0f12",
                  borderColor: "#26262b",
                  borderRadius: "8px",
                  color: "#f3f3f5",
                  direction: "rtl",
                }}
                formatter={(value: any) => [Number(value).toFixed(2), ""]}
              />

              {activeTechnicalOverlay === "bollinger" && (
                <>
                  <Line type="monotone" dataKey="bbUpper" stroke="#a855f7" strokeDasharray="4 4" dot={false} name="قناة الانحراف العليا (+2σ)" />
                  <Line type="monotone" dataKey="bbMiddle" stroke="#06b6d4" strokeDasharray="2 2" dot={false} name="المتوسط المتحرك الأوسط (SMA 20)" />
                  <Line type="monotone" dataKey="bbLower" stroke="#a855f7" strokeDasharray="4 4" dot={false} name="قناة الانحراف الدنيا (-2σ)" />
                </>
              )}

              {activeTechnicalOverlay === "sma" && (
                <>
                  <Line type="monotone" dataKey="smaShort" stroke="#06b6d4" strokeWidth={1.5} dot={false} name="متوسط متحرك سريع (SMA 15)" />
                  <Line type="monotone" dataKey="smaLong" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="متوسط متحرك بطيء (SMA 35)" />
                </>
              )}

              <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 2 }} name="القيمة الفعلية" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Underwater Drawdowns & Oscillators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Underwater Drawdown Chart */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5] flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4 text-rose-400" />
                <span>مخطط التراجعات المغمورة عن القمة (Underwater Drawdown %)</span>
              </h3>
              <p className="text-xs text-[#888891]">
                نسبة الهبوط عن أعلى قمة تاريخية مسجلة في السلسلة الزمنية.
              </p>
            </div>
            <span className="text-xs px-2 py-0.5 rounded bg-[#16161a] border border-[#26262b] text-rose-400 font-mono font-bold">
              أقصى تراجع: -{(riskMetrics.maxDrawdown * 100).toFixed(1)}%
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskMetrics.drawdownSeries} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="index" stroke="#888891" fontSize={10} tickLine={false} />
                <YAxis stroke="#888891" fontSize={10} domain={["auto", 0]} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)}%`, "التراجع"]}
                />
                <Area type="monotone" dataKey="drawdown" stroke="#ef4444" fill="#ef4444" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RSI Technical Indicator */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>مؤشر زخم التذبذب (Momentum Oscillator 14)</span>
              </h3>
              <p className="text-xs text-[#888891]">
                نطاقات الذروة العليا (&gt; 70) والذروة الدنيا (&lt; 30).
              </p>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={technicalData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="date" stroke="#888891" fontSize={10} tickLine={false} />
                <YAxis stroke="#888891" fontSize={10} domain={[0, 100]} ticks={[30, 50, 70]} tickLine={false} />
                <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "الذروة العليا 70", fill: "#ef4444", fontSize: 10 }} />
                <ReferenceLine y={30} stroke="#10b981" strokeDasharray="3 3" label={{ value: "الذروة الدنيا 30", fill: "#10b981", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(val: any) => [Number(val).toFixed(2), "مؤشر الزخم"]}
                />
                <Line type="monotone" dataKey="rsi" stroke="#06b6d4" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
