import {
  DescriptiveStats,
  CorrelationMatrix,
  RegressionModelResult,
  RiskAndReturnsMetrics,
  MonteCarloSimulationConfig,
  MonteCarloSimulationResult,
  HypothesisTestResult,
  TechnicalIndicatorData,
  DataPoint,
} from "../types";

// ==========================================
// 1. STATISTICAL DISTRIBUTIONS & MATH HELPERS
// ==========================================

// Standard Normal CDF (Abramowitz and Stegun approximation)
export function standardNormalCDF(x: number): number {
  if (isNaN(x)) return 0.5;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.SQRT2;
  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-absX * absX);

  return 0.5 * (1.0 + sign * y);
}

// Standard Normal PDF (Bell Curve)
export function standardNormalPDF(x: number, mean: number = 0, stdDev: number = 1): number {
  if (stdDev <= 0) return 0;
  const factor = 1 / (stdDev * Math.sqrt(2 * Math.PI));
  const exponent = -0.5 * Math.pow((x - mean) / stdDev, 2);
  return factor * Math.exp(exponent);
}

// Student's t-distribution two-tailed p-value approximation
export function studentTTwoTailedPValue(t: number, df: number): number {
  if (isNaN(t) || isNaN(df) || df <= 0) return 1.0;
  const absT = Math.abs(t);
  // Wilson-Hilferty / Hill approximation for t-distribution tail
  const x = df / (df + absT * absT);
  const a = df / 2;
  const b = 0.5;
  // Beta incomplete approx
  const p = incompleteBeta(x, a, b);
  return Math.min(1.0, Math.max(0.0, p));
}

// Incomplete Beta Function for t-test and F-test
function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  // Continued fraction representation (Lentz's method)
  const maxIterations = 200;
  const epsilon = 1e-10;

  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1.0;
  let d = 1.0 - (qab * x) / qap;
  if (Math.abs(d) < epsilon) d = epsilon;
  d = 1.0 / d;
  let h = d;

  for (let m = 1; m <= maxIterations; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < epsilon) d = epsilon;
    c = 1.0 + aa / c;
    if (Math.abs(c) < epsilon) c = epsilon;
    d = 1.0 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < epsilon) d = epsilon;
    c = 1.0 + aa / c;
    if (Math.abs(c) < epsilon) c = epsilon;
    d = 1.0 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1.0) <= epsilon) break;
  }

  // Pre-factor
  const logBeta = logGamma(a) + logGamma(b) - logGamma(a + b);
  const factor = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - logBeta) / a;
  return factor * h;
}

// Log Gamma Lanczos Approximation
function logGamma(z: number): number {
  const g = 7;
  const C = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109585720572,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];

  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }

  z -= 1;
  let x = C[0];
  for (let i = 1; i < g + 2; i++) {
    x += C[i] / (z + i);
  }
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

// F-distribution p-value (ANOVA)
export function fDistributionPValue(f: number, df1: number, df2: number): number {
  if (f <= 0 || df1 <= 0 || df2 <= 0) return 1.0;
  const x = df2 / (df2 + df1 * f);
  return Math.min(1.0, Math.max(0.0, incompleteBeta(x, df2 / 2, df1 / 2)));
}

// Chi-Square distribution p-value
export function chiSquarePValue(chiSq: number, df: number): number {
  if (chiSq <= 0 || df <= 0) return 1.0;
  // Relationship between Chi-Square and Gamma distribution
  return 1 - incompleteGamma(df / 2, chiSq / 2);
}

function incompleteGamma(s: number, x: number): number {
  if (x < 0 || s <= 0) return 0;
  if (x === 0) return 0;

  // Series expansion for lower regularized gamma
  let sum = 1 / s;
  let term = 1 / s;
  for (let i = 1; i < 200; i++) {
    term *= x / (s + i);
    sum += term;
    if (term < sum * 1e-12) break;
  }
  return Math.min(1.0, Math.max(0.0, Math.exp(-x + s * Math.log(x) - logGamma(s)) * sum));
}

