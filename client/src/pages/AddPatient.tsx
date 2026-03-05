import { useState } from "react";
import { useLocation } from "wouter";
import { useCreatePatient } from "@/hooks/use-patients";
import { UserPlus, Save, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function AddPatient() {
  const [location, setLocation] = useLocation();
  const createPatient = useCreatePatient();
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    age: "",
    gender: "male" as "male" | "female" | "other",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    createPatient.mutate({
      ...formData,
      visitDate: new Date().toISOString()
    }, {
      onSuccess: (newPatient) => {
        setLocation(`/patients/${newPatient.id}`);
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex items-center gap-4">
        <Link href="/">
          <div className="p-2 bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors cursor-pointer">
            <ArrowRight className="w-6 h-6" />
          </div>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">إضافة مراجع جديد</h1>
          <p className="text-muted-foreground mt-1">إدخال معلومات المريض للبدء بأرشفة حالته</p>
        </div>
      </header>

      <div className="bg-card rounded-3xl shadow-xl border border-border overflow-hidden">
        <div className="bg-primary/5 p-6 border-b border-border/50 flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl text-primary">
            <UserPlus className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">المعلومات الشخصية</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-foreground block">الاسم الرباعي واللقب *</label>
              <input
                required
                type="text"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="أدخل اسم المراجع الكامل"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground block">رقم الهاتف</label>
              <input
                type="text"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-right"
                placeholder="07XX XXX XXXX"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground block">العمر</label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="مثال: 45 سنة"
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-foreground block">الجنس</label>
              <div className="flex gap-4">
                {['male', 'female'].map((gender) => (
                  <label key={gender} className={`
                    flex-1 flex items-center justify-center gap-2 py-3 px-4 border-2 rounded-xl cursor-pointer transition-all
                    ${formData.gender === gender 
                      ? 'border-primary bg-primary/5 text-primary font-bold' 
                      : 'border-border text-muted-foreground hover:bg-secondary'}
                  `}>
                    <input
                      type="radio"
                      name="gender"
                      value={gender}
                      checked={formData.gender === gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value as any})}
                      className="hidden"
                    />
                    {gender === 'male' ? 'ذكر' : 'أنثى'}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-foreground block">ملاحظات حول الحالة</label>
              <textarea
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none"
                placeholder="أضف أي ملاحظات طبية أولية هنا..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-6 border-t border-border flex justify-end">
            <button
              type="submit"
              disabled={createPatient.isPending}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {createPatient.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              <span>حفظ وإنشاء الملف</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
