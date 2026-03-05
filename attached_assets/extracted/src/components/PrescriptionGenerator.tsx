import React, { useState, useRef } from "react";
import { 
  FileText, 
  Plus, 
  Trash2, 
  Download, 
  DownloadCloud,
  Printer, 
  CheckCircle2, 
  User,
  Stethoscope,
  Pill
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DIAGNOSES, MEDICATIONS, DOSAGE_PRESETS, FREQUENCY_PRESETS, DURATION_PRESETS } from "@/src/constants";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const PrescriptionGenerator: React.FC = () => {
  // Patient Details
  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientGender, setPatientGender] = useState("male");
  const [patientPhone, setPatientPhone] = useState("");

  // Diagnosis Details
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<string | "other">("");
  const [manualDiagnosis, setManualDiagnosis] = useState("");

  // Prescription Medications
  const [prescriptionMedications, setPrescriptionMedications] = useState<any[]>([]);
  
  const [isSuccess, setIsSuccess] = useState(false);
  const prescriptionRef = useRef<HTMLDivElement>(null);

  const addMedication = () => {
    setPrescriptionMedications([...prescriptionMedications, { 
      id: Date.now(), 
      name: "", 
      dosage: "", 
      frequency: "", 
      duration: "", 
      notes: "" 
    }]);
  };

  const removeMedication = (id: number) => {
    setPrescriptionMedications(prescriptionMedications.filter(m => m.id !== id));
  };

  const updateMedication = (id: number, field: string, value: string) => {
    setPrescriptionMedications(prescriptionMedications.map(m => 
      m.id === id ? { ...m, [field]: value } : m
    ));
  };

  const handleMedicationSelect = (id: number, medName: string) => {
    if (medName === "other") {
      setPrescriptionMedications(prescriptionMedications.map(m => 
        m.id === id ? { ...m, name: "", isManual: true } : m
      ));
      return;
    }

    const med = MEDICATIONS.find(m => m.name === medName);
    if (med) {
      setPrescriptionMedications(prescriptionMedications.map(m => 
        m.id === id ? { 
          ...m, 
          name: med.name, 
          dosage: "", 
          frequency: "", 
          duration: "",
          isManual: false
        } : m
      ));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const generatePDF = async () => {
    if (!prescriptionRef.current) return;
    
    const canvas = await html2canvas(prescriptionRef.current, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    
    const date = new Date().toISOString().split('T')[0];
    pdf.save(`${patientName || "Prescription"}_${date}.pdf`);
    
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 3000);
  };

  const currentDiagnosis = selectedDiagnosis === "other" ? manualDiagnosis : selectedDiagnosis;

  return (
    <div className="space-y-8" dir="rtl">
      {/* Header with Actions */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 no-print">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FileText className="text-emerald-500" />
          إصدار وصفة طبية
        </h1>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => {
              alert("لتحميل التطبيق:\n1. من متصفح Chrome أو Edge، اضغط على أيقونة (Install) في شريط العنوان.\n2. أو اضغط على القائمة (ثلاث نقاط) واختر 'Install App'.\n3. سيظهر التطبيق على سطح المكتب ويعمل بدون إنترنت.");
            }}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm no-print"
          >
            <DownloadCloud size={20} className="text-slate-500" />
            كيفية التحميل؟
          </button>
          <button 
            onClick={handlePrint}
            disabled={!patientName || prescriptionMedications.length === 0}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            <Printer size={20} />
            طباعة مباشرة
          </button>
          <button 
            onClick={generatePDF}
            disabled={!patientName || prescriptionMedications.length === 0}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <Download size={20} />
            حفظ ملف PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6 no-print">
          {/* Patient Details */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 text-emerald-600 font-bold text-lg border-b border-slate-50 pb-4">
              <User size={22} />
              بيانات المريض
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">اسم المريض</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                  placeholder="أدخل اسم المريض"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">العمر</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                  placeholder="أدخل العمر"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">الجنس</label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value)}
                >
                  <option value="male">ذكر</option>
                  <option value="female">أنثى</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">رقم الهاتف</label>
                <input 
                  type="tel" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                  placeholder="أدخل رقم الهاتف"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Diagnosis */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 text-emerald-600 font-bold text-lg border-b border-slate-50 pb-4">
              <Stethoscope size={22} />
              التشخيص
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">اختر التشخيص أو اكتب يدوياً</label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                  value={selectedDiagnosis}
                  onChange={(e) => setSelectedDiagnosis(e.target.value)}
                >
                  <option value="">-- اختر تشخيصاً --</option>
                  {DIAGNOSES.map((d, i) => (
                    <option key={i} value={d}>{d}</option>
                  ))}
                  <option value="other">أخرى (كتابة يدوية)</option>
                </select>
              </div>
              
              {selectedDiagnosis === "other" && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-2"
                >
                  <label className="text-sm font-bold text-slate-700">اكتب التشخيص هنا</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium"
                    placeholder="أدخل التشخيص يدوياً"
                    value={manualDiagnosis}
                    onChange={(e) => setManualDiagnosis(e.target.value)}
                  />
                </motion.div>
              )}
            </div>
          </div>

          {/* Medications */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <div className="flex items-center gap-3 text-emerald-600 font-bold text-lg">
                <Pill size={22} />
                الأدوية الموصوفة
              </div>
              <button 
                onClick={addMedication}
                className="text-emerald-500 hover:bg-emerald-50 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
              >
                <Plus size={18} />
                إضافة دواء
              </button>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {prescriptionMedications.map((med) => (
                  <motion.div 
                    key={med.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 relative group"
                  >
                    <button 
                      onClick={() => removeMedication(med.id)}
                      className="absolute top-4 left-4 p-2 text-rose-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">اسم الدواء (English)</label>
                        <select 
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
                          value={med.isManual ? "other" : med.name}
                          onChange={(e) => handleMedicationSelect(med.id, e.target.value)}
                        >
                          <option value="">-- اختر دواءً --</option>
                          {MEDICATIONS.map((m, i) => (
                            <option key={i} value={m.name}>{m.name}</option>
                          ))}
                          <option value="other">أخرى (كتابة يدوية)</option>
                        </select>
                        {med.isManual && (
                          <input 
                            type="text" 
                            placeholder="Enter medicine name (English)"
                            className="w-full mt-2 px-4 py-2.5 rounded-lg border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
                            value={med.name}
                            onChange={(e) => updateMedication(med.id, "name", e.target.value)}
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">الجرعة</label>
                        <input 
                          type="text" 
                          list={`dosage-presets-${med.id}`}
                          placeholder="مثال: 500mg"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
                          value={med.dosage}
                          onChange={(e) => updateMedication(med.id, "dosage", e.target.value)}
                        />
                        <datalist id={`dosage-presets-${med.id}`}>
                          {DOSAGE_PRESETS.map((p, i) => (
                            <option key={i} value={p} />
                          ))}
                        </datalist>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">التكرار (عربي)</label>
                        <input 
                          type="text" 
                          list={`frequency-presets-${med.id}`}
                          placeholder="مثال: مرتين يومياً"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
                          value={med.frequency}
                          onChange={(e) => updateMedication(med.id, "frequency", e.target.value)}
                        />
                        <datalist id={`frequency-presets-${med.id}`}>
                          {FREQUENCY_PRESETS.map((p, i) => (
                            <option key={i} value={p} />
                          ))}
                        </datalist>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">المدة (عربي)</label>
                        <input 
                          type="text" 
                          list={`duration-presets-${med.id}`}
                          placeholder="مثال: أسبوع"
                          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
                          value={med.duration}
                          onChange={(e) => updateMedication(med.id, "duration", e.target.value)}
                        />
                        <datalist id={`duration-presets-${med.id}`}>
                          {DURATION_PRESETS.map((p, i) => (
                            <option key={i} value={p} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {prescriptionMedications.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl">
                  <Pill size={48} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-400 font-medium">لم يتم إضافة أي أدوية بعد</p>
                  <button 
                    onClick={addMedication}
                    className="mt-4 text-emerald-500 font-bold hover:underline"
                  >
                    اضغط هنا لإضافة أول دواء
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-1 print-only-container">
          <div className="sticky top-8 space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 no-print">
              <Printer className="text-slate-400" size={20} />
              معاينة الوصفة
            </h3>
            
            <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden print:shadow-none print:border-none">
              <div 
                ref={prescriptionRef}
                className="p-8 bg-white w-full aspect-[1/1.414] flex flex-col print:p-4"
                style={{ fontFamily: "'Cairo', sans-serif" }}
              >
                {/* Header */}
                <div className="border-b-2 border-emerald-500 pb-4 mb-6">
                  <div className="text-right">
                    <h2 className="text-lg font-black text-slate-900 leading-tight">الدكتور الاختصاص اسماعيل محمود جليل</h2>
                    <p className="text-[10px] font-bold text-emerald-600 mt-1 leading-relaxed">
                      اختصاص الامراض الباطنية والقلبية والصدرية وداء السكري وضغط الدم وامراض الكلى والجهاز الهضمي والغدة الدرقية والغدد الصماء
                    </p>
                    <div className="text-[9px] text-slate-500 mt-2 space-y-0.5">
                      <p className="font-bold">M.B.CH.B. F.I.B.M.S</p>
                      <p>زميل المجلس العراقي للطب الباطني</p>
                    </div>
                  </div>
                </div>

                {/* Patient Info */}
                <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 rounded-xl text-sm print:bg-white print:border print:border-slate-100">
                  <div className="space-y-1">
                    <p className="text-slate-400 font-bold text-[10px] uppercase">المريض</p>
                    <p className="font-bold text-slate-900">{patientName || "---"}</p>
                  </div>
                  <div className="space-y-1 text-left">
                    <p className="text-slate-400 font-bold text-[10px] uppercase">التاريخ</p>
                    <p className="font-bold text-slate-900">{new Date().toLocaleDateString('ar-EG')}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-slate-400 font-bold text-[10px] uppercase">العمر / الجنس</p>
                    <p className="font-bold text-slate-900">
                      {patientName ? `${patientAge} سنة / ${patientGender === "male" ? "ذكر" : "أنثى"}` : "---"}
                    </p>
                  </div>
                  <div className="space-y-1 text-left">
                    <p className="text-slate-400 font-bold text-[10px] uppercase">التشخيص</p>
                    <p className="font-bold text-emerald-600">{currentDiagnosis || "---"}</p>
                  </div>
                </div>

                {/* RX Symbol */}
                <div className="text-4xl font-serif italic text-emerald-500 mb-4">Rx</div>

                {/* Medications List */}
                <div className="flex-1 space-y-4">
                  {prescriptionMedications.map((med, i) => (
                    <div key={med.id} className="border-b border-slate-100 pb-2">
                      <div className="flex justify-between items-center">
                        <p className="font-bold text-slate-900">{i + 1}. {med.name || "اسم الدواء"}</p>
                        <p className="text-xs font-bold text-slate-500">{med.dosage}</p>
                      </div>
                      <div className="flex gap-4 mt-1 text-[11px] text-slate-500 font-medium">
                        <p>{med.frequency}</p>
                        <p>•</p>
                        <p>لمدة {med.duration}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="mt-auto pt-6 border-t border-slate-100 flex justify-between items-end">
                  <div className="text-[9px] text-slate-500 space-y-0.5">
                    <p className="font-bold text-slate-600">عيادة الدكتور الاختصاص اسماعيل محمود جليل</p>
                    <p>حلة - شارع ٦٠ - مجمع الهدف الطبي</p>
                    <p className="text-emerald-600 font-bold">رقم الحجز: ٠٧٧٥٤٩٨٩٠٤٩</p>
                  </div>
                  <div className="text-center">
                    <div className="w-24 h-10 border-b border-slate-300 mb-1"></div>
                    <p className="text-[10px] font-bold text-slate-900">توقيع الدكتور</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-[100] no-print"
          >
            <CheckCircle2 size={24} />
            <span className="font-bold">تم حفظ الوصفة الطبية بنجاح!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PrescriptionGenerator;