// Box-Muller Standard Normal Random Generator
export function randomNormal(): number {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// ==========================================
// 2. DESCRIPTIVE STATISTICS
// ==========================================

export function computeDescriptiveStats(values: number[], colName: string = "Variable"): DescriptiveStats {
  const clean = values.filter((v) => typeof v === "number" && !isNaN(v) && isFinite(v));
  const n = clean.length;

  if (n === 0) {
    return {
      column: colName,
      count: 0,
      mean: 0,
      median: 0,
      mode: [],
      sum: 0,
      variance: 0,
      stdDev: 0,
      sampleStdDev: 0,
      stdError: 0,
      skewness: 0,
      kurtosis: 0,
      min: 0,
      max: 0,
      range: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      cv: 0,
      p5: 0,
      p95: 0,
      outliers: [],
      isNormalApprox: false,
      histogramBins: [],
    };
  }

  const sorted = [...clean].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;

  // Quantile helper (linear interpolation)
  const getQuantile = (q: number) => {
    const pos = (n - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  };

  const median = getQuantile(0.5);
  const q1 = getQuantile(0.25);
  const q3 = getQuantile(0.75);
  const iqr = q3 - q1;
  const p5 = getQuantile(0.05);
  const p95 = getQuantile(0.95);
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  // Mode
  const frequencyMap = new Map<number, number>();
  let maxFreq = 0;
  clean.forEach((val) => {
    const rounded = Number(val.toFixed(4));
    const count = (frequencyMap.get(rounded) || 0) + 1;
    frequencyMap.set(rounded, count);
    if (count > maxFreq) maxFreq = count;
  });
  const mode = maxFreq > 1 ? Array.from(frequencyMap.entries()).filter(([_, cnt]) => cnt === maxFreq).map(([v]) => v).slice(0, 3) : [];

  // Variance, Std Dev, Higher Moments
  let m2 = 0,
    m3 = 0,
    m4 = 0;
  for (const v of clean) {
    const diff = v - mean;
    const diff2 = diff * diff;
    m2 += diff2;
    m3 += diff2 * diff;
    m4 += diff2 * diff2;
  }

  const popVariance = m2 / n;
  const sampleVariance = n > 1 ? m2 / (n - 1) : 0;
  const popStdDev = Math.sqrt(popVariance);
  const sampleStdDev = Math.sqrt(sampleVariance);
  const stdError = sampleStdDev / Math.sqrt(n);

  // Fisher-Pearson Skewness & Excess Kurtosis
  let skewness = 0;
  let kurtosis = 0;
  if (n > 2 && sampleStdDev > 0) {
    const s3 = Math.pow(sampleStdDev, 3);
    skewness = (n * m3) / ((n - 1) * (n - 2) * s3);
  }
  if (n > 3 && sampleStdDev > 0) {
    const s4 = Math.pow(sampleStdDev, 4);
    const term1 = (n * (n + 1) * m4) / ((n - 1) * (n - 2) * (n - 3) * s4);
    const term2 = (3 * Math.pow(n - 1, 2)) / ((n - 2) * (n - 3));
    kurtosis = term1 - term2;
  }

  const cv = mean !== 0 ? (sampleStdDev / Math.abs(mean)) * 100 : 0;

  // Outliers (IQR and Z-score)
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const outliers: { index: number; value: number; zScore: number }[] = [];

  clean.forEach((v, idx) => {
    const z = sampleStdDev > 0 ? (v - mean) / sampleStdDev : 0;
    if (v < lowerFence || v > upperFence || Math.abs(z) > 3) {
      outliers.push({ index: idx, value: v, zScore: z });
    }
  });

  // Normality test approximation (Jarque-Bera statistic)
  const jbStat = (n / 6) * (Math.pow(skewness, 2) + (1 / 4) * Math.pow(kurtosis, 2));
  const jbPVal = chiSquarePValue(jbStat, 2);
  const isNormalApprox = jbPVal > 0.05 && Math.abs(skewness) < 0.8 && Math.abs(kurtosis) < 1.5;

  // Histogram Bins (Freedman-Diaconis or Sturges rule)
  const binCount = Math.max(5, Math.min(25, Math.ceil(iqr > 0 ? (2 * iqr) / Math.pow(n, 1 / 3) : Math.log2(n) + 1)));
  const binWidth = range > 0 ? range / binCount : 1;
  const bins: { binLabel: string; binStart: number; binEnd: number; count: number; normalFreq: number }[] = [];

  for (let i = 0; i < binCount; i++) {
    const bStart = min + i * binWidth;
    const bEnd = i === binCount - 1 ? max + 1e-9 : min + (i + 1) * binWidth;
    const count = clean.filter((v) => v >= bStart && v < bEnd).length;
    const midPoint = (bStart + bEnd) / 2;
    // Theoretical normal count in this bin
    const normProb = standardNormalPDF(midPoint, mean, sampleStdDev) * binWidth;
    const normalFreq = normProb * n;

    bins.push({
      binLabel: `${bStart.toFixed(1)} - ${bEnd.toFixed(1)}`,
      binStart: bStart,
      binEnd: bEnd,
      count,
      normalFreq: Number(normalFreq.toFixed(1)),
    });
  }

  return {
    column: colName,
    count: n,
    mean,
    median,
    mode,
    sum,
    variance: sampleVariance,
    stdDev: popStdDev,
    sampleStdDev,
    stdError,
    skewness,
    kurtosis,
    min,
    max,
    range,
    q1,
    q3,
    iqr,
    cv,
    p5,
    p95,
    outliers,
    isNormalApprox,
    histogramBins: bins,
  };
}

// ==========================================
// 3. CORRELATION MATRIX & COVARIANCE
// ==========================================

export function computeCorrelationMatrix(data: DataPoint[], numericCols: string[]): CorrelationMatrix {
  const m = numericCols.length;
  const matrix: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const spearmanMatrix: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const covarianceMatrix: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const pValues: number[][] = Array.from({ length: m }, () => Array(m).fill(0));

  const n = data.length;
  if (n < 2 || m === 0) {
    return { columns: numericCols, matrix, spearmanMatrix, covarianceMatrix, pValues };
  }

  // Pre-extract arrays & rank arrays
  const colVectors: number[][] = numericCols.map((col) => data.map((d) => Number(d[col]) || 0));
  const colMeans = colVectors.map((v) => v.reduce((a, b) => a + b, 0) / n);
  const colStdDevs = colVectors.map((v, i) => {
    const variance = v.reduce((acc, val) => acc + Math.pow(val - colMeans[i], 2), 0) / (n - 1);
    return Math.sqrt(variance);
  });

  // Rank helper for Spearman
  const rankArray = (arr: number[]) => {
    const indexed = arr.map((val, idx) => ({ val, idx }));
    indexed.sort((a, b) => a.val - b.val);
    const ranks = new Array(arr.length);
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j < indexed.length - 1 && indexed[j].val === indexed[j + 1].val) {
        j++;
      }
      const rank = (i + j + 2) / 2;
      for (let k = i; k <= j; k++) {
        ranks[indexed[k].idx] = rank;
      }
      i = j + 1;
    }
    return ranks;
  };

  const colRanks = colVectors.map(rankArray);

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      if (i === j) {
        matrix[i][j] = 1.0;
        spearmanMatrix[i][j] = 1.0;
        covarianceMatrix[i][j] = Math.pow(colStdDevs[i], 2);
        pValues[i][j] = 0.0;
        continue;
      }

      // Covariance
      let cov = 0;
      for (let k = 0; k < n; k++) {
        cov += (colVectors[i][k] - colMeans[i]) * (colVectors[j][k] - colMeans[j]);
      }
      cov /= n - 1;
      covarianceMatrix[i][j] = cov;

      // Pearson r
      const denom = colStdDevs[i] * colStdDevs[j];
      const r = denom > 0 ? cov / denom : 0;
      matrix[i][j] = Math.max(-1, Math.min(1, r));

      // Pearson p-value
      if (n > 2 && Math.abs(r) < 1) {
        const t = (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
        pValues[i][j] = studentTTwoTailedPValue(t, n - 2);
      } else {
        pValues[i][j] = r === 1 ? 0 : 1;
      }

      // Spearman rho
      let dSqSum = 0;
      for (let k = 0; k < n; k++) {
        const diff = colRanks[i][k] - colRanks[j][k];
        dSqSum += diff * diff;
      }
      const rho = 1 - (6 * dSqSum) / (n * (n * n - 1));
      spearmanMatrix[i][j] = Math.max(-1, Math.min(1, rho));
    }
  }

  return { columns: numericCols, matrix, spearmanMatrix, covarianceMatrix, pValues };
}

