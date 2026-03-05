import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreatePatient } from "@/hooks/use-patients";
import { patientSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus } from "lucide-react";

// Omit server-generated fields
const insertSchema = patientSchema.omit({ id: true, files: true, prescriptions: true });
type FormValues = z.infer<typeof insertSchema>;

export default function AddPatient() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createPatient = useCreatePatient();

  const form = useForm<FormValues>({
    resolver: zodResolver(insertSchema),
    defaultValues: {
      name: "",
      phone: "",
      age: "",
      gender: undefined,
      notes: "",
      visitDate: new Date().toISOString().split('T')[0], // Default to today
    },
  });

  function onSubmit(data: FormValues) {
    createPatient.mutate(data, {
      onSuccess: (result) => {
        toast({
          title: "تم الإضافة بنجاح",
          description: "تمت إضافة المراجع إلى الأرشيف.",
        });
        setLocation(`/patient/${result.id}`);
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "خطأ في الإضافة",
          description: error.message,
        });
      }
    });
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-800 flex items-center gap-3">
          <UserPlus className="w-8 h-8 text-primary" />
          إضافة مراجع جديد
        </h1>
        <p className="text-muted-foreground mt-2">قم بإدخال بيانات المراجع الأساسية لفتح ملف جديد له في الأرشيف.</p>
      </div>

      <Card className="premium-card">
        <CardContent className="p-6 sm:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="text-base">الاسم الرباعي <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="أدخل اسم المراجع كامل" className="h-12 text-lg rounded-xl bg-slate-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف</FormLabel>
                      <FormControl>
                        <Input placeholder="07..." dir="ltr" className="h-12 rounded-xl text-right bg-slate-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="visitDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تاريخ المراجعة</FormLabel>
                      <FormControl>
                        <Input type="date" className="h-12 rounded-xl bg-slate-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العمر</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="سنة" className="h-12 rounded-xl bg-slate-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الجنس</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl bg-slate-50">
                            <SelectValue placeholder="اختر الجنس" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">ذكر</SelectItem>
                          <SelectItem value="female">أنثى</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ملاحظات عن الحالة</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="أضف أي ملاحظات طبية، أعراض، أو تاريخ مرضي..." 
                        className="min-h-[120px] resize-none rounded-xl bg-slate-50 p-4" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 flex justify-end">
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={createPatient.isPending}
                  className="rounded-xl px-8 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5"
                >
                  {createPatient.isPending ? (
                    <>
                      <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                      جاري الحفظ...
                    </>
                  ) : (
                    "حفظ بيانات المراجع"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
