import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { usePatient, useCreatePrescription } from "@/hooks/use-patients";
import { useSettings, useAddDiagnosis, useAddDrug } from "@/hooks/use-settings";
import CreatableSelect from "react-select/creatable";
import { ArrowRight, Save, UserCircle, Pill, Plus, Trash2 } from "lucide-react";
import type { DrugEntry } from "@shared/schema";

const COMMON_DOSES = [
  "قرص واحد",
  "قرصان",
  "نصف قرص",
  "ملعقة صغيرة",
  "ملعقة كبيرة",
  "كبسولة واحدة",
  "حقنة واحدة",
];

const COMMON_DURATIONS = [
  "مرة واحدة يومياً",
  "مرتين يومياً",
  "ثلاث مرات يومياً",
  "أربع مرات يومياً",
  "كل 8 ساعات",
  "كل 12 ساعة",
  "عند الحاجة",
  "3 أيام",
  "5 أيام",
  "7 أيام",
  "10 أيام",
  "أسبوعان",
  "شهر",
  "مستمر",
];

const selectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    backgroundColor: "hsl(var(--background))",
    borderColor: state.isFocused ? "hsl(var(--primary))" : "hsl(var(--border))",
    borderWidth: "2px",
    borderRadius: "0.75rem",
    padding: "0.25rem",
    boxShadow: state.isFocused ? "0 0 0 4px hsl(var(--primary) / 0.1)" : "none",
    "&:hover": { borderColor: "hsl(var(--primary) / 0.5)" },
  }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "hsl(var(--primary))"
      : state.isFocused
      ? "hsl(var(--primary) / 0.1)"
      : "transparent",
    color: state.isSelected ? "white" : "hsl(var(--foreground))",
    cursor: "pointer",
    padding: "0.6rem 1rem",
  }),
  menu: (base: any) => ({
    ...base,
    borderRadius: "0.75rem",
    border: "1px solid hsl(var(--border))",
    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    overflow: "hidden",
    zIndex: 50,
  }),
  singleValue: (base: any) => ({
    ...base,
    color: "hsl(var(--foreground))",
  }),
};

type DrugRow = { name: string; dose: string; duration: string };