// ==========================================
// 4. REGRESSION ANALYSIS (OLS & MULTI-VAR)
// ==========================================

export function computeSimpleLinearRegression(
  data: DataPoint[],
  xCol: string,
  yCol: string,
  labelCol?: string
): RegressionModelResult {
  const validData = data.filter(
    (d) => typeof d[xCol] === "number" && typeof d[yCol] === "number" && !isNaN(Number(d[xCol])) && !isNaN(Number(d[yCol]))
  );

  const n = validData.length;
  if (n < 2) {
    return {
      modelType: "linear",
      targetCol: yCol,
      featureCols: [xCol],
      coefficients: [{ name: xCol, value: 0 }],
      intercept: 0,
      r2: 0,
      adjR2: 0,
      mse: 0,
      rmse: 0,
      mae: 0,
      equation: "y = 0",
      residuals: [],
      dataPoints: [],
    };
  }

  const x = validData.map((d) => Number(d[xCol]));
  const y = validData.map((d) => Number(d[yCol]));

  const xMean = x.reduce((a, b) => a + b, 0) / n;
  const yMean = y.reduce((a, b) => a + b, 0) / n;

  let ssXY = 0;
  let ssXX = 0;
  let ssYY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    ssXY += dx * dy;
    ssXX += dx * dx;
    ssYY += dy * dy;
  }

  const slope = ssXX !== 0 ? ssXY / ssXX : 0;
  const intercept = yMean - slope * xMean;

  // Residuals & Metrics
  let ssRes = 0;
  let sae = 0;
  const residuals: { x: number | string; yActual: number; yPredicted: number; residual: number; stdResidual: number }[] = [];
  const dataPoints: { x: number; y: number; yPred: number; label?: string }[] = [];

  for (let i = 0; i < n; i++) {
    const yPred = intercept + slope * x[i];
    const res = y[i] - yPred;
    ssRes += res * res;
    sae += Math.abs(res);
    dataPoints.push({
      x: x[i],
      y: y[i],
      yPred,
      label: labelCol && validData[i][labelCol] ? String(validData[i][labelCol]) : `نقطة ${i + 1}`,
    });
  }

  const mse = ssRes / n;
  const rmse = Math.sqrt(mse);
  const mae = sae / n;
  const r2 = ssYY !== 0 ? Math.max(0, 1 - ssRes / ssYY) : 0;
  const adjR2 = n > 2 ? Math.max(0, 1 - ((1 - r2) * (n - 1)) / (n - 2)) : r2;

  const sseStandardError = n > 2 ? Math.sqrt(ssRes / (n - 2)) : 0;
  const slopeStdErr = ssXX > 0 && n > 2 ? sseStandardError / Math.sqrt(ssXX) : 0;
  const tStat = slopeStdErr > 0 ? slope / slopeStdErr : 0;
  const pValue = n > 2 ? studentTTwoTailedPValue(tStat, n - 2) : 1;
  const fStat = n > 2 && ssRes > 0 ? (ssYY - ssRes) / 1 / (ssRes / (n - 2)) : 0;

  // Standardized Residuals
  for (let i = 0; i < n; i++) {
    const yPred = intercept + slope * x[i];
    const res = y[i] - yPred;
    residuals.push({
      x: x[i],
      yActual: y[i],
      yPredicted: yPred,
      residual: res,
      stdResidual: sseStandardError > 0 ? res / sseStandardError : 0,
    });
  }

  const sign = intercept >= 0 ? "+" : "-";
  const equation = `${yCol} = ${slope.toFixed(4)} × ${xCol} ${sign} ${Math.abs(intercept).toFixed(4)}`;
  const formulaLatex = `\\hat{Y} = ${slope.toFixed(4)}X ${sign} ${Math.abs(intercept).toFixed(4)}`;

  return {
    modelType: "linear",
    targetCol: yCol,
    featureCols: [xCol],
    coefficients: [
      {
        name: xCol,
        value: slope,
        stdErr: slopeStdErr,
        tStat,
        pVal: pValue,
      },
    ],
    intercept,
    r2,
    adjR2,
    mse,
    rmse,
    mae,
    fStat,
    pValue,
    equation,
    formulaLatex,
    residuals,
    dataPoints,
  };
}

