import React, { useState, useEffect } from "react";
import PrescriptionGenerator from "./components/PrescriptionGenerator";
import { DownloadCloud, X } from "lucide-react";

const App: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      setShowInstallBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    
    // We've used the prompt, and can't use it again
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans" dir="rtl">
      {/* PWA Install Banner */}
      {showInstallBanner && (
        <div className="bg-emerald-600 text-white p-4 sticky top-0 z-[200] no-print shadow-lg flex items-center justify-between animate-in slide-in-from-top duration-500">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <DownloadCloud size={24} />
            </div>
            <div>
              <p className="font-bold text-sm md:text-base">هل تريد تحميل التطبيق على جهازك؟</p>
              <p className="text-xs text-emerald-100">يمكنك استخدامه بدون إنترنت في أي وقت.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleInstallClick}
              className="bg-white text-emerald-600 px-6 py-2 rounded-xl font-bold text-sm hover:bg-emerald-50 transition-colors shadow-sm"
            >
              تحميل الآن
            </button>
            <button 
              onClick={() => setShowInstallBanner(false)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <main className="p-4 md:p-8 lg:p-12 max-w-7xl mx-auto">
        <PrescriptionGenerator />
      </main>
    </div>
  );
};

export default App;
