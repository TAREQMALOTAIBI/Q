import React, { useState, useMemo } from "react";
import { Dataset, MonteCarloSimulationConfig, MonteCarloSimulationResult } from "../types";
import { runMonteCarloSimulation } from "../utils/quantEngine";
import {
  Cpu,
  RefreshCw,
  TrendingUp,
  Percent,
  Sliders,
  AlertCircle,
  Award,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";

interface MonteCarloViewProps {
  dataset: Dataset;
}

export const MonteCarloView: React.FC<MonteCarloViewProps> = ({ dataset }) => {
  const numericCols = dataset.columns.filter((c) => c.type === "number").map((c) => c.key);

  // Auto-detect initial values from dataset if possible
  const targetCol = numericCols.find((c) => c.toLowerCase().includes("portfolio") || c.toLowerCase().includes("sp500") || c.toLowerCase().includes("nvda") || c.toLowerCase().includes("revenue")) || numericCols[0] || "";
  const lastPrice = dataset.data.length > 0 ? Number(dataset.data[dataset.data.length - 1][targetCol]) || 100 : 100;

  // Simulation Parameters State
  const [initialPrice, setInitialPrice] = useState<number>(lastPrice > 0 ? Number(lastPrice.toFixed(2)) : 100);
  const [annualDriftPct, setAnnualDriftPct] = useState<number>(8.0); // 8% expected annual growth
  const [annualVolPct, setAnnualVolPct] = useState<number>(22.0); // 22% annual volatility
  const [horizonDays, setHorizonDays] = useState<number>(90); // 90 trading days
  const [simCount, setSimCount] = useState<number>(150); // 150 paths
  const [runSeed, setRunSeed] = useState<number>(1);

  // Run simulation
  const config: MonteCarloSimulationConfig = useMemo(
    () => ({
      initialPrice,
      drift: annualDriftPct / 100,
      volatility: annualVolPct / 100,
      horizonDays,
      simulationsCount: simCount,
      timeStepDays: 1,
    }),
    [initialPrice, annualDriftPct, annualVolPct, horizonDays, simCount, runSeed]
  );

  const simResult: MonteCarloSimulationResult = useMemo(
    () => runMonteCarloSimulation(config),
    [config]
  );

  const reRunSimulation = () => {
    setRunSeed((prev) => prev + 1);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header & Controls Panel */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <span>محاكاة مونت كارلو للعمليات العشوائية والحركة البراونية (Monte Carlo Stochastic Simulation)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              توليد آلاف المسارات العشوائية لتقدير التوزيع الاحتمالي المستقبلي للمتغيرات وتقدير حدود عدم اليقين.
            </p>
          </div>

          <button
            id="rerun-monte-carlo-btn"
            onClick={reRunSimulation}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-sm transition self-start lg:self-auto cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة تشغيل المحاكاة العشوائية</span>
          </button>
        </div>

        {/* Sliders and Parameters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 rounded-xl bg-[#16161a] border border-[#26262b]">
          {/* Initial Value */}
          <div>
            <label className="text-xs text-[#888891] block mb-1">
              القيمة الابتدائية (V₀):
            </label>
            <input
              type="number"
              value={initialPrice}
              onChange={(e) => setInitialPrice(Number(e.target.value))}
              className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-xs text-blue-400 font-mono font-bold focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Annual Drift % */}
          <div>
            <div className="flex justify-between text-xs text-[#888891] mb-1">
              <span>معدل الانجراف السنوي (Drift μ):</span>
              <span className="font-mono text-emerald-400 font-bold">{annualDriftPct}%</span>
            </div>
            <input
              type="range"
              min="-20"
              max="50"
              step="1"
              value={annualDriftPct}
              onChange={(e) => setAnnualDriftPct(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Volatility % */}
          <div>
            <div className="flex justify-between text-xs text-[#888891] mb-1">
              <span>معامل التذبذب (Volatility σ):</span>
              <span className="font-mono text-amber-400 font-bold">{annualVolPct}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="80"
              step="1"
              value={annualVolPct}
              onChange={(e) => setAnnualVolPct(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Horizon (Days) */}
          <div>
            <div className="flex justify-between text-xs text-[#888891] mb-1">
              <span>أفق المحاكاة (فترة):</span>
              <span className="font-mono text-cyan-400 font-bold">{horizonDays} فترة</span>
            </div>
            <input
              type="range"
              min="10"
              max="252"
              step="5"
              value={horizonDays}
              onChange={(e) => setHorizonDays(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Simulations Count */}
          <div>
            <div className="flex justify-between text-xs text-[#888891] mb-1">
              <span>عدد المسارات العشوائية:</span>
              <span className="font-mono text-purple-400 font-bold">{simCount} مسار</span>
            </div>
            <input
              type="range"
              min="50"
              max="300"
              step="25"
              value={simCount}
              onChange={(e) => setSimCount(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Outcome Statistics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Median Terminal */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الوسيط النهائي المتوقع (P50)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-blue-400">
              {simResult.stats.medianTerminal.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">المتوسط: {simResult.stats.meanTerminal.toFixed(2)}</span>
        </div>

        {/* Prob of Positive Growth */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">احتمالية النمو الإيجابي (P &ge; V₀)</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span
              className={`text-xl sm:text-2xl font-black font-mono ${
                simResult.stats.probProfit >= 50 ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {simResult.stats.probProfit.toFixed(1)}
            </span>
            <Percent className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">نسبة المسارات النامية</span>
        </div>

        {/* Bull Case 95th Percentile */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الحد المئوي 95 (P95)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
              {simResult.stats.p95.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">أعلى 5% من التوزيع</span>
        </div>

        {/* Bear Case 5th Percentile */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">الحد المئوي 5 (P5)</span>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-rose-400">
              {simResult.stats.p5.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-[#666670] mt-1">أدنى 5% من التوزيع</span>
        </div>

        {/* Prob of Gain > 20% */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">احتمال الزيادة &gt; 20%</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-cyan-400">
              {simResult.stats.probGainGreater20.toFixed(1)}
            </span>
            <Percent className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">توسع إحصائي</span>
        </div>

        {/* Prob of Loss > 10% */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#383842] transition">
          <span className="text-xs font-medium text-[#888891]">احتمال الانخفاض &gt; 10%</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-amber-400">
              {simResult.stats.probLossGreater10.toFixed(1)}
            </span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-[11px] text-[#666670] mt-1">مخاطر التراجع</span>
        </div>
      </div>

      {/* Main Charts Grid: Simulation Paths & Confidence Ribbons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quantile Confidence Ribbons */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5]">
                قنوات الثقة المئوية عبر الزمن (Percentile Confidence Bands)
              </h3>
              <p className="text-xs text-[#888891]">
                نطاقات الثقة 90% (P5 - P95) و 50% (P25 - P75) ومسار الوسيط P50.
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={simResult.summaryBands} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="day" stroke="#888891" fontSize={11} tickLine={false} label={{ value: "الأيام", position: "bottom", fill: "#888891", fontSize: 11 }} />
                <YAxis stroke="#888891" fontSize={11} domain={["auto", "auto"]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(val: any, name: any) => [Number(val).toFixed(2), name]}
                />
                {/* 90% Band (P5 to P95) */}
                <Area type="monotone" dataKey="p95" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} name="الحد الأعلى P95" />
                <Area type="monotone" dataKey="p75" stroke="#10b981" fill="#10b981" fillOpacity={0.25} name="الربيع الأعلى P75" />
                <Area type="monotone" dataKey="p50" stroke="#f59e0b" strokeWidth={2.5} fill="transparent" name="الوسيط P50" />
                <Area type="monotone" dataKey="p25" stroke="#10b981" fill="transparent" name="الربيع الأدنى P25" />
                <Area type="monotone" dataKey="p5" stroke="#3b82f6" fill="transparent" name="الحد الأدنى P5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bundle of Random Simulation Paths */}
        <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5]">
                عينة مسارات المحاكاة العشوائية (Simulated GBM Paths)
              </h3>
              <p className="text-xs text-[#888891]">
                عرض 30 مساراً عشوائياً مستقلاً مأخوذاً من إجمالي {simCount} محاكاة.
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={simResult.paths} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="day" stroke="#888891" fontSize={11} tickLine={false} label={{ value: "الأيام", position: "bottom", fill: "#888891", fontSize: 11 }} />
                <YAxis stroke="#888891" fontSize={11} domain={["auto", "auto"]} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(val: any) => [Number(val).toFixed(2), "القيمة"]}
                />
                {Array.from({ length: 20 }).map((_, i) => (
                  <Line
                    key={i}
                    type="monotone"
                    dataKey={`sim_${i}`}
                    stroke={i % 3 === 0 ? "#3b82f6" : i % 3 === 1 ? "#06b6d4" : "#8b5cf6"}
                    strokeWidth={0.8}
                    opacity={0.35}
                    dot={false}
                  />
                ))}
                {/* Highlight Average Line */}
                <Line type="monotone" dataKey="mean" stroke="#f59e0b" strokeWidth={2.5} dot={false} name="المتوسط العام" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