// Polynomial Regression (Degree 2)
export function computePolynomialRegression(
  data: DataPoint[],
  xCol: string,
  yCol: string,
  degree: number = 2
): RegressionModelResult {
  const validData = data.filter(
    (d) => typeof d[xCol] === "number" && typeof d[yCol] === "number" && !isNaN(Number(d[xCol])) && !isNaN(Number(d[yCol]))
  );

  const n = validData.length;
  if (n < degree + 1) {
    return computeSimpleLinearRegression(data, xCol, yCol);
  }

  // Set up Vandermonde matrix and Normal equations
  const k = degree + 1;
  const sumX: number[] = new Array(2 * degree + 1).fill(0);
  const sumXY: number[] = new Array(degree + 1).fill(0);

  let ssYY = 0;
  const yVals = validData.map((d) => Number(d[yCol]));
  const yMean = yVals.reduce((a, b) => a + b, 0) / n;
  for (const y of yVals) ssYY += Math.pow(y - yMean, 2);

  for (let i = 0; i < n; i++) {
    const xi = Number(validData[i][xCol]);
    const yi = Number(validData[i][yCol]);

    let xPow = 1;
    for (let p = 0; p <= 2 * degree; p++) {
      sumX[p] += xPow;
      xPow *= xi;
    }

    let xPowY = 1;
    for (let p = 0; p <= degree; p++) {
      sumXY[p] += yi * xPowY;
      xPowY *= xi;
    }
  }

  // Gaussian elimination matrix
  const A: number[][] = Array.from({ length: k }, () => Array(k).fill(0));
  const B: number[] = [...sumXY];

  for (let r = 0; r < k; r++) {
    for (let c = 0; c < k; c++) {
      A[r][c] = sumX[r + c];
    }
  }

  // Solve A * coef = B
  for (let i = 0; i < k; i++) {
    let maxRow = i;
    for (let r = i + 1; r < k; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[maxRow][i])) maxRow = r;
    }
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [B[i], B[maxRow]] = [B[maxRow], B[i]];

    const pivot = A[i][i];
    if (Math.abs(pivot) < 1e-12) continue;

    for (let c = i; c < k; c++) A[i][c] /= pivot;
    B[i] /= pivot;

    for (let r = 0; r < k; r++) {
      if (r !== i) {
        const factor = A[r][i];
        for (let c = i; c < k; c++) A[r][c] -= factor * A[i][c];
        B[r] -= factor * B[i];
      }
    }
  }

  const intercept = B[0];
  const coefs = B.slice(1);

  // Predictions & Residuals
  let ssRes = 0;
  let sae = 0;
  const dataPoints: { x: number; y: number; yPred: number; label?: string }[] = [];
  const residuals: { x: number | string; yActual: number; yPredicted: number; residual: number; stdResidual: number }[] = [];

  for (let i = 0; i < n; i++) {
    const xi = Number(validData[i][xCol]);
    const yi = Number(validData[i][yCol]);

    let yPred = intercept;
    let xPow = xi;
    for (let p = 0; p < coefs.length; p++) {
      yPred += coefs[p] * xPow;
      xPow *= xi;
    }

    const res = yi - yPred;
    ssRes += res * res;
    sae += Math.abs(res);

    dataPoints.push({ x: xi, y: yi, yPred });
    residuals.push({ x: xi, yActual: yi, yPredicted: yPred, residual: res, stdResidual: 0 });
  }

  const mse = ssRes / n;
  const rmse = Math.sqrt(mse);
  const mae = sae / n;
  const r2 = ssYY !== 0 ? Math.max(0, 1 - ssRes / ssYY) : 0;
  const adjR2 = n > degree + 1 ? Math.max(0, 1 - ((1 - r2) * (n - 1)) / (n - degree - 1)) : r2;

  const equation = `${yCol} = ${coefs[1] ? `${coefs[1].toFixed(4)}X² + ` : ""}${coefs[0].toFixed(4)}X + ${intercept.toFixed(4)}`;

  return {
    modelType: "polynomial",
    targetCol: yCol,
    featureCols: [xCol],
    coefficients: coefs.map((c, idx) => ({ name: `X^${idx + 1}`, value: c })),
    intercept,
    r2,
    adjR2,
    mse,
    rmse,
    mae,
    equation,
    residuals,
    dataPoints,
  };
}

// ==========================================
// 5. FINANCIAL QUANT & TIME SERIES ANALYSIS
// ==========================================

