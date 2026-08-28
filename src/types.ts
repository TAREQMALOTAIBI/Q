export interface DataPoint {
  [key: string]: string | number;
}

export type ColumnType = "number" | "string" | "date";

export interface ColumnMeta {
  key: string;
  name: string;
  type: ColumnType;
  validCount: number;
  nullCount: number;
  min?: number;
  max?: number;
  mean?: number;
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  category: "finance" | "macro" | "business" | "science" | "custom";
  columns: ColumnMeta[];
  data: DataPoint[];
  dateColumn?: string;
  defaultTargetColumn?: string;
  defaultPredictorColumn?: string;
}

export interface DescriptiveStats {
  column: string;
  count: number;
  mean: number;
  median: number;
  mode: number[];
  sum: number;
  variance: number;
  stdDev: number;
  sampleStdDev: number;
  stdError: number;
  skewness: number;
  kurtosis: number;
  min: number;
  max: number;
  range: number;
  q1: number;
  q3: number;
  iqr: number;
  cv: number; // Coefficient of variation %
  p5: number;
  p95: number;
  outliers: { index: number; value: number; zScore: number }[];
  isNormalApprox: boolean;
  histogramBins: { binLabel: string; binStart: number; binEnd: number; count: number; normalFreq: number }[];
}

export interface CorrelationMatrix {
  columns: string[];
  matrix: number[][]; // Pearson
  spearmanMatrix: number[][];
  covarianceMatrix: number[][];
  pValues: number[][];
}

export interface RegressionModelResult {
  modelType: "linear" | "polynomial" | "exponential" | "multiple";
  targetCol: string;
  featureCols: string[];
  coefficients: { name: string; value: number; stdErr?: number; tStat?: number; pVal?: number }[];
  intercept: number;
  r2: number;
  adjR2: number;
  mse: number;
  rmse: number;
  mae: number;
  fStat?: number;
  pValue?: number;
  equation: string;
  formulaLatex?: string;
  residuals: { x: number | string; yActual: number; yPredicted: number; residual: number; stdResidual: number }[];
  dataPoints: { x: number; y: number; yPred: number; label?: string }[];
}

export interface RiskAndReturnsMetrics {
  returnsColumn: string;
  priceColumn?: string;
  periodsPerYear: number;
  riskFreeRate: number;
  totalPeriods: number;
  cumulativeReturn: number;
  annualizedReturn: number;
  annualizedVolatility: number;
  dailyVolatility: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  maxDrawdown: number;
  maxDrawdownDurationPeriods: number;
  var95Historical: number;
  var99Historical: number;
  var95Parametric: number;
  var99Parametric: number;
  cvar95: number;
  cvar99: number;
  winRate: number;
  profitFactor: number;
  monthlyReturns?: { month: string; returnVal: number }[];
  drawdownSeries: { index: number; date?: string; price: number; peak: number; drawdown: number }[];
}

export interface MonteCarloSimulationConfig {
  initialPrice: number;
  drift: number; // annual expected return (e.g. 0.08)
  volatility: number; // annual volatility (e.g. 0.20)
  horizonDays: number; // e.g. 60 or 252
  simulationsCount: number; // e.g. 100
  timeStepDays: number; // 1
}

export interface MonteCarloSimulationResult {
  config: MonteCarloSimulationConfig;
  paths: { day: number; [simKey: string]: number }[];
  terminalPrices: number[];
  stats: {
    meanTerminal: number;
    medianTerminal: number;
    stdDevTerminal: number;
    p5: number;
    p25: number;
    p50: number;
    p75: number;
    p95: number;
    probProfit: number;
    probLossGreater10: number;
    probGainGreater20: number;
    maxTerminal: number;
    minTerminal: number;
  };
  summaryBands: { day: number; p5: number; p25: number; p50: number; p75: number; p95: number; mean: number }[];
}

export type HypothesisTestType = "one_sample_t" | "two_sample_t_indep" | "paired_t" | "one_way_anova" | "chi_square";

export interface HypothesisTestResult {
  testType: HypothesisTestType;
  testNameAr: string;
  testNameEn: string;
  nullHypothesis: string;
  altHypothesis: string;
  statName: string; // 't', 'F', 'χ²'
  statValue: number;
  degreesOfFreedom: number | [number, number];
  pValue: number;
  alpha: number;
  isSignificant: boolean;
  criticalValue?: number;
  confidenceInterval?: [number, number];
  effectSize?: { name: string; value: number }; // Cohen's d or Eta-squared
  groupStats?: { group: string; count: number; mean: number; stdDev: number }[];
  interpretationAr: string;
}

export interface TechnicalIndicatorData {
  date: string | number;
  price: number;
  smaShort?: number;
  smaLong?: number;
  ema?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHist?: number;
}
