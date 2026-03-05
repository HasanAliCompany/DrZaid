import { useRef, useState } from "react";
import { useRoute, Link } from "wouter";
import { usePatient, useUploadPrescriptionImage } from "@/hooks/use-patients";
import { Printer, ArrowRight, CloudUpload, CheckCircle } from "lucide-react";
import { format } from "date-fns";

export default function PrintablePrescription() {
  const [, params] = useRoute("/patients/:id/prescription/:prescId/print");
  const id = params?.id || "";
  const prescId = params?.prescId || "";

  const { data: patient, isLoading } = usePatient(id);
  const uploadImage = useUploadPrescriptionImage(id);
  const printRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);

  if (isLoading) return null;
  if (!patient) return <div>المريض غير موجود</div>;

  const prescription = patient.prescriptions?.find((p) => p.id === prescId);
  if (!prescription) return <div>الوصفة غير موجودة</div>;

  const handleSaveToDrive = async () => {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(printRef.current!, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        width: printRef.current!.offsetWidth,
        height: printRef.current!.offsetHeight,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await uploadImage.mutateAsync({ prescId, imageBlob: blob });
        setSaved(true);
      }, "image/png");
    } catch (e) {
      console.error("Failed to save prescription image:", e);
    }
  };

  const alreadySaved = saved || !!prescription.url;

  return (
    <div className="max-w-[820px] mx-auto relative pt-24 pb-10">

      {/* Action bar - no print */}
      <div className="no-print absolute top-0 left-0 right-0 flex flex-wrap justify-between items-center gap-3 mb-6 px-2">
        <Link href={`/patients/${id}`}>
          <button
            data-testid="button-back-patient"
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-xl font-bold shadow-sm"
          >
            <ArrowRight className="w-5 h-5" />
            عودة لملف المريض
          </button>
        </Link>

        <div className="flex gap-3">
          <button
            data-testid="button-save-drive"
            onClick={handleSaveToDrive}
            disabled={uploadImage.isPending || alreadySaved}
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-xl font-bold shadow-lg disabled:opacity-60"
          >
            {uploadImage.isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : alreadySaved ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <CloudUpload className="w-5 h-5" />
            )}
            {alreadySaved ? "تم الحفظ في Drive" : "حفظ صورة في Drive"}
          </button>

          <button
            data-testid="button-print"
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold shadow-xl"
          >
            <Printer className="w-5 h-5" />
            طباعة الوصفة
          </button>
        </div>
      </div>

      {/* Printable prescription card */}
      <div
        ref={printRef}
        id="prescription-print"
        className="bg-white text-black p-10 min-h-[1050px] flex flex-col shadow-2xl border border-gray-200"
        style={{ fontFamily: "Arial, sans-serif" }}
      >
        {/* Header */}
        <div className="text-center border-b-4 border-blue-900 pb-5 mb-6">
          <h1
            className="text-3xl font-black mb-2"
            style={{ color: "#1a3a6c" }}
            dir="rtl"
          >
            الدكتور زيد سمير ناجي المعموري
          </h1>
          <div className="space-y-1 text-base font-bold" style={{ color: "#333" }} dir="rtl">
            <p>بورد دكتوراه في جراحة الجملة العصبية</p>
            <p>علاج اورام الدماغ والحبل الشوكي</p>
            <p>علاج تشوهات الدماغ والحبل الشوكي الولادية</p>
            <p>جراحة العمود الفقري وتثبيت الفقرات</p>
            <p dir="ltr" className="text-lg font-black mt-1" style={{ color: "#1a3a6c" }}>
              M.B.Ch.B &nbsp; F.I.B.M.S (NS)
            </p>
          </div>
        </div>

        {/* Patient info row */}
        <div
          className="flex justify-between items-center mb-6 p-3 rounded-xl border border-gray-200"
          style={{ backgroundColor: "#f8f9fa" }}
          dir="rtl"
        >
          <div className="flex gap-2 items-center">
            <span className="font-bold text-sm" style={{ color: "#555" }}>اسم المريض:</span>
            <span className="font-bold text-blue-900">{patient.name}</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="font-bold text-sm" style={{ color: "#555" }}>العمر:</span>
            <span className="font-semibold">{patient.age || "---"}</span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="font-bold text-sm" style={{ color: "#555" }}>التاريخ:</span>
            <span className="font-semibold">
              {prescription.date
                ? format(new Date(prescription.date), "yyyy/MM/dd")
                : "---"}
            </span>
          </div>
        </div>

        {/* Rx Symbol */}
        <div className="mb-4" dir="ltr">
          <span
            className="text-5xl font-black"
            style={{ color: "#1a3a6c", fontFamily: "serif" }}
          >
            Rx
          </span>
        </div>

        {/* Diagnosis */}
        <div className="mb-6 px-2" dir="rtl">
          <span className="font-bold text-sm" style={{ color: "#777" }}>
            التشخيص:{" "}
          </span>
          <span className="text-lg font-bold">{prescription.diagnosis}</span>
        </div>

        {/* Drugs list */}
        <div className="flex-1 px-4 space-y-4" dir="rtl">
          {prescription.drugs.map((drug, i) => (
            <div
              key={i}
              className="flex gap-3 items-start border-b border-gray-100 pb-3"
            >
              <span
                className="font-black text-lg w-7 flex-shrink-0"
                style={{ color: "#1a3a6c" }}
              >
                {i + 1}.
              </span>
              <div className="flex-1">
                <p className="text-lg font-bold" style={{ color: "#111" }}>
                  {drug.name}
                </p>
                {(drug.dose || drug.duration) && (
                  <p className="text-sm font-semibold mt-0.5" style={{ color: "#555" }}>
                    {drug.dose && <span>{drug.dose}</span>}
                    {drug.dose && drug.duration && <span> &mdash; </span>}
                    {drug.duration && <span>{drug.duration}</span>}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          className="mt-auto pt-5 border-t-4 border-blue-900 text-center"
          dir="rtl"
        >
          <p className="text-xs font-bold" style={{ color: "#444", lineHeight: "1.8" }}>
            حلة شارع 60 مجمع الرشيد الطبي قرب مطعم سومر
            &nbsp;|&nbsp; رقم تسجيل العيادة 39855
            &nbsp;|&nbsp; تاريخ تسجيل العيادة 15/2/2010
          </p>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #prescription-print, #prescription-print * { visibility: visible !important; }
          #prescription-print { 
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            width: 100vw !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}