export function computeRiskAndReturnMetrics(
  returns: number[],
  prices: number[] = [],
  periodsPerYear: number = 252,
  riskFreeRate: number = 0.04
): RiskAndReturnsMetrics {
  const cleanReturns = returns.filter((r) => !isNaN(r) && isFinite(r));
  const n = cleanReturns.length;

  if (n === 0) {
    return {
      returnsColumn: "Returns",
      periodsPerYear,
      riskFreeRate,
      totalPeriods: 0,
      cumulativeReturn: 0,
      annualizedReturn: 0,
      annualizedVolatility: 0,
      dailyVolatility: 0,
      sharpeRatio: 0,
      sortinoRatio: 0,
      calmarRatio: 0,
      maxDrawdown: 0,
      maxDrawdownDurationPeriods: 0,
      var95Historical: 0,
      var99Historical: 0,
      var95Parametric: 0,
      var99Parametric: 0,
      cvar95: 0,
      cvar99: 0,
      winRate: 0,
      profitFactor: 0,
      drawdownSeries: [],
    };
  }

  // Cumulative Return
  let compound = 1.0;
  for (const r of cleanReturns) {
    compound *= 1.0 + r;
  }
  const cumulativeReturn = compound - 1.0;

  // Annualized Return (Geometric CAGR)
  const years = n / periodsPerYear;
  const annualizedReturn = years > 0 ? Math.pow(1 + cumulativeReturn, 1 / years) - 1 : cumulativeReturn;

  // Mean & Volatility
  const meanReturn = cleanReturns.reduce((a, b) => a + b, 0) / n;
  const variance = cleanReturns.reduce((acc, r) => acc + Math.pow(r - meanReturn, 2), 0) / (n - 1 || 1);
  const dailyVolatility = Math.sqrt(variance);
  const annualizedVolatility = dailyVolatility * Math.sqrt(periodsPerYear);

  // Downside Deviation (for Sortino)
  const targetReturn = riskFreeRate / periodsPerYear;
  const downsideVariance =
    cleanReturns.reduce((acc, r) => (r < targetReturn ? acc + Math.pow(r - targetReturn, 2) : acc), 0) / (n - 1 || 1);
  const downsideDeviation = Math.sqrt(downsideVariance) * Math.sqrt(periodsPerYear);

  // Sharpe & Sortino
  const excessReturn = annualizedReturn - riskFreeRate;
  const sharpeRatio = annualizedVolatility > 0 ? excessReturn / annualizedVolatility : 0;
  const sortinoRatio = downsideDeviation > 0 ? excessReturn / downsideDeviation : 0;

  // Drawdown Analysis
  const drawdownSeries: { index: number; price: number; peak: number; drawdown: number }[] = [];
  let peak = 1.0;
  let currentVal = 1.0;
  let maxDrawdown = 0;
  let maxDdDuration = 0;
  let currentDdDuration = 0;

  for (let i = 0; i < n; i++) {
    const r = cleanReturns[i];
    currentVal *= 1.0 + r;
    if (currentVal > peak) {
      peak = currentVal;
      currentDdDuration = 0;
    } else {
      currentDdDuration++;
      if (currentDdDuration > maxDdDuration) maxDdDuration = currentDdDuration;
    }

    const dd = peak > 0 ? (peak - currentVal) / peak : 0;
    if (dd > maxDrawdown) maxDrawdown = dd;

    drawdownSeries.push({
      index: i,
      price: prices[i] || currentVal,
      peak,
      drawdown: -dd * 100, // as percentage
    });
  }

  // Calmar Ratio
  const calmarRatio = maxDrawdown > 0 ? annualizedReturn / maxDrawdown : 0;

  // Historical VaR and CVaR
  const sortedReturns = [...cleanReturns].sort((a, b) => a - b);
  const idx95 = Math.floor(n * 0.05);
  const idx99 = Math.floor(n * 0.01);

  const var95Historical = Math.abs(sortedReturns[idx95] || 0);
  const var99Historical = Math.abs(sortedReturns[idx99] || 0);

  // CVaR (Expected Shortfall) = average of losses beyond VaR
  const tail95 = sortedReturns.slice(0, Math.max(1, idx95));
  const tail99 = sortedReturns.slice(0, Math.max(1, idx99));
  const cvar95 = Math.abs(tail95.reduce((a, b) => a + b, 0) / tail95.length);
  const cvar99 = Math.abs(tail99.reduce((a, b) => a + b, 0) / tail99.length);

  // Parametric VaR (Gaussian 1.645 and 2.326)
  const var95Parametric = Math.max(0, 1.645 * dailyVolatility - meanReturn);
  const var99Parametric = Math.max(0, 2.326 * dailyVolatility - meanReturn);

  // Win rate and Profit factor
  const winningDays = cleanReturns.filter((r) => r > 0);
  const losingDays = cleanReturns.filter((r) => r < 0);
  const winRate = n > 0 ? (winningDays.length / n) * 100 : 0;

  const totalGains = winningDays.reduce((a, b) => a + b, 0);
  const totalLosses = Math.abs(losingDays.reduce((a, b) => a + b, 0));
  const profitFactor = totalLosses > 0 ? totalGains / totalLosses : totalGains > 0 ? 99 : 0;

  return {
    returnsColumn: "Returns",
    periodsPerYear,
    riskFreeRate,
    totalPeriods: n,
    cumulativeReturn,
    annualizedReturn,
    annualizedVolatility,
    dailyVolatility,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    maxDrawdown,
    maxDrawdownDurationPeriods: maxDdDuration,
    var95Historical,
    var99Historical,
    var95Parametric,
    var99Parametric,
    cvar95,
    cvar99,
    winRate,
    profitFactor,
    drawdownSeries,
  };
}

