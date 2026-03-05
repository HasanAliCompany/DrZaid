import { useState } from "react";
import { Link } from "wouter";
import { usePatients } from "@/hooks/use-patients";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ArrowUpDown, Calendar, Phone, ChevronLeft, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function Archive() {
  const { data: patients, isLoading, error } = usePatients();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortAsc, setSortAsc] = useState(false);

  const filteredPatients = patients?.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.phone && p.phone.includes(searchTerm)) ||
    p.visitDate.includes(searchTerm)
  ).sort((a, b) => {
    const dateA = new Date(a.visitDate).getTime();
    const dateB = new Date(b.visitDate).getTime();
    return sortAsc ? dateA - dateB : dateB - dateA;
  });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-destructive">
        <AlertCircle className="w-12 h-12 mb-4 opacity-50" />
        <h2 className="text-xl font-bold">حدث خطأ أثناء جلب البيانات</h2>
        <p className="opacity-80">يرجى المحاولة مرة أخرى لاحقاً</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-800">أرشيف المراجعين</h1>
          <p className="text-muted-foreground mt-1">إدارة والبحث في سجلات المرضى</p>
        </div>
        
        <div className="flex w-full sm:w-auto items-center gap-2">
          <div className="relative w-full sm:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="البحث بالاسم، الرقم، أو التاريخ..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 rounded-xl bg-white border-slate-200 shadow-sm"
            />
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setSortAsc(!sortAsc)}
            className="rounded-xl shadow-sm bg-white shrink-0"
            title="ترتيب حسب التاريخ"
          >
            <ArrowUpDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="rounded-2xl border-slate-100 overflow-hidden">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPatients?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
          <UsersIcon className="w-16 h-16 mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-600 mb-2">لا يوجد مراجعين</h3>
          <p className="text-slate-500 mb-6">لم يتم العثور على أي نتائج مطابقة لبحثك.</p>
          <Link href="/add" className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
            إضافة مراجع جديد
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPatients?.map((patient) => (
            <Link key={patient.id} href={`/patient/${patient.id}`} className="block group">
              <Card className="premium-card h-full overflow-hidden hover:border-primary/30 group-hover:-translate-y-1 transition-transform duration-300">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-primary transition-colors">
                      {patient.name}
                    </h3>
                    <span className="flex items-center text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-md shrink-0">
                      {patient.gender === 'male' ? 'ذكر' : patient.gender === 'female' ? 'أنثى' : 'غير محدد'}
                      {patient.age && ` • ${patient.age} سنة`}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span dir="ltr" className="text-right">{patient.phone || 'لا يوجد رقم'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{patient.visitDate ? format(new Date(patient.visitDate), 'yyyy-MM-dd') : 'غير محدد'}</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>عرض الملف الكامل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
