import { useState } from "react";
import { Link, useRoute, useLocation } from "wouter";
import { usePatient, useUploadPatientFile } from "@/hooks/use-patients";
import {
  UserCircle, Calendar, Phone, FileText,
  Upload, FilePlus2, FileImage, File, AlertCircle, ArrowRight, ExternalLink
} from "lucide-react";
import { format } from "date-fns";

export default function PatientProfile() {
  const [, params] = useRoute("/patients/:id");
  const id = params?.id || "";
  const { data: patient, isLoading } = usePatient(id);
  const uploadFile = useUploadPatientFile(id);
  const [, setLocation] = useLocation();

  const [activeTab, setActiveTab] = useState<"info" | "files" | "prescriptions">("info");

  // File upload state
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [fileTitle, setFileTitle] = useState("");
  const [fileNotes, setFileNotes] = useState("");
  const [showUploadForm, setShowUploadForm] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    setFileTitle(file.name);
    setFileNotes("");
    setShowUploadForm(true);
    e.target.value = "";
  };

  const handleFileSubmit = () => {
    if (!pendingFile) return;
    uploadFile.mutate(
      { file: pendingFile, title: fileTitle || pendingFile.name, notes: fileNotes },
      {
        onSuccess: () => {
          setPendingFile(null);
          setFileTitle("");
          setFileNotes("");
          setShowUploadForm(false);
        },
      }
    );
  };

  const cancelUpload = () => {
    setPendingFile(null);
    setFileTitle("");
    setFileNotes("");
    setShowUploadForm(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold">لم يتم العثور على المريض</h2>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="bg-card rounded-3xl p-6 md:p-8 shadow-xl border border-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16" />

        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center relative z-10">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 border-4 border-white shadow-sm">
            <UserCircle className="w-14 h-14" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-foreground">{patient.name}</h1>
              <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-bold">
                {patient.gender === "male"
                  ? "ذكر"
                  : patient.gender === "female"
                  ? "أنثى"
                  : "غير محدد"}
                {patient.age && ` • ${patient.age} سنة`}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground text-sm font-medium">
              <div className="flex items-center gap-1.5">
                <Phone className="w-4 h-4" />
                <span dir="ltr">{patient.phone || "لا يوجد هاتف"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>
                  تاريخ الزيارة:{" "}
                  {patient.visitDate
                    ? format(new Date(patient.visitDate), "yyyy/MM/dd")
                    : "غير محدد"}
                </span>
              </div>
            </div>
          </div>

          <Link href="/">
            <button
              data-testid="button-back-archive"
              className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-xl font-medium"
            >
              <ArrowRight className="w-4 h-4" />
              عودة للأرشيف
            </button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-card rounded-2xl border border-border">
        {[
          { id: "info", label: "معلومات الحالة", icon: FileText },
          { id: "prescriptions", label: "الوصفات الطبية", icon: FilePlus2 },
          { id: "files", label: "الملفات والتحاليل", icon: FileImage },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              data-testid={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all
                ${isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground"}`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div>
        {/* Info Tab */}
        {activeTab === "info" && (
          <div className="bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border">
            <h3 className="text-xl font-bold mb-4 text-primary flex items-center gap-2">
              <FileText className="w-6 h-6" />
              ملاحظات الحالة
            </h3>
            <div className="bg-muted/50 p-6 rounded-2xl min-h-[200px] border border-border/50">
              {patient.notes ? (
                <p className="whitespace-pre-wrap leading-relaxed text-foreground text-lg">
                  {patient.notes}
                </p>
              ) : (
                <p className="text-muted-foreground text-center italic">
                  لا توجد ملاحظات مدونة لهذا المريض.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Files Tab */}
        {activeTab === "files" && (
          <div className="bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                <FileImage className="w-6 h-6" />
                المرفقات والتحاليل
              </h3>

              <label
                data-testid="button-select-file"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold cursor-pointer bg-accent text-accent-foreground shadow-lg"
              >
                <Upload className="w-5 h-5" />
                <span>اختيار ملف</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  disabled={uploadFile.isPending}
                />
              </label>
            </div>

            {/* Upload form dialog */}
            {showUploadForm && pendingFile && (
              <div className="bg-muted/40 border-2 border-primary/30 rounded-2xl p-5 space-y-4">
                <h4 className="font-bold text-base text-foreground">تفاصيل الملف المرفق</h4>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">
                    عنوان التحليل / الفحص *
                  </label>
                  <input
                    data-testid="input-file-title"
                    type="text"
                    value={fileTitle}
                    onChange={(e) => setFileTitle(e.target.value)}
                    placeholder="مثال: تحليل دم شامل، صورة MRI..."
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground font-medium"
                    dir="rtl"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">
                    ملاحظات عن التحليل
                  </label>
                  <textarea
                    data-testid="input-file-notes"
                    value={fileNotes}
                    onChange={(e) => setFileNotes(e.target.value)}
                    placeholder="اكتب أي ملاحظات تخص هذا التحليل..."
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-border bg-background text-foreground font-medium resize-none h-20"
                    dir="rtl"
                  />
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={cancelUpload}
                    className="px-5 py-2 rounded-xl font-bold text-muted-foreground border border-border"
                  >
                    إلغاء
                  </button>
                  <button
                    data-testid="button-upload-file"
                    type="button"
                    onClick={handleFileSubmit}
                    disabled={uploadFile.isPending || !fileTitle.trim()}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl font-bold bg-primary text-primary-foreground shadow-md disabled:opacity-50"
                  >
                    {uploadFile.isPending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploadFile.isPending ? "جاري الرفع..." : "رفع الملف"}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {patient.files && patient.files.length > 0 ? (
                patient.files.map((file) => (
                  <a
                    key={file.id}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`file-card-${file.id}`}
                    className="group bg-background border-2 border-border p-4 rounded-2xl flex flex-col gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-primary flex-shrink-0">
                        {file.mimeType.includes("image") ? (
                          <FileImage className="w-6 h-6" />
                        ) : (
                          <File className="w-6 h-6" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-foreground line-clamp-1">
                          {file.title || file.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5" dir="ltr">
                          {file.mimeType}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </div>
                    {file.notes && (
                      <p className="text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg line-clamp-2">
                        {file.notes}
                      </p>
                    )}
                  </a>
                ))
              ) : (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-border rounded-3xl bg-background/50">
                  <FileImage className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-medium">
                    لم يتم رفع أي تحاليل أو ملفات بعد
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Prescriptions Tab */}
        {activeTab === "prescriptions" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-card p-6 rounded-3xl shadow-sm border border-border">
              <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                <FilePlus2 className="w-6 h-6" />
                سجل الوصفات الطبية
              </h3>
              <Link href={`/patients/${patient.id}/prescription/new`}>
                <button
                  data-testid="button-new-prescription"
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/25"
                >
                  <FilePlus2 className="w-5 h-5" />
                  إنشاء وصفة جديدة
                </button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patient.prescriptions && patient.prescriptions.length > 0 ? (
                patient.prescriptions.map((presc) => (
                  <div
                    key={presc.id}
                    data-testid={`prescription-card-${presc.id}`}
                    className="bg-card p-6 rounded-3xl border border-border shadow-sm relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-2 h-full bg-primary/80" />

                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-secondary px-3 py-1 rounded-full text-xs font-bold text-secondary-foreground flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {presc.date ? format(new Date(presc.date), "yyyy/MM/dd") : ""}
                      </div>
                      <Link
                        href={`/patients/${patient.id}/prescription/${presc.id}/print`}
                      >
                        <button
                          data-testid={`button-print-${presc.id}`}
                          className="text-primary p-2 rounded-lg"
                          title="فتح وطباعة الوصفة"
                        >
                          <FileText className="w-5 h-5" />
                        </button>
                      </Link>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground font-bold mb-1">
                        التشخيص
                      </p>
                      <p className="font-bold text-lg text-foreground">
                        {presc.diagnosis || "غير محدد"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground font-bold mb-2">
                        الأدوية الموصوفة
                      </p>
                      <div className="space-y-1">
                        {presc.drugs.map((drug, idx) => (
                          <div
                            key={idx}
                            className="flex gap-2 items-baseline text-sm"
                          >
                            <span className="font-bold text-foreground">
                              {drug.name}
                            </span>
                            {(drug.dose || drug.duration) && (
                              <span className="text-muted-foreground text-xs">
                                {[drug.dose, drug.duration]
                                  .filter(Boolean)
                                  .join(" — ")}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {presc.url && (
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <a
                          href={presc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-green-600 font-bold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          صورة الوصفة محفوظة في Drive
                        </a>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-border rounded-3xl bg-card">
                  <FilePlus2 className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-foreground">لا توجد وصفات</h3>
                  <p className="text-muted-foreground mt-2">
                    قم بإنشاء وصفة طبية جديدة لتبدأ.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