// Technical Indicators Calculation
export function computeTechnicalIndicators(
  prices: number[],
  dates: (string | number)[] = [],
  smaShortPeriod: number = 20,
  smaLongPeriod: number = 50,
  rsiPeriod: number = 14
): TechnicalIndicatorData[] {
  const n = prices.length;
  const results: TechnicalIndicatorData[] = [];

  // Pre-compute EMAs for MACD
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  const macdLine = ema12.map((val, i) => val - ema26[i]);
  const macdSignal = calculateEMA(macdLine, 9);
  const macdHist = macdLine.map((val, i) => val - macdSignal[i]);

  // RSI calculation with Wilder smoothing
  const rsiValues = calculateRSI(prices, rsiPeriod);

  for (let i = 0; i < n; i++) {
    const currentPrice = prices[i];

    // SMA Short & Long
    let smaShort: number | undefined;
    let smaLong: number | undefined;
    let bbUpper: number | undefined;
    let bbMiddle: number | undefined;
    let bbLower: number | undefined;

    if (i >= smaShortPeriod - 1) {
      const slice = prices.slice(i - smaShortPeriod + 1, i + 1);
      const avg = slice.reduce((a, b) => a + b, 0) / smaShortPeriod;
      smaShort = avg;
      bbMiddle = avg;

      // Bollinger Standard Deviation
      const variance = slice.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / smaShortPeriod;
      const std = Math.sqrt(variance);
      bbUpper = avg + 2 * std;
      bbLower = avg - 2 * std;
    }

    if (i >= smaLongPeriod - 1) {
      const slice = prices.slice(i - smaLongPeriod + 1, i + 1);
      smaLong = slice.reduce((a, b) => a + b, 0) / smaLongPeriod;
    }

    results.push({
      date: dates[i] || `يوم ${i + 1}`,
      price: currentPrice,
      smaShort,
      smaLong,
      bbUpper,
      bbMiddle,
      bbLower,
      rsi: rsiValues[i],
      macd: macdLine[i],
      macdSignal: macdSignal[i],
      macdHist: macdHist[i],
    });
  }

  return results;
}

function calculateEMA(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const ema: number[] = [];
  if (values.length === 0) return ema;

  let currentEma = values[0];
  ema.push(currentEma);

  for (let i = 1; i < values.length; i++) {
    currentEma = values[i] * k + currentEma * (1 - k);
    ema.push(currentEma);
  }
  return ema;
}

