import { Dataset } from "../types";

export const sampleDatasets: Dataset[] = [
  {
    id: "dynamic_time_series",
    name: "السلاسل الزمنية الديناميكية وتدفق الإشارات (Dynamic Signal Telemetry)",
    description: "سلسلة زمنية لقياسات الإشارات الفيزيائية والأنظمة الديناميكية (Signal_A, Signal_B, Flow_Rate, Power_Output) مع مؤشرات التغير والتذبذب اليومي.",
    category: "science",
    dateColumn: "Date",
    defaultTargetColumn: "Signal_B_Rate",
    defaultPredictorColumn: "Signal_A_Rate",
    columns: [
      { key: "Date", name: "التاريخ (Date)", type: "date", validCount: 60, nullCount: 0 },
      { key: "System_Index", name: "مؤشر كفاءة النظام الكلي (Index)", type: "number", validCount: 60, nullCount: 0, min: 4800, max: 5400 },
      { key: "Signal_A", name: "قوة الإشارة الأساسية A", type: "number", validCount: 60, nullCount: 0, min: 165, max: 220 },
      { key: "Signal_B", name: "قوة الإشارة الموازية B", type: "number", validCount: 60, nullCount: 0, min: 380, max: 460 },
      { key: "Power_Output", name: "القدرة الإنتاجية (kW)", type: "number", validCount: 60, nullCount: 0, min: 90, max: 140 },
      { key: "Signal_A_Rate", name: "معدل تغير الإشارة A (%)", type: "number", validCount: 60, nullCount: 0, min: -2.5, max: 2.8 },
      { key: "Signal_B_Rate", name: "معدل تغير الإشارة B (%)", type: "number", validCount: 60, nullCount: 0, min: -6.2, max: 7.5 },
      { key: "Cumulative_Output", name: "الناتج التراكمي المجمع", type: "number", validCount: 60, nullCount: 0, min: 100000, max: 135000 },
    ],
    data: generateDynamicSeriesData(),
  },
  {
    id: "macro_economics",
    name: "المؤشرات الاقتصادية القياسية (Econometrics & Macro Data)",
    description: "سلسلة ربع سنوية لمؤشرات النمو الاقتصادي، التضخم، سعر الفائدة للبنك المركزي، ومعدل البطالة لدراسة العلاقات السببية والانحدار.",
    category: "macro",
    dateColumn: "Quarter",
    defaultTargetColumn: "GDP_Growth",
    defaultPredictorColumn: "Interest_Rate",
    columns: [
      { key: "Quarter", name: "الربع السنوي (Quarter)", type: "string", validCount: 40, nullCount: 0 },
      { key: "GDP_Growth", name: "نمو الناتج المحلي (%)", type: "number", validCount: 40, nullCount: 0, min: -1.8, max: 4.6 },
      { key: "Inflation_CPI", name: "معدل التضخم CPI (%)", type: "number", validCount: 40, nullCount: 0, min: 1.5, max: 8.9 },
      { key: "Interest_Rate", name: "سعر الفائدة (%)", type: "number", validCount: 40, nullCount: 0, min: 0.25, max: 5.5 },
      { key: "Unemployment", name: "معدل البطالة (%)", type: "number", validCount: 40, nullCount: 0, min: 3.4, max: 8.1 },
      { key: "Consumer_Confidence", name: "مؤشر ثقة المستهلك", type: "number", validCount: 40, nullCount: 0, min: 65, max: 115 },
    ],
    data: generateMacroData(),
  },
  {
    id: "marketing_ecommerce",
    name: "التحليل القياسي للعمليات والإنفاق (Operations & Performance)",
    description: "تحليل إنفاق القنوات وتأثيرها المباشر على التفاعل، عدد الزيارات، التحويلات، ومعدل كفاءة العمليات.",
    category: "business",
    dateColumn: "Day",
    defaultTargetColumn: "Revenue",
    defaultPredictorColumn: "Total_Ad_Spend",
    columns: [
      { key: "Day", name: "اليوم (Day)", type: "string", validCount: 50, nullCount: 0 },
      { key: "Channel_1_Spend", name: "إنفاق القناة 1 ($)", type: "number", validCount: 50, nullCount: 0, min: 500, max: 3500 },
      { key: "Channel_2_Spend", name: "إنفاق القناة 2 ($)", type: "number", validCount: 50, nullCount: 0, min: 400, max: 2800 },
      { key: "Total_Spend", name: "إجمالي الإنفاق التشغيلي ($)", type: "number", validCount: 50, nullCount: 0, min: 1000, max: 6000 },
      { key: "Activity_Volume", name: "حجم النشاط والزيارات", type: "number", validCount: 50, nullCount: 0, min: 2500, max: 14000 },
      { key: "Efficiency_Rate", name: "معدل الكفاءة والتحويل (%)", type: "number", validCount: 50, nullCount: 0, min: 1.2, max: 4.8 },
      { key: "Total_Yield", name: "العائد التشغيلي الإجمالي ($)", type: "number", validCount: 50, nullCount: 0, min: 8000, max: 48000 },
      { key: "Unit_Cost", name: "تكلفة الوحدة المحققة ($)", type: "number", validCount: 50, nullCount: 0, min: 18, max: 55 },
    ],
    data: generateMarketingData(),
  },
  {
    id: "science_industrial",
    name: "التجارب المعملية وجودة الإنتاج (Industrial & Chemistry)",
    description: "بيانات تجريبية لضبط جودة التفاعلات الكيميائية: قياس درجات الحرارة والضغط ونسبة الحفاز وتأثيرها على نسبة الإنتاج والنقاوة.",
    category: "science",
    defaultTargetColumn: "Yield_Pct",
    defaultPredictorColumn: "Temperature_C",
    columns: [
      { key: "Batch_ID", name: "رقم الدفعة (Batch)", type: "string", validCount: 45, nullCount: 0 },
      { key: "Temperature_C", name: "درجة الحرارة (°C)", type: "number", validCount: 45, nullCount: 0, min: 140, max: 230 },
      { key: "Pressure_Bar", name: "الضغط (Bar)", type: "number", validCount: 45, nullCount: 0, min: 1.5, max: 6.2 },
      { key: "Catalyst_Concentration", name: "تركيز المحفز (%)", type: "number", validCount: 45, nullCount: 0, min: 0.5, max: 4.0 },
      { key: "Reaction_Time_Mins", name: "زمن التفاعل (دقيقة)", type: "number", validCount: 45, nullCount: 0, min: 20, max: 95 },
      { key: "Purity_Index", name: "معامل النقاوة (0-100)", type: "number", validCount: 45, nullCount: 0, min: 78, max: 99.5 },
      { key: "Yield_Pct", name: "نسبة الإنتاجية Yield (%)", type: "number", validCount: 45, nullCount: 0, min: 65, max: 98 },
    ],
    data: generateScienceData(),
  },
];