export default function NewPrescription() {
  const [, params] = useRoute("/patients/:id/prescription/new");
  const id = params?.id || "";
  const [, setLocation] = useLocation();

  const { data: patient } = usePatient(id);
  const { data: settings } = useSettings();

  const createPrescription = useCreatePrescription(id);
  const addDiagnosis = useAddDiagnosis();
  const addDrug = useAddDrug();

  const [selectedDiagnosis, setSelectedDiagnosis] = useState<{
    label: string;
    value: string;
  } | null>(null);

  const [drugRows, setDrugRows] = useState<DrugRow[]>([
    { name: "", dose: "", duration: "" },
  ]);

  const diagnosisOptions = (settings?.diagnoses || []).map((d) => ({
    label: d,
    value: d,
  }));

  const handleCreateDiagnosis = async (inputValue: string) => {
    await addDiagnosis.mutateAsync(inputValue);
    setSelectedDiagnosis({ label: inputValue, value: inputValue });
  };

  const updateRow = (idx: number, field: keyof DrugRow, value: string) => {
    setDrugRows((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      return updated;
    });
  };

  const addRow = () =>
    setDrugRows((prev) => [...prev, { name: "", dose: "", duration: "" }]);

  const removeRow = (idx: number) =>
    setDrugRows((prev) => prev.filter((_, i) => i !== idx));

  const handleBlurDrug = async (name: string) => {
    if (name.trim() && !(settings?.drugs || []).includes(name.trim())) {
      try {
        await addDrug.mutateAsync(name.trim());
      } catch {}
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDiagnosis) return;

    const drugs: DrugEntry[] = drugRows
      .filter((r) => r.name.trim() !== "")
      .map((r) => ({
        name: r.name.trim(),
        dose: r.dose.trim(),
        duration: r.duration.trim(),
      }));

    createPrescription.mutate(
      { diagnosis: selectedDiagnosis.value, drugs },
      {
        onSuccess: (result) => {
          setLocation(`/patients/${id}/prescription/${result.id}/print`);
        },
      }
    );
  };

  if (!patient) return null;

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground font-medium focus:outline-none focus:border-primary";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <header className="flex items-center gap-4">
        <Link href={`/patients/${id}`}>
          <div
            data-testid="button-back"
            className="p-2 bg-secondary text-secondary-foreground rounded-full cursor-pointer"
          >
            <ArrowRight className="w-6 h-6" />
          </div>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">وصفة طبية جديدة</h1>
          <div className="flex items-center gap-2 mt-1 text-muted-foreground font-medium">
            <UserCircle className="w-4 h-4" />
            <span>المريض: {patient.name}</span>
          </div>
        </div>
      </header>

      <div className="bg-card rounded-3xl shadow-xl border border-border overflow-hidden">
        <div className="bg-primary/5 p-6 border-b border-border/50 flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl text-primary">
            <Pill className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">تفاصيل الوصفة</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">

          {/* Diagnosis */}
          <div className="space-y-2" style={{ position: "relative", zIndex: 30 }}>
            <label className="text-base font-bold text-foreground block">
              التشخيص *
            </label>
            <CreatableSelect
              isClearable
              isRtl
              placeholder="اختر أو اكتب تشخيصاً جديداً..."
              options={diagnosisOptions}
              value={selectedDiagnosis}
              onChange={(val) => setSelectedDiagnosis(val as any)}
              onCreateOption={handleCreateDiagnosis}
              formatCreateLabel={(val) => `إضافة التشخيص "${val}"`}
              styles={selectStyles}
              noOptionsMessage={() => "اكتب للبحث أو الإضافة"}
            />
          </div>

          {/* Drug rows */}
          <div className="space-y-4">
            <label className="text-base font-bold text-foreground block">
              الأدوية
            </label>

            {/* Datalists for autocomplete */}
            <datalist id="drug-list">
              {(settings?.drugs || []).map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
            <datalist id="dose-list">
              {COMMON_DOSES.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
            <datalist id="duration-list">
              {COMMON_DURATIONS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>

            {drugRows.map((row, idx) => (
              <div
                key={idx}
                className="bg-muted/40 border border-border rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold text-muted-foreground">
                    الدواء {idx + 1}
                  </span>
                  {drugRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="p-1 text-destructive rounded-lg"
                      data-testid={`button-remove-drug-${idx}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Drug name */}
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1 block">
                    اسم الدواء
                  </label>
                  <input
                    data-testid={`input-drug-name-${idx}`}
                    type="text"
                    list="drug-list"
                    value={row.name}
                    onChange={(e) => updateRow(idx, "name", e.target.value)}
                    onBlur={(e) => handleBlurDrug(e.target.value)}
                    placeholder="اكتب اسم الدواء..."
                    className={inputClass}
                    dir="rtl"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Dose */}
                  <div>
                    <label className="text-xs font-bold text-muted-foreground mb-1 block">
                      الجرعة
                    </label>
                    <input
                      data-testid={`input-drug-dose-${idx}`}
                      type="text"
                      list="dose-list"
                      value={row.dose}
                      onChange={(e) => updateRow(idx, "dose", e.target.value)}
                      placeholder="مثال: قرص واحد"
                      className={inputClass}
                      dir="rtl"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="text-xs font-bold text-muted-foreground mb-1 block">
                      المدة / التوقيت
                    </label>
                    <input
                      data-testid={`input-drug-duration-${idx}`}
                      type="text"
                      list="duration-list"
                      value={row.duration}
                      onChange={(e) => updateRow(idx, "duration", e.target.value)}
                      placeholder="مثال: مرتين يومياً"
                      className={inputClass}
                      dir="rtl"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addRow}
              data-testid="button-add-drug"
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-border rounded-2xl text-muted-foreground font-bold"
            >
              <Plus className="w-5 h-5" />
              إضافة دواء آخر
            </button>
          </div>

          <div className="pt-8 border-t border-border flex justify-end gap-4">
            <Link href={`/patients/${id}`}>
              <button
                type="button"
                className="px-6 py-3.5 rounded-xl font-bold text-muted-foreground"
              >
                إلغاء
              </button>
            </Link>
            <button
              type="submit"
              data-testid="button-save-prescription"
              disabled={createPrescription.isPending || !selectedDiagnosis}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createPrescription.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              <span>حفظ وعرض الوصفة</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