function calculateRSI(prices: number[], period: number = 14): (number | undefined)[] {
  const n = prices.length;
  const rsi: (number | undefined)[] = new Array(n).fill(undefined);
  if (n <= period) return rsi;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  rsi[period] = 100 - 100 / (1 + rs);

  for (let i = period + 1; i < n; i++) {
    const diff = prices[i] - prices[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi[i] = 100 - 100 / (1 + rs);
  }

  return rsi;
}

// ==========================================
// 6. MONTE CARLO SIMULATION ENGINE (GBM)
// ==========================================

export function runMonteCarloSimulation(config: MonteCarloSimulationConfig): MonteCarloSimulationResult {
  const { initialPrice, drift, volatility, horizonDays, simulationsCount } = config;
  const dt = 1 / 252; // daily time step in year fractions
  const paths: { day: number; [key: string]: number }[] = [];
  const terminalPrices: number[] = [];

  // Initialize paths
  const allSims: number[][] = Array.from({ length: simulationsCount }, () => [initialPrice]);

  const driftComponent = (drift - 0.5 * volatility * volatility) * dt;
  const volComponent = volatility * Math.sqrt(dt);

  for (let t = 1; t <= horizonDays; t++) {
    for (let sim = 0; sim < simulationsCount; sim++) {
      const prevPrice = allSims[sim][t - 1];
      const z = randomNormal();
      const nextPrice = prevPrice * Math.exp(driftComponent + volComponent * z);
      allSims[sim].push(nextPrice);
    }
  }

  for (let sim = 0; sim < simulationsCount; sim++) {
    terminalPrices.push(allSims[sim][horizonDays]);
  }

  // Format paths for plotting (sample first 30 paths to avoid chart lag)
  const sampledCount = Math.min(30, simulationsCount);
  const summaryBands: { day: number; p5: number; p25: number; p50: number; p75: number; p95: number; mean: number }[] = [];

  for (let t = 0; t <= horizonDays; t++) {
    const dayPrices = allSims.map((sim) => sim[t]).sort((a, b) => a - b);
    const mean = dayPrices.reduce((a, b) => a + b, 0) / simulationsCount;

    const getQuantile = (q: number) => {
      const idx = Math.floor((simulationsCount - 1) * q);
      return dayPrices[idx];
    };

    const p5 = getQuantile(0.05);
    const p25 = getQuantile(0.25);
    const p50 = getQuantile(0.5);
    const p75 = getQuantile(0.75);
    const p95 = getQuantile(0.95);

    summaryBands.push({ day: t, p5, p25, p50, p75, p95, mean });

    const pathPoint: { day: number; [key: string]: number } = { day: t, mean, p50 };
    for (let sim = 0; sim < sampledCount; sim++) {
      pathPoint[`sim_${sim}`] = allSims[sim][t];
    }
    paths.push(pathPoint);
  }

  // Summary statistics of terminal outcomes
  const sortedTerminals = [...terminalPrices].sort((a, b) => a - b);
  const meanTerminal = terminalPrices.reduce((a, b) => a + b, 0) / simulationsCount;
  const varianceTerminal =
    terminalPrices.reduce((acc, val) => acc + Math.pow(val - meanTerminal, 2), 0) / (simulationsCount - 1);
  const stdDevTerminal = Math.sqrt(varianceTerminal);

  const getTerminalQuantile = (q: number) => {
    const idx = Math.floor((simulationsCount - 1) * q);
    return sortedTerminals[idx];
  };

  const probProfit = (terminalPrices.filter((p) => p >= initialPrice).length / simulationsCount) * 100;
  const probLossGreater10 = (terminalPrices.filter((p) => p <= initialPrice * 0.9).length / simulationsCount) * 100;
  const probGainGreater20 = (terminalPrices.filter((p) => p >= initialPrice * 1.2).length / simulationsCount) * 100;

  return {
    config,
    paths,
    terminalPrices,
    summaryBands,
    stats: {
      meanTerminal,
      medianTerminal: getTerminalQuantile(0.5),
      stdDevTerminal,
      p5: getTerminalQuantile(0.05),
      p25: getTerminalQuantile(0.25),
      p50: getTerminalQuantile(0.5),
      p75: getTerminalQuantile(0.75),
      p95: getTerminalQuantile(0.95),
      probProfit,
      probLossGreater10,
      probGainGreater20,
      maxTerminal: sortedTerminals[simulationsCount - 1],
      minTerminal: sortedTerminals[0],
    },
  };
}

// ==========================================
// 7. HYPOTHESIS TESTING SUITE
// ==========================================

export function runOneSampleTTest(
  sample: number[],
  benchmarkMean: number = 0,
  alpha: number = 0.05,
  colName: string = "العينة"
): HypothesisTestResult {
  const clean = sample.filter((v) => !isNaN(v) && isFinite(v));
  const n = clean.length;
  const mean = clean.reduce((a, b) => a + b, 0) / n;
  const variance = clean.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1);
  const stdDev = Math.sqrt(variance);
  const stdErr = stdDev / Math.sqrt(n);
  const df = n - 1;

  const tStat = stdErr > 0 ? (mean - benchmarkMean) / stdErr : 0;
  const pValue = studentTTwoTailedPValue(tStat, df);
  const isSignificant = pValue < alpha;

  // 95% Confidence Interval
  const margin = 1.96 * stdErr; // approx
  const ci: [number, number] = [mean - margin, mean + margin];

  const effectSize = stdDev > 0 ? (mean - benchmarkMean) / stdDev : 0; // Cohen's d

  const interpretationAr = isSignificant
    ? `نرفض فرضية العدم (H0) عند مستوى دلالة α = ${alpha}. يوجد فرق ذو دلالة إحصائية معنوية بين متوسط ${colName} (${mean.toFixed(
        3
      )}) والقيمة المعيارية (${benchmarkMean}). (p = ${pValue.toFixed(4)}, t = ${tStat.toFixed(3)})`
    : `نقبل فرضية العدم (H0) أو نفشل في رفضها. لا يوجد دليل إحصائي كافٍ على اختلاف متوسط ${colName} عن القيمة المعيارية (${benchmarkMean}). (p = ${pValue.toFixed(
        4
      )})`;

  return {
    testType: "one_sample_t",
    testNameAr: "اختبار t لعينة واحدة (One-Sample t-Test)",
    testNameEn: "One-Sample t-Test",
    nullHypothesis: `H0: μ = ${benchmarkMean} (المتوسط يساوي ${benchmarkMean})`,
    altHypothesis: `H1: μ ≠ ${benchmarkMean} (المتوسط يختلف عن ${benchmarkMean})`,
    statName: "t",
    statValue: tStat,
    degreesOfFreedom: df,
    pValue,
    alpha,
    isSignificant,
    confidenceInterval: ci,
    effectSize: { name: "حجم الأثر (Cohen's d)", value: effectSize },
    groupStats: [{ group: colName, count: n, mean, stdDev }],
    interpretationAr,
  };
}

export function runTwoSampleIndependentTTest(
  sample1: number[],
  sample2: number[],
  alpha: number = 0.05,
  name1: string = "المجموعة 1",
  name2: string = "المجموعة 2"
): HypothesisTestResult {
  const clean1 = sample1.filter((v) => !isNaN(v) && isFinite(v));
  const clean2 = sample2.filter((v) => !isNaN(v) && isFinite(v));

  const n1 = clean1.length;
  const n2 = clean2.length;

  const mean1 = clean1.reduce((a, b) => a + b, 0) / n1;
  const mean2 = clean2.reduce((a, b) => a + b, 0) / n2;

  const var1 = clean1.reduce((acc, v) => acc + Math.pow(v - mean1, 2), 0) / (n1 - 1);
  const var2 = clean2.reduce((acc, v) => acc + Math.pow(v - mean2, 2), 0) / (n2 - 1);

  const std1 = Math.sqrt(var1);
  const std2 = Math.sqrt(var2);

  // Welch's t-test (unequal variance)
  const se1 = var1 / n1;
  const se2 = var2 / n2;
  const seDiff = Math.sqrt(se1 + se2);

  const tStat = seDiff > 0 ? (mean1 - mean2) / seDiff : 0;

  // Welch-Satterthwaite df
  const df = seDiff > 0 ? Math.pow(se1 + se2, 2) / (Math.pow(se1, 2) / (n1 - 1) + Math.pow(se2, 2) / (n2 - 1)) : 1;

  const pValue = studentTTwoTailedPValue(tStat, df);
  const isSignificant = pValue < alpha;

  // Pooled std for Cohen's d
  const pooledStd = Math.sqrt(((n1 - 1) * var1 + (n2 - 1) * var2) / (n1 + n2 - 2));
  const effectSize = pooledStd > 0 ? (mean1 - mean2) / pooledStd : 0;

  const margin = 1.96 * seDiff;
  const ci: [number, number] = [mean1 - mean2 - margin, mean1 - mean2 + margin];

  const interpretationAr = isSignificant
    ? `نرفض فرضية العدم (H0). هناك فرق جوهري ذو دلالة إحصائية بين متوسط ${name1} (${mean1.toFixed(3)}) ومتوسط ${name2} (${mean2.toFixed(
        3
      )}). قيمة t = ${tStat.toFixed(3)}، و p = ${pValue.toFixed(4)}.`
    : `نقبل فرضية العدم (H0). لا يوجد فرق ذو دلالة إحصائية بين المجموعتين عند مستوى ثقة ${(1 - alpha) * 100}%. (p = ${pValue.toFixed(
        4
      )})`;

  return {
    testType: "two_sample_t_indep",
    testNameAr: "اختبار t لعينتين مستقلتين (Welch's Two-Sample t-Test)",
    testNameEn: "Two-Sample Independent t-Test",
    nullHypothesis: `H0: μ₁ = μ₂ (لا يوجد فرق بين متوسط ${name1} و ${name2})`,
    altHypothesis: `H1: μ₁ ≠ μ₂ (يوجد فرق بين المتوسطين)`,
    statName: "t",
    statValue: tStat,
    degreesOfFreedom: Math.round(df * 10) / 10,
    pValue,
    alpha,
    isSignificant,
    confidenceInterval: ci,
    effectSize: { name: "حجم الأثر (Cohen's d)", value: effectSize },
    groupStats: [
      { group: name1, count: n1, mean: mean1, stdDev: std1 },
      { group: name2, count: n2, mean: mean2, stdDev: std2 },
    ],
    interpretationAr,
  };
}

