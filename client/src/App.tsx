import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import AppLayout from "@/components/layout/AppLayout";
import Archive from "@/pages/Archive";
import AddPatient from "@/pages/AddPatient";
import PatientProfile from "@/pages/PatientProfile";
import NewPrescription from "@/pages/NewPrescription";
import PrintablePrescription from "@/pages/PrintablePrescription";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Archive} />
        <Route path="/patients/new" component={AddPatient} />
        <Route path="/patients/:id" component={PatientProfile} />
        <Route path="/patients/:id/prescription/new" component={NewPrescription} />
        <Route path="/patients/:id/prescription/:prescId/print" component={PrintablePrescription} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