// Generation Helpers
function generateDynamicSeriesData() {
  const data = [];
  let sysIndex = 5000;
  let signalA = 180;
  let signalB = 410;
  let power = 95;
  let cumOutput = 100000;

  const startDate = new Date("2025-01-02");

  for (let i = 0; i < 60; i++) {
    const curDate = new Date(startDate);
    curDate.setDate(curDate.getDate() + i * 1.4);
    const dateStr = curDate.toISOString().split("T")[0];

    // Systematic drift and stochastic variation
    const systemDrift = (Math.random() - 0.48) * 0.018;
    const sysRet = systemDrift;
    const signalARet = 0.9 * systemDrift + (Math.random() - 0.5) * 0.012;
    const signalBRet = 1.1 * systemDrift + (Math.random() - 0.5) * 0.014;
    const powerRet = 1.8 * systemDrift + (Math.random() - 0.47) * 0.032;

    sysIndex = Number((sysIndex * (1 + sysRet)).toFixed(2));
    signalA = Number((signalA * (1 + signalARet)).toFixed(2));
    signalB = Number((signalB * (1 + signalBRet)).toFixed(2));
    power = Number((power * (1 + powerRet)).toFixed(2));

    const totalRet = 0.25 * sysRet + 0.25 * signalARet + 0.25 * signalBRet + 0.25 * powerRet;
    cumOutput = Number((cumOutput * (1 + totalRet)).toFixed(2));

    data.push({
      Date: dateStr,
      System_Index: sysIndex,
      Signal_A: signalA,
      Signal_B: signalB,
      Power_Output: power,
      Signal_A_Rate: Number((signalARet * 100).toFixed(2)),
      Signal_B_Rate: Number((signalBRet * 100).toFixed(2)),
      Cumulative_Output: cumOutput,
    });
  }
  return data;
}