// One-Way ANOVA
export function runOneWayANOVA(
  groups: { name: string; data: number[] }[],
  alpha: number = 0.05
): HypothesisTestResult {
  const cleanGroups = groups.map((g) => ({
    name: g.name,
    data: g.data.filter((v) => !isNaN(v) && isFinite(v)),
  }));

  const k = cleanGroups.length;
  const N = cleanGroups.reduce((acc, g) => acc + g.data.length, 0);

  if (k < 2 || N <= k) {
    return {
      testType: "one_way_anova",
      testNameAr: "تحليل التباين الأحادي (One-Way ANOVA)",
      testNameEn: "One-Way ANOVA",
      nullHypothesis: "H0: جميع المتوسطات متساوية",
      altHypothesis: "H1: متوسط واحد على الأقل يختلف",
      statName: "F",
      statValue: 0,
      degreesOfFreedom: [1, 1],
      pValue: 1,
      alpha,
      isSignificant: false,
      interpretationAr: "بيانات غير كافية لإجراء التحليل.",
    };
  }

  // Grand mean
  const allValues = cleanGroups.flatMap((g) => g.data);
  const grandMean = allValues.reduce((a, b) => a + b, 0) / N;

  // Between-group sum of squares (SSB) and Within-group sum of squares (SSW)
  let ssb = 0;
  let ssw = 0;
  const groupStats: { group: string; count: number; mean: number; stdDev: number }[] = [];

  for (const g of cleanGroups) {
    const ni = g.data.length;
    const mi = g.data.reduce((a, b) => a + b, 0) / ni;
    const vari = g.data.reduce((acc, v) => acc + Math.pow(v - mi, 2), 0) / (ni - 1 || 1);
    ssb += ni * Math.pow(mi - grandMean, 2);
    for (const v of g.data) {
      ssw += Math.pow(v - mi, 2);
    }
    groupStats.push({ group: g.name, count: ni, mean: mi, stdDev: Math.sqrt(vari) });
  }

  const dfBetween = k - 1;
  const dfWithin = N - k;

  const msb = ssb / dfBetween;
  const msw = ssw / dfWithin;

  const fStat = msw > 0 ? msb / msw : 0;
  const pValue = fDistributionPValue(fStat, dfBetween, dfWithin);
  const isSignificant = pValue < alpha;

  const etaSquared = ssb + ssw > 0 ? ssb / (ssb + ssw) : 0;

  const interpretationAr = isSignificant
    ? `نرفض فرضية العدم (H0). يوجد اختلاف ذو دلالة إحصائية معنوية بين متوسطات المجموعات المختبرة (F(${dfBetween}, ${dfWithin}) = ${fStat.toFixed(
        3
      )}، p = ${pValue.toFixed(4)}). نسبة التباين المفسر (η² = ${(etaSquared * 100).toFixed(1)}%).`
    : `نقبل فرضية العدم (H0). لا توجد فروق ذات دلالة إحصائية بين متوسطات المجموعات عند مستوى α = ${alpha}. (p = ${pValue.toFixed(
        4
      )})`;

  return {
    testType: "one_way_anova",
    testNameAr: "تحليل التباين الأحادي (One-Way ANOVA)",
    testNameEn: "One-Way ANOVA",
    nullHypothesis: "H0: μ₁ = μ₂ = ... = μₖ (متوسطات كافة المجموعات متطابقة)",
    altHypothesis: "H1: يختلف متوسط مجموعة واحدة على الأقل عن البقية",
    statName: "F",
    statValue: fStat,
    degreesOfFreedom: [dfBetween, dfWithin],
    pValue,
    alpha,
    isSignificant,
    effectSize: { name: "حجم الأثر الإجمالي (Eta-squared η²)", value: etaSquared },
    groupStats,
    interpretationAr,
  };
}
