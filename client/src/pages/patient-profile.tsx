import { useState, useRef } from "react";
import { useRoute, Link } from "wouter";
import { usePatient, useUploadFile } from "@/hooks/use-patients";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { 
  User, Phone, Calendar, Clipboard, FileText, 
  UploadCloud, File as FileIcon, ArrowRight, 
  PlusCircle, Activity, ExternalLink, Loader2
} from "lucide-react";

export default function PatientProfile() {
  const [, params] = useRoute("/patient/:id");
  const id = params?.id || "";
  const { data: patient, isLoading } = usePatient(id);
  const uploadFile = useUploadFile();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("info");

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!patient) {
    return <div className="text-center py-20">لم يتم العثور على المراجع</div>;
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadFile.mutateAsync({ patientId: id, file });
      toast({ title: "تم الرفع", description: "تم رفع الملف بنجاح" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "خطأ", description: err.message });
    }
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 bg-white rounded-full hover:bg-slate-100 transition-colors border shadow-sm text-slate-600">
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-800">{patient.name}</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-sm font-medium">
                {patient.gender === 'male' ? 'ذكر' : patient.gender === 'female' ? 'أنثى' : 'غير محدد'}
                {patient.age && ` • ${patient.age} سنة`}
              </span>
              <span>رقم الملف: {patient.id.substring(0,8)}</span>
            </p>
          </div>
        </div>
        
        <Link href={`/patient/${id}/prescription/new`}>
          <Button className="rounded-xl shadow-md bg-primary hover:bg-primary/90 transition-all hover:-translate-y-0.5">
            <PlusCircle className="ml-2 w-5 h-5" />
            إنشاء وصفة طبية
          </Button>
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 p-1 bg-slate-200/50 rounded-xl mb-6">
          <TabsTrigger value="info" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <User className="w-4 h-4 ml-2" /> المعلومات الأساسية
          </TabsTrigger>
          <TabsTrigger value="files" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FileIcon className="w-4 h-4 ml-2" /> التحاليل والفحوصات
            {patient.files.length > 0 && (
              <span className="mr-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">{patient.files.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="prescriptions" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <FileText className="w-4 h-4 ml-2" /> الوصفات الطبية
            {patient.prescriptions.length > 0 && (
              <span className="mr-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">{patient.prescriptions.length}</span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="premium-card md:col-span-1 h-fit">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">بيانات التواصل</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">رقم الهاتف</p>
                    <p className="font-medium" dir="ltr">{patient.phone || 'لا يوجد'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">تاريخ المراجعة</p>
                    <p className="font-medium">
                      {patient.visitDate ? format(new Date(patient.visitDate), 'yyyy-MM-dd') : 'غير محدد'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="premium-card md:col-span-2">
              <CardHeader className="pb-4 border-b border-slate-100 mb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-primary" />
                  ملاحظات الحالة
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patient.notes ? (
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{patient.notes}</p>
                ) : (
                  <p className="text-slate-400 italic">لا توجد ملاحظات مسجلة لهذه الحالة.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="files" className="mt-0 space-y-6">
          <Card className="premium-card border-dashed border-2 bg-slate-50/50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">رفع التحاليل والفحوصات</h3>
              <p className="text-slate-500 mb-6 text-center max-w-md">
                قم برفع صور أو ملفات PDF للتحاليل والفحوصات الخاصة بالمريض ليتم أرشفتها في Google Drive.
              </p>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileUpload}
                accept="image/*,application/pdf"
              />
              <Button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadFile.isPending}
                className="rounded-xl px-8"
              >
                {uploadFile.isPending ? <Loader2 className="w-5 h-5 animate-spin ml-2" /> : null}
                اختر ملف للرفع
              </Button>
            </CardContent>
          </Card>

          {patient.files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {patient.files.map((file) => (
                <a 
                  key={file.id} 
                  href={file.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <Card className="premium-card h-full hover:border-primary/50 transition-colors">
                    <CardContent className="p-4 flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                        <FileIcon className="w-6 h-6" />
                      </div>
                      <p className="font-medium text-sm text-slate-700 truncate w-full" title={file.name}>
                        {file.name}
                      </p>
                      <div className="mt-2 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        عرض الملف <ExternalLink className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="prescriptions" className="mt-0">
          {patient.prescriptions.length === 0 ? (
            <Card className="premium-card">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="w-16 h-16 text-slate-200 mb-4" />
                <h3 className="text-xl font-bold mb-2">لا توجد وصفات طبية</h3>
                <p className="text-slate-500 mb-6">لم يتم إصدار أي وصفة طبية لهذا المراجع بعد.</p>
                <Link href={`/patient/${id}/prescription/new`}>
                  <Button variant="outline" className="rounded-xl">إنشاء وصفة الآن</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {patient.prescriptions.map((rx) => (
                <Card key={rx.id} className="premium-card">
                  <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary" />
                        <h4 className="font-bold text-lg">{rx.diagnosis}</h4>
                        <span className="text-sm text-slate-400 mr-2">
                          {format(new Date(rx.date), 'yyyy-MM-dd')}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mt-2">
                        {rx.drugs.map((drug, i) => (
                          <span key={i} className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-lg text-sm font-medium">
                            {drug}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <Link href={`/patient/${id}/prescription/${rx.id}/print`}>
                      <Button variant="secondary" className="rounded-xl shrink-0 gap-2">
                        <FileText className="w-4 h-4" />
                        عرض وطباعة
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