function generateMacroData() {
  const data = [];
  const years = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
  let rate = 1.0;
  let cpi = 2.0;

  for (const yr of years) {
    for (let q = 1; q <= 4; q++) {
      const qStr = `${yr}-Q${q}`;

      // Simulate economic shock in 2020 and inflation surge 2022
      let gdp = 2.4 + (Math.random() - 0.5) * 1.5;
      let unemp = 4.2 + (Math.random() - 0.5) * 0.8;
      let conf = 95 + (Math.random() - 0.5) * 15;

      if (yr === 2020 && q === 2) {
        gdp = -8.5;
        unemp = 13.0;
        conf = 68;
        rate = 0.25;
        cpi = 1.2;
      } else if (yr === 2021) {
        gdp = 5.2 + (Math.random() - 0.5);
        cpi += 0.8;
        rate = 0.25;
      } else if (yr === 2022) {
        cpi = Math.min(8.9, cpi + 0.9);
        rate = Math.min(4.5, rate + 0.9);
        gdp = 1.6 + (Math.random() - 0.5);
      } else if (yr >= 2023) {
        cpi = Math.max(2.5, cpi - 0.4);
        rate = 5.25;
        gdp = 2.6 + (Math.random() - 0.5) * 0.8;
        unemp = 3.9 + (Math.random() - 0.5) * 0.4;
      }

      data.push({
        Quarter: qStr,
        GDP_Growth: Number(gdp.toFixed(2)),
        Inflation_CPI: Number(cpi.toFixed(2)),
        Interest_Rate: Number(rate.toFixed(2)),
        Unemployment: Number(unemp.toFixed(2)),
        Consumer_Confidence: Number(conf.toFixed(1)),
      });
    }
  }
  return data;
}

function generateMarketingData() {
  const data = [];
  for (let i = 1; i <= 50; i++) {
    const channel1 = 600 + Math.random() * 2400;
    const channel2 = 450 + Math.random() * 1800;
    const totalSpend = channel1 + channel2;

    const volume = Math.round(1800 + Math.sqrt(totalSpend) * 135 + (Math.random() - 0.5) * 600);
    const effRate = Number((2.2 + (Math.random() - 0.5) * 1.4).toFixed(2));
    const convertedUnits = Math.round((volume * effRate) / 100);
    const unitYield = 75 + Math.random() * 25;
    const totalYield = Math.round(convertedUnits * unitYield);
    const unitCost = convertedUnits > 0 ? Number((totalSpend / convertedUnits).toFixed(2)) : 0;

    data.push({
      Day: `فترة ${i}`,
      Channel_1_Spend: Math.round(channel1),
      Channel_2_Spend: Math.round(channel2),
      Total_Spend: Math.round(totalSpend),
      Activity_Volume: volume,
      Efficiency_Rate: effRate,
      Total_Yield: totalYield,
      Unit_Cost: unitCost,
    });
  }
  return data;
}

function generateScienceData() {
  const data = [];
  for (let i = 1; i <= 45; i++) {
    const temp = 150 + Math.random() * 70; // 150 - 220
    const pressure = Number((2.0 + Math.random() * 3.5).toFixed(2));
    const catalyst = Number((0.8 + Math.random() * 2.8).toFixed(2));
    const time = Math.round(25 + Math.random() * 60);

    // Chemical yield depends non-linearly on temp and catalyst
    const optimalTempDiff = Math.abs(temp - 190);
    const rawYield = 94 - optimalTempDiff * 0.4 + catalyst * 3.2 + pressure * 1.1 + (Math.random() - 0.5) * 3;
    const yieldPct = Number(Math.max(60, Math.min(99.2, rawYield)).toFixed(2));
    const purity = Number(Math.max(75, Math.min(99.8, 92 + (yieldPct - 80) * 0.3 + (Math.random() - 0.5) * 2)).toFixed(2));

    data.push({
      Batch_ID: `دفعة-B${String(i).padStart(3, "0")}`,
      Temperature_C: Math.round(temp),
      Pressure_Bar: pressure,
      Catalyst_Concentration: catalyst,
      Reaction_Time_Mins: time,
      Purity_Index: purity,
      Yield_Pct: yieldPct,
    });
  }
  return data;
}
