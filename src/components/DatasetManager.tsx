import React, { useState } from "react";
import { Dataset, DataPoint, ColumnMeta } from "../types";
import {
  Database,
  Plus,
  Trash2,
  Upload,
  Download,
  Search,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Wand2,
} from "lucide-react";
import Papa from "papaparse";

interface DatasetManagerProps {
  dataset: Dataset;
  onUpdateDataset: (updated: Dataset) => void;
  onAddCustomDataset: (newDataset: Dataset) => void;
}

export const DatasetManager: React.FC<DatasetManagerProps> = ({
  dataset,
  onUpdateDataset,
  onAddCustomDataset,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(15);

  // New Column Transformation modal/drawer
  const [isTransformOpen, setIsTransformOpen] = useState<boolean>(false);
  const [sourceCol, setSourceCol] = useState<string>(
    dataset.columns.find((c) => c.type === "number")?.key || ""
  );
  const [transformType, setTransformType] = useState<"pct_change" | "log_return" | "z_score" | "min_max" | "moving_avg">("pct_change");
  const [newColName, setNewColName] = useState<string>("");

  // File Upload State
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Filtered rows
  const filteredData = dataset.data.filter((row) => {
    if (!searchTerm) return true;
    return Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

  // Handle CSV File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data || results.data.length === 0) {
          setUploadError("الملف المرفوع فارغ أو بتنسيق غير صالح.");
          return;
        }

        const rawData = results.data as Record<string, any>[];
        const firstRow = rawData[0];
        const columns: ColumnMeta[] = Object.keys(firstRow).map((key) => {
          const sampleVal = firstRow[key];
          const isNum = typeof sampleVal === "number" || (!isNaN(Number(sampleVal)) && sampleVal !== "" && sampleVal !== null);
          return {
            key,
            name: key,
            type: isNum ? "number" : key.toLowerCase().includes("date") || key.toLowerCase().includes("time") ? "date" : "string",
            validCount: rawData.length,
            nullCount: 0,
          };
        });

        // Clean number values
        const cleanData: DataPoint[] = rawData.map((row) => {
          const item: DataPoint = {};
          columns.forEach((col) => {
            if (col.type === "number") {
              item[col.key] = Number(row[col.key]) || 0;
            } else {
              item[col.key] = String(row[col.key] ?? "");
            }
          });
          return item;
        });

        const newDs: Dataset = {
          id: `custom_${Date.now()}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          description: `مجموعة بيانات مستوردة من الملف: ${file.name} (${cleanData.length} صف و ${columns.length} أعمدة)`,
          category: "custom",
          columns,
          data: cleanData,
          dateColumn: columns.find((c) => c.type === "date" || c.key.toLowerCase().includes("date"))?.key,
        };

        onAddCustomDataset(newDs);
      },
      error: (err) => {
        setUploadError(`فشل قراءة الملف: ${err.message}`);
      },
    });
  };

  // Handle Column Transformation
  const handleApplyTransformation = () => {
    if (!sourceCol) return;
    const colName = newColName.trim() || `${sourceCol}_${transformType}`;
    const rawValues = dataset.data.map((d) => Number(d[sourceCol]) || 0);
    const n = rawValues.length;

    let newValues: number[] = [];

    if (transformType === "pct_change") {
      newValues = rawValues.map((val, idx) => (idx === 0 ? 0 : rawValues[idx - 1] !== 0 ? ((val - rawValues[idx - 1]) / rawValues[idx - 1]) * 100 : 0));
    } else if (transformType === "log_return") {
      newValues = rawValues.map((val, idx) => (idx === 0 ? 0 : val > 0 && rawValues[idx - 1] > 0 ? Math.log(val / rawValues[idx - 1]) * 100 : 0));
    } else if (transformType === "z_score") {
      const mean = rawValues.reduce((a, b) => a + b, 0) / n;
      const std = Math.sqrt(rawValues.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1 || 1));
      newValues = rawValues.map((v) => (std > 0 ? (v - mean) / std : 0));
    } else if (transformType === "min_max") {
      const min = Math.min(...rawValues);
      const max = Math.max(...rawValues);
      const range = max - min;
      newValues = rawValues.map((v) => (range > 0 ? (v - min) / range : 0));
    } else if (transformType === "moving_avg") {
      const k = 5;
      newValues = rawValues.map((_, idx) => {
        if (idx < k - 1) return rawValues[idx];
        const slice = rawValues.slice(idx - k + 1, idx + 1);
        return slice.reduce((a, b) => a + b, 0) / k;
      });
    }

    const updatedColumns: ColumnMeta[] = [
      ...dataset.columns,
      {
        key: colName,
        name: colName,
        type: "number",
        validCount: n,
        nullCount: 0,
      },
    ];

    const updatedData: DataPoint[] = dataset.data.map((row, idx) => ({
      ...row,
      [colName]: Number(newValues[idx].toFixed(4)),
    }));

    onUpdateDataset({
      ...dataset,
      columns: updatedColumns,
      data: updatedData,
    });

    setIsTransformOpen(false);
    setNewColName("");
  };

  // Export current dataset to CSV
  const handleExportCSV = () => {
    const csv = Papa.unparse(dataset.data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${dataset.name.replace(/\s+/g, "_")}_quantlab.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Action Bar */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#f3f3f5] flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-400" />
              <span>استوديو البيانات والتحويلات الرياضية (Data Studio & Feature Engineering)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#888891] mt-1">
              إدارة الأعمدة، استيراد ملفات CSV، وتوليد متغيرات رياضية جديدة (عوائد لوغاريتمية، درجات معيارية Z-Scores).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Open Transformation Modal */}
            <button
              id="feature-engineering-btn"
              onClick={() => setIsTransformOpen(!isTransformOpen)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#16161a] hover:bg-[#202026] text-blue-400 font-semibold text-xs rounded-lg border border-[#26262b] transition cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-blue-400" />
              <span>توليد متغير جديد (Transform)</span>
            </button>

            {/* Upload CSV input */}
            <label className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg cursor-pointer shadow transition">
              <Upload className="w-3.5 h-3.5" />
              <span>رفع ملف CSV</span>
              <input
                type="file"
                accept=".csv, .tsv, .txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Export CSV */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#16161a] hover:bg-[#202026] text-[#e0e0e0] font-semibold text-xs rounded-lg border border-[#26262b] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تصدير CSV</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mt-3 p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
            {uploadError}
          </div>
        )}

        {/* Feature Engineering Drawer / Modal */}
        {isTransformOpen && (
          <div className="mt-4 p-4 rounded-xl bg-[#16161a] border border-blue-800/60 transition-all">
            <h3 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              <span>إضافة متغير محسوب (Feature Engineering)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-[#888891] block mb-1">المتغير الأساسي (Source Column):</label>
                <select
                  value={sourceCol}
                  onChange={(e) => setSourceCol(e.target.value)}
                  className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-[#e0e0e0]"
                >
                  {dataset.columns
                    .filter((c) => c.type === "number")
                    .map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-[#888891] block mb-1">نوع التحويل الرياضي:</label>
                <select
                  value={transformType}
                  onChange={(e) => setTransformType(e.target.value as any)}
                  className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-[#e0e0e0]"
                >
                  <option value="pct_change">نسبة التغير الدوري (% Change)</option>
                  <option value="log_return">العائد اللوغاريتمي (Log Return %)</option>
                  <option value="z_score">الدرجة المعيارية (Z-Score Standardization)</option>
                  <option value="min_max">التطبيع من 0 إلى 1 (Min-Max Scaling)</option>
                  <option value="moving_avg">المتوسط المتحرك (5-period Moving Average)</option>
                </select>
              </div>

              <div>
                <label className="text-[#888891] block mb-1">اسم العمود الجديد (اختياري):</label>
                <input
                  type="text"
                  placeholder={`مثال: ${sourceCol}_${transformType}`}
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  className="w-full bg-[#0f0f12] border border-[#26262b] rounded px-2.5 py-1.5 text-[#e0e0e0]"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleApplyTransformation}
                  className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow transition cursor-pointer"
                >
                  تطبيق وإضافة للجدول
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dataset Summary & Table Preview */}
      <div className="bg-[#0f0f12] border border-[#26262b] rounded-xl p-4 sm:p-6 shadow-sm">
        {/* Table Search & Pagination Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#888891] absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="بحث في البيانات..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#16161a] border border-[#26262b] rounded-lg pr-9 pl-3 py-1.5 text-xs text-[#e0e0e0] focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[#888891]">
            <span>إجمالي السجلات: <strong className="text-[#f3f3f5] font-mono">{filteredData.length}</strong></span>
            <span>عدد الأعمدة: <strong className="text-[#f3f3f5] font-mono">{dataset.columns.length}</strong></span>

            {/* Page size */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="عدد الصفوف في الصفحة"
              className="bg-[#16161a] border border-[#26262b] rounded px-2 py-1 text-[#e0e0e0]"
            >
              <option value={10}>10 صفوف</option>
              <option value={15}>15 صف</option>
              <option value={30}>30 صف</option>
              <option value={50}>50 صف</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-lg border border-[#26262b]">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="bg-[#16161a] text-[#e0e0e0] border-b border-[#26262b] font-semibold">
                <th className="p-3 w-12 text-center border-l border-[#26262b]">#</th>
                {dataset.columns.map((col) => (
                  <th key={col.key} className="p-3 whitespace-nowrap border-l border-[#26262b] last:border-l-0">
                    <div className="flex items-center justify-between gap-2">
                      <span>{col.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#0f0f12] text-[#888891] font-mono border border-[#26262b]">
                        {col.type}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26262b] bg-[#0f0f12] font-mono">
              {paginatedData.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#16161a]/60 transition">
                  <td className="p-2.5 text-center text-[#666670] border-l border-[#26262b]">
                    {startIndex + rIdx + 1}
                  </td>
                  {dataset.columns.map((col) => {
                    const val = row[col.key];
                    const isNum = col.type === "number";
                    return (
                      <td
                        key={col.key}
                        className={`p-2.5 border-l border-[#26262b] last:border-l-0 whitespace-nowrap ${
                          isNum ? "text-[#f3f3f5]" : "text-[#888891] font-sans"
                        }`}
                      >
                        {isNum && typeof val === "number"
                          ? val.toLocaleString(undefined, { maximumFractionDigits: 4 })
                          : String(val ?? "-")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between mt-4 text-xs text-[#888891]">
          <div>
            صفحة <strong className="text-[#f3f3f5]">{currentPage}</strong> من <strong className="text-[#f3f3f5]">{totalPages}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded bg-[#16161a] border border-[#26262b] disabled:opacity-30 hover:bg-[#202026] text-[#e0e0e0] transition cursor-pointer"
              title="الصفحة السابقة"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded bg-[#16161a] border border-[#26262b] disabled:opacity-30 hover:bg-[#202026] text-[#e0e0e0] transition cursor-pointer"
              title="الصفحة التالية"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
