import React, { useState } from "react";
import { Dataset, CorrelationMatrix, RegressionModelResult } from "../types";
import {
  computeCorrelationMatrix,
  computeSimpleLinearRegression,
  computePolynomialRegression,
} from "../utils/quantEngine";
import {
  TrendingUp,
  Sliders,
  CheckCircle,
  HelpCircle,
  Calculator,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  ReferenceLine,
} from "recharts";

interface CorrelationRegressionViewProps {
  dataset: Dataset;
}

export const CorrelationRegressionView: React.FC<CorrelationRegressionViewProps> = ({ dataset }) => {
  const numericCols = dataset.columns.filter((c) => c.type === "number").map((c) => c.key);

  const [corrType, setCorrType] = useState<"pearson" | "spearman">("pearson");
  const [sigOnly, setSigOnly] = useState<boolean>(false);

  // Regression Model state
  const defaultTarget = dataset.defaultTargetColumn && numericCols.includes(dataset.defaultTargetColumn)
    ? dataset.defaultTargetColumn
    : numericCols[1] || numericCols[0] || "";
  const defaultPredictor = dataset.defaultPredictorColumn && numericCols.includes(dataset.defaultPredictorColumn)
    ? dataset.defaultPredictorColumn
    : numericCols[0] || "";

  const [targetCol, setTargetCol] = useState<string>(defaultTarget);
  const [predictorCol, setPredictorCol] = useState<string>(defaultPredictor);
  const [modelType, setModelType] = useState<"linear" | "polynomial">("linear");
  const [customXInput, setCustomXInput] = useState<number>(0);

  // Compute correlation matrix
  const corrResults: CorrelationMatrix = computeCorrelationMatrix(dataset.data, numericCols);

  // Compute regression
  const regressionResult: RegressionModelResult =
    modelType === "polynomial"
      ? computePolynomialRegression(dataset.data, predictorCol, targetCol, 2)
      : computeSimpleLinearRegression(dataset.data, predictorCol, targetCol);

  // Predictor initial value setup
  React.useEffect(() => {
    if (regressionResult.dataPoints.length > 0) {
      const meanX =
        regressionResult.dataPoints.reduce((acc, p) => acc + p.x, 0) / regressionResult.dataPoints.length;
      setCustomXInput(Number(meanX.toFixed(2)));
    }
  }, [predictorCol, targetCol, modelType]);

  // What-if prediction calculation
  const calculateCustomPrediction = (valX: number) => {
    if (modelType === "polynomial") {
      const coefs = regressionResult.coefficients.map((c) => c.value);
      return (
        regressionResult.intercept +
        (coefs[0] || 0) * valX +
        (coefs[1] || 0) * valX * valX
      );
    }
    const slope = regressionResult.coefficients[0]?.value || 0;
    return regressionResult.intercept + slope * valX;
  };

  const predictedY = calculateCustomPrediction(customXInput);

  // Sort scatter points for continuous regression line plotting
  const chartPoints = [...regressionResult.dataPoints].sort((a, b) => a.x - b.x);

  // Color generator for heatmap cell
  const getCellColor = (val: number, pVal: number) => {
    if (sigOnly && pVal >= 0.05 && val !== 1) {
      return "bg-[#16161a] text-[#888891] opacity-40";
    }
    if (val === 1) return "bg-blue-600/30 text-blue-200 font-bold";
    if (val > 0.7) return "bg-emerald-600/60 text-emerald-100 font-bold";
    if (val > 0.4) return "bg-emerald-700/30 text-emerald-200";
    if (val > 0.1) return "bg-emerald-900/20 text-emerald-300";
    if (val > -0.1) return "bg-[#16161a] text-[#888891]";
    if (val > -0.4) return "bg-rose-900/20 text-rose-300";
    if (val > -0.7) return "bg-rose-700/30 text-rose-200";
    return "bg-rose-600/60 text-rose-100 font-bold";
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* 1. Correlation Matrix Section */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <span>مصفوفة الارتباط والاقتران (Correlation Heatmap)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              قياس درجة وقوة العلاقات الخطية (Pearson r) والرتبية (Spearman ρ) بين كافة المتغيرات الكمية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Toggle Pearson / Spearman */}
            <div className="flex rounded-lg bg-[#16161a] p-1 border border-[#26262b]">
              <button
                onClick={() => setCorrType("pearson")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  corrType === "pearson" ? "bg-blue-600 text-white shadow" : "text-[#888891] hover:text-[#e0e0e0]"
                }`}
              >
                بيرسون (Pearson r)
              </button>
              <button
                onClick={() => setCorrType("spearman")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  corrType === "spearman" ? "bg-blue-600 text-white shadow" : "text-[#888891] hover:text-[#e0e0e0]"
                }`}
              >
                سبيرمان (Spearman ρ)
              </button>
            </div>

            {/* Filter Significant only */}
            <label className="flex items-center gap-2 text-xs text-[#e0e0e0] cursor-pointer bg-[#16161a] px-3 py-1.5 rounded-lg border border-[#26262b]">
              <input
                type="checkbox"
                checked={sigOnly}
                onChange={(e) => setSigOnly(e.target.checked)}
                className="rounded border-[#26262b] text-blue-600 focus:ring-blue-500 bg-[#0f0f12]"
              />
              <span>الدلالة الإحصائية فقط (p &lt; 0.05)</span>
            </label>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-center border-collapse">
            <thead>
              <tr>
                <th className="p-2.5 text-right bg-[#0a0a0c] text-[#888891] font-semibold border border-[#26262b]">
                  المتغير
                </th>
                {corrResults.columns.map((col) => {
                  const meta = dataset.columns.find((m) => m.key === col);
                  return (
                    <th key={col} className="p-2.5 bg-[#0a0a0c] text-[#e0e0e0] font-semibold border border-[#26262b] min-w-[100px]">
                      {meta?.name || col}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {corrResults.columns.map((rowCol, rIdx) => {
                const rowMeta = dataset.columns.find((m) => m.key === rowCol);
                return (
                  <tr key={rowCol}>
                    <td className="p-2.5 text-right font-medium text-[#e0e0e0] bg-[#0a0a0c] border border-[#26262b] whitespace-nowrap">
                      {rowMeta?.name || rowCol}
                    </td>
                    {corrResults.columns.map((colCol, cIdx) => {
                      const val =
                        corrType === "pearson"
                          ? corrResults.matrix[rIdx][cIdx]
                          : corrResults.spearmanMatrix[rIdx][cIdx];
                      const pVal = corrResults.pValues[rIdx][cIdx];
                      const cellClass = getCellColor(val, pVal);

                      return (
                        <td
                          key={colCol}
                          className={`p-2.5 border border-[#26262b] transition-colors font-mono cursor-default ${cellClass}`}
                          title={`الارتباط: ${val.toFixed(4)}\nالقيمة الاحتمالية p: ${pVal.toFixed(4)}\nالتباين المشترك: ${corrResults.covarianceMatrix[rIdx][cIdx].toFixed(3)}`}
                        >
                          <div className="font-bold">{val.toFixed(2)}</div>
                          {rIdx !== cIdx && (
                            <div className="text-[10px] opacity-70">
                              {pVal < 0.001 ? "p<0.001***" : pVal < 0.05 ? `p=${pVal.toFixed(3)}*` : `p=${pVal.toFixed(2)}`}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Regression Studio Section */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-400" />
              <span>استوديو الانحدار القياسي والنمذجة التنبؤية (Econometric Regression)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              بناء نموذج انحدار خطي أو متعدد الحدود، استخراج معادلة الانحدار، وتحليل البواقي (Residuals).
            </p>
          </div>

          {/* Model Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-[#16161a] p-2 rounded-lg border border-[#26262b]">
            {/* Target Y */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#888891]">التابع (Y):</span>
              <select
                id="regression-target-select"
                value={targetCol}
                onChange={(e) => setTargetCol(e.target.value)}
                aria-label="اختر المتغير التابع Y"
                className="bg-[#0f0f12] border border-[#26262b] text-blue-400 text-xs rounded px-2 py-1 focus:outline-none"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>
                    {dataset.columns.find((m) => m.key === c)?.name || c}
                  </option>
                ))}
              </select>
            </div>

            {/* Predictor X */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#888891]">المستقل (X):</span>
              <select
                id="regression-predictor-select"
                value={predictorCol}
                onChange={(e) => setPredictorCol(e.target.value)}
                aria-label="اختر المتغير المستقل X"
                className="bg-[#0f0f12] border border-[#26262b] text-cyan-400 text-xs rounded px-2 py-1 focus:outline-none"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>
                    {dataset.columns.find((m) => m.key === c)?.name || c}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Type */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#888891]">نوع النموذج:</span>
              <select
                id="regression-model-type-select"
                value={modelType}
                onChange={(e) => setModelType(e.target.value as any)}
                aria-label="اختر نوع النموذج الرياضي"
                className="bg-[#0f0f12] border border-[#26262b] text-[#e0e0e0] text-xs rounded px-2 py-1 focus:outline-none"
              >
                <option value="linear">خطي بسيط (OLS Linear)</option>
                <option value="polynomial">متعدد حدود درجة 2 (Polynomial 2nd)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Regression Equation & Metrics Banner */}
        <div className="p-4 rounded-xl bg-[#16161a] border border-[#26262b] mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-[#888891] uppercase tracking-wider">
                معادلة الانحدار المقدرة (Fitted Model Equation):
              </span>
              <div className="text-base sm:text-lg font-mono font-black text-blue-400 mt-1 select-all">
                {regressionResult.equation}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded bg-[#0f0f12] border border-[#26262b] text-blue-400 font-mono font-bold">
                R² = {(regressionResult.r2 * 100).toFixed(2)}%
              </span>
              <span className="text-xs px-2.5 py-1 rounded bg-[#0f0f12] border border-[#26262b] text-[#e0e0e0] font-mono">
                Adj R² = {(regressionResult.adjR2 * 100).toFixed(2)}%
              </span>
              <span className="text-xs px-2.5 py-1 rounded bg-[#0f0f12] border border-[#26262b] text-[#e0e0e0] font-mono">
                RMSE = {regressionResult.rmse.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        {/* Charts Grid: Scatter with Regression Line & Residuals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Scatter + Trend Line */}
          <div className="lg:col-span-2 bg-[#16161a] border border-[#26262b] rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#f3f3f5]">
                مخطط الانتشار مع خط الانحدار (Scatter & Fit Line)
              </h3>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-[#e0e0e0]">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span>
                  البيانات الفعلية (X, Y)
                </span>
                <span className="flex items-center gap-1.5 text-[#e0e0e0]">
                  <span className="w-4 h-0.5 bg-blue-400 inline-block"></span>
                  خط النموذج المقدر (ŷ)
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartPoints} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                  <XAxis
                    dataKey="x"
                    type="number"
                    domain={["auto", "auto"]}
                    stroke="#888891"
                    fontSize={11}
                    name={predictorCol}
                    label={{ value: predictorCol, position: "bottom", offset: 0, fill: "#888891", fontSize: 11 }}
                  />
                  <YAxis
                    dataKey="y"
                    type="number"
                    domain={["auto", "auto"]}
                    stroke="#888891"
                    fontSize={11}
                    name={targetCol}
                    label={{ value: targetCol, angle: -90, position: "insideLeft", fill: "#888891", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f0f12",
                      borderColor: "#26262b",
                      borderRadius: "8px",
                      color: "#f3f3f5",
                      direction: "rtl",
                    }}
                    formatter={(value: any, name: any) => [
                      Number(value).toFixed(3),
                      name === "y" ? "القيمة الفعلية Y" : "القيمة المقدرة ŷ",
                    ]}
                  />
                  <Scatter name="y" dataKey="y" fill="#06b6d4" opacity={0.85} />
                  <Line
                    type="monotone"
                    dataKey="yPred"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    dot={false}
                    name="yPred"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive What-If Simulator */}
          <div className="bg-[#16161a] border border-[#26262b] rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sliders className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-[#f3f3f5]">
                  محاكي التنبؤ التفاعلي (What-If Predictor)
                </h3>
              </div>
              <p className="text-xs text-[#888891] mb-4">
                أدخل قيمة للمتغير المستقل <strong>({predictorCol})</strong> لحساب التنبؤ الفوري لـ <strong>({targetCol})</strong>.
              </p>

              {/* Input Value */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-[#888891] block mb-1">
                    قيمة المستقل X ({predictorCol}):
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={customXInput}
                    onChange={(e) => setCustomXInput(Number(e.target.value))}
                    className="w-full bg-[#0f0f12] border border-[#26262b] rounded-lg px-3 py-2 text-sm font-mono text-cyan-400 focus:outline-none focus:border-blue-500 font-bold"
                  />
                </div>

                {/* Prediction Result Box */}
                <div className="p-3.5 rounded-xl bg-[#0f0f12] border border-[#26262b] text-center">
                  <span className="text-xs text-blue-400 font-medium block">
                    القيمة المتوقعة المقدرة ŷ ({targetCol}):
                  </span>
                  <span className="text-2xl font-black font-mono text-[#f3f3f5] block mt-1">
                    {predictedY.toLocaleString(undefined, { maximumFractionDigits: 3 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Regression Diagnostics Summary */}
            <div className="mt-4 pt-3 border-t border-[#26262b] space-y-1.5 text-xs text-[#888891]">
              <div className="flex justify-between">
                <span>متوسط الخطأ المطلق (MAE):</span>
                <span className="font-mono text-[#e0e0e0] font-bold">{regressionResult.mae.toFixed(3)}</span>
              </div>
              <div className="flex justify-between">
                <span>متوسط مربعات الخطأ (MSE):</span>
                <span className="font-mono text-[#e0e0e0] font-bold">{regressionResult.mse.toFixed(3)}</span>
              </div>
              {regressionResult.pValue !== undefined && (
                <div className="flex justify-between">
                  <span>المعنوية الإحصائية (p-value):</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {regressionResult.pValue < 0.001 ? "< 0.001" : regressionResult.pValue.toFixed(4)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Residuals Distribution Chart */}
        <div className="mt-6 bg-[#16161a] border border-[#26262b] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#f3f3f5]">
                تحليل بواقي الانحدار (Residuals Error Plot: e = y - ŷ)
              </h3>
              <p className="text-xs text-[#888891]">
                يجب أن تتوزع البواقي عشوائياً حول الصفر دون نمط محدد لتحقيق فرضية تجانس التباين (Homoscedasticity).
              </p>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regressionResult.residuals} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26262b" opacity={0.8} />
                <XAxis dataKey="x" stroke="#888891" fontSize={10} tickLine={false} />
                <YAxis stroke="#888891" fontSize={10} tickLine={false} />
                <ReferenceLine y={0} stroke="#f59e0b" strokeWidth={1.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f0f12",
                    borderColor: "#26262b",
                    borderRadius: "8px",
                    color: "#f3f3f5",
                    direction: "rtl",
                  }}
                  formatter={(value: any) => [`${Number(value).toFixed(3)}`, "الباقي (Residual)"]}
                />
                <Bar
                  dataKey="residual"
                  fill="#3b82f6"
                  opacity={0.85}
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
