import { Toaster } from "@/components/ui/sonner";
import StakingDashboard from "./components/StakingDashboard";
import CustomConnectButton from "./components/CustomConnectButton";
import { AppKitProvider } from "./components/AppKitProvider";

export default function App() {
  return (
    <AppKitProvider>
      <div className="min-h-screen bg-[#09090b] text-zinc-50 font-sans selection:bg-brand/20 selection:text-white flex flex-col">
        <div className="sticky top-0 z-50 pt-4 px-4 sm:px-6 flex justify-center w-full pointer-events-none">
          <nav className="w-full max-w-5xl pointer-events-auto bg-[#0a0a0a]/60 backdrop-blur-2xl border border-white/10 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.5)] px-3 md:px-5 py-2 md:py-2.5 flex justify-between items-center transition-all duration-500 hover:border-brand/20 hover:shadow-[0_8px_40px_rgba(223,254,0,0.05)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black border border-white/10 flex items-center justify-center shadow-lg shadow-black/40 relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-brand/5" />
                <img src='/jip3064.png' alt="JIP30 Logo" className='w-5 h-5 object-contain relative z-10'/>
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white/90">
                JIP30 <span className="text-zinc-500 font-medium tracking-wide">LST</span>
              </h1>
            </div>

           
            <div className="flex items-center">
              <CustomConnectButton />
            </div>
          </nav>
        </div>

      
        <main className="flex-1 w-full max-w-5xl mx-auto pt-5 px-2 pb-6">
          <StakingDashboard />
        </main>
        <Toaster position="top-right" theme="dark" />
      </div>
    </AppKitProvider>
  );
}