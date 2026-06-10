import { useState } from 'react';
import { Copy, ShieldCheck, ArrowRightLeft, Coins, Compass, Milestone, Radio,  Check, BarChart3, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PublicKey } from '@solana/web3.js';
import { Button } from "@/components/ui/button";

const PROGRAM_ID = new PublicKey(import.meta.env.VITE_PROGRAM_ID_SOLANA);

export default function TokenInfoSection() {

  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(PROGRAM_ID.toBase58());
    toast.success("Contract Address Copied!");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="TokenInfoSection w-full relative z-10 bg-[#050507] py-20 sm:py-32 overflow-hidden">
      <div 
        className="absolute inset-0 opacity-[0.25] pointer-events-none mix-blend-screen"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 80%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 80%, transparent 100%)'
        }}
      />
      <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand/[0.04] blur-[120px] rounded-[100%] pointer-events-none -z-10" />
      <div className="absolute top-1/3 -right-[200px] w-[600px] h-[600px] bg-white/[0.01] blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -left-[200px] w-[500px] h-[500px] bg-brand/[0.02] blur-[150px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-32 relative">
        <div className="space-y-16 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-8 gap-4 relative z-20">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-brand uppercase">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> ENGINE_PARAMETERS 
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase drop-shadow-sm">
                Token Details
              </h2>
            </div>
            <div className="font-mono text-[10px] text-brand/80 tracking-widest bg-brand/[0.05] border border-brand/10 px-3 py-1.5 rounded-md uppercase backdrop-blur-md">
              Tonenomics
            </div>
          </div>
          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden lg:block z-0" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.02)" />
                <stop offset="50%" stopColor="rgba(223,254,0,0.25)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
              </linearGradient>
            </defs>
            <path d="M 33% 25% L 66% 25%" stroke="url(#edgeGradient)" strokeWidth="1.5" fill="none" />
            <path d="M 33% 25% L 66% 25%" stroke="rgba(223,254,0,0.8)" strokeWidth="2" strokeDasharray="10 100" className="animate-[dash_3s_linear_infinite]" fill="none" />
            <path d="M 33% 75% L 66% 75%" stroke="url(#edgeGradient)" strokeWidth="1.5" fill="none" />
            <path d="M 33% 75% L 66% 75%" stroke="rgba(223,254,0,0.8)" strokeWidth="2" strokeDasharray="10 100" className="animate-[dash_3s_linear_infinite]" fill="none" />
            
            <style>
              {`
                @keyframes dash {
                  to { stroke-dashoffset: -110; }
                }
              `}
            </style>
          </svg>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
            <div 
         
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300 flex flex-col justify-between min-h-[240px]"
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-brand/30 group-hover:bg-brand/10 transition-all shadow-inner">
                    <Coins className="w-5 h-5 text-zinc-400 group-hover:text-brand transition-colors" />
                  </div>
              
                </div>
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] mb-2 uppercase">FUNCTIONAL_ASSET</h3>
                <h4 className="text-xl font-bold text-zinc-100 tracking-wide">Liquid Tokenization</h4>
                <p className="text-zinc-500 text-sm leading-relaxed mt-3 group-hover:text-zinc-400 transition-colors">
                  JIP30 isolates capital lockups by delivering fluid representation tokens instantly, optimizing composite yield allocation strategies.
                </p>
              </div>
            </div>
            <div 
          
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300 flex flex-col justify-between min-h-[240px]"
            >
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 -translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-brand/30 group-hover:bg-brand/10 transition-all shadow-inner">
                    <Compass className="w-5 h-5 text-zinc-400 group-hover:text-brand transition-colors" />
                  </div>
                  
                </div>
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] mb-2 uppercase">AGGREGATE_SUPPLY</h3>
                <h4 className="text-xl font-bold text-zinc-100 tracking-wide mb-2">Mint Cap Protocol</h4>
                <div className="text-4xl font-black text-white tracking-tight py-1 group-hover:text-brand transition-colors duration-500 drop-shadow-sm">
                  Infinite
                </div>
              </div>
            </div>
            <div 
         
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300 md:col-span-2 lg:col-span-1 flex flex-col justify-between min-h-[240px]"
            >
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 -translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-brand/30 group-hover:bg-brand/10 transition-all shadow-inner">
                    <Milestone className="w-5 h-5 text-zinc-400 group-hover:text-brand transition-colors" />
                  </div>
                
                </div>
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] mb-2 uppercase">Mint Address</h3>
                <h4 className="text-xl font-bold text-zinc-100 tracking-wide mb-4">Deployment Hub</h4>
                
                <div className="bg-[#050507] border border-white/5 rounded-2xl p-4 relative overflow-hidden group-hover:border-white/10 transition-colors">
                  <p className="text-zinc-500 text-[10px] font-mono break-all mb-4 tracking-widest leading-relaxed select-all">
                    {PROGRAM_ID.toBase58()}
                  </p>
                  <Button 
                    variant="secondary" 
                    onClick={copyToClipboard}
                    className={`w-full text-xs font-bold font-mono tracking-widest h-10 border rounded-xl transition-all duration-300 flex items-center justify-center gap-2
                      ${copied 
                        ? 'bg-brand/10 text-brand border-brand/30 hover:bg-brand/20' 
                        : 'bg-[#09090b] text-zinc-300 hover:text-white border-white/5 hover:border-white/20 hover:bg-[#111115]'
                      }
                    `}
                  >
                    {copied ? <Check className="w-4 h-4 text-brand" /> : <Copy className="w-4 h-4" />}
                    {copied ? "COPIED" : "COPY ADDRESS"}
                  </Button>
                </div>
              </div>
            </div>
            <div 
           
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 flex flex-col justify-center min-h-[200px] hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300"
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div className="flex justify-between items-start mb-2 absolute top-6 left-6 right-6">
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] uppercase">Ticker</h3>
        
              </div>
              <div className="text-6xl sm:text-7xl font-black text-white tracking-tighter group-hover:text-brand transition-all duration-500 mt-6 drop-shadow-sm">
                JIP30
              </div>
            </div>
            <div 
         
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 flex flex-col justify-center min-h-[200px] hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300"
            >
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 -translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div className="flex justify-between items-start mb-2 absolute top-6 left-6 right-6">
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] uppercase">Token Decimal</h3>
                
              </div>
              <div className="text-6xl sm:text-7xl font-black text-white tracking-tighter group-hover:text-brand transition-all duration-500 mt-6 drop-shadow-sm">
                9
              </div>
            </div>
            <div 
          
              className="group relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 hover:border-brand/40 hover:bg-[#0c0c0e] hover:shadow-[0_0_40px_rgba(223,254,0,0.05)] transition-all duration-300 flex flex-col justify-between min-h-[200px] md:col-span-2 lg:col-span-1"
            >
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#050507] border border-white/20 -translate-x-[5px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors z-20" />
              
              <div>
                <div className="flex justify-between items-start mb-8">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-brand/30 group-hover:bg-brand/10 transition-all shadow-inner">
                    <ShieldCheck className="w-5 h-5 text-zinc-400 group-hover:text-brand transition-colors" />
                  </div>
                  
                </div>
                <h3 className="text-[10px] font-mono font-bold text-zinc-500 tracking-[0.2em] mb-2 uppercase">SECURITY_PERIMETER</h3>
                <h4 className="text-xl font-bold text-zinc-100 tracking-wide">Protocol Commitment</h4>
                <p className="text-zinc-500 text-sm leading-relaxed mt-3 group-hover:text-zinc-400 transition-colors">
                  Immutable program matrices secure localized parameters, enforcing trustless accuracy vectors seamlessly across endpoints.
                </p>
              </div>
            </div>

          </div>
        </div>
        <div className="space-y-12 sm:space-y-16 relative pt-6 sm:pt-10">
          
          <div className="flex flex-col gap-4 sm:gap-5 relative z-20 border-b border-white/[0.04] pb-8 sm:pb-10">
            <div className="flex items-center gap-3 text-[9px] sm:text-[10px] font-mono tracking-[0.3em] text-zinc-500 uppercase">
              <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.5} /> PIPELINE_SCHEDULER // LOGIC_FLOW
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter uppercase drop-shadow-sm flex flex-wrap items-center gap-x-3 gap-y-1">
              Workflow <span className="text-zinc-600">Matrix</span>
            </h2>
            <div className="mt-1 sm:mt-2">
              <span className="inline-flex items-center font-mono text-[9px] sm:text-[10px] font-bold text-zinc-300 bg-transparent border border-white/10 px-4 py-2 rounded-full tracking-[0.2em] uppercase backdrop-blur-md">
                3_CONNECTED_STEPS
              </span>
            </div>
          </div>

          <svg className="absolute inset-0 w-full h-full pointer-events-none hidden lg:block z-0" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="flowEdgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.0)" />
                <stop offset="50%" stopColor="rgba(223,254,0,0.25)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
              </linearGradient>
            </defs>
            
            <path d="M 33% 25% L 66% 25%" stroke="url(#flowEdgeGradient)" strokeWidth="1" fill="none" />
            <path d="M 33% 25% L 66% 25%" stroke="rgba(223,254,0,0.6)" strokeWidth="1.5" strokeDasharray="6 150" className="animate-[dash_4s_linear_infinite]" fill="none" style={{ animationDelay: '0.5s' }} />
            <path d="M 66% 25% L 99% 25%" stroke="url(#flowEdgeGradient)" strokeWidth="1" fill="none" />
            <path d="M 66% 25% L 99% 25%" stroke="rgba(223,254,0,0.6)" strokeWidth="1.5" strokeDasharray="6 150" className="animate-[dash_4s_linear_infinite]" fill="none" style={{ animationDelay: '1.5s' }} />
          </svg>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative z-10">
            
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 relative overflow-hidden group hover:border-[#2a2a2a] hover:bg-[#0c0c0c] transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] min-h-[220px]">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#111] border border-zinc-700 translate-x-[4px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors duration-500 z-20 shadow-[0_0_10px_rgba(223,254,0,0)] group-hover:shadow-[0_0_8px_rgba(223,254,0,0.5)]" />
              
              <div className="absolute -bottom-4 -right-4 text-[10rem] sm:text-[12rem] font-black text-white/[0.02] select-none group-hover:text-white/[0.03] transition-colors duration-500 font-mono leading-none pointer-events-none">01</div>
              
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/[0.02] flex items-center justify-center mb-6 sm:mb-8 border border-white/[0.05] group-hover:bg-brand/5 group-hover:border-brand/20 transition-all duration-500 relative z-10">
                <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500 group-hover:text-brand transition-colors duration-500" strokeWidth={1.5} />
              </div>
              
              <div className="flex items-center gap-2 mb-2 sm:mb-3 relative z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-brand transition-colors duration-500 shadow-[0_0_5px_rgba(223,254,0,0)] group-hover:shadow-[0_0_5px_rgba(223,254,0,0.8)]" />
                <span className="text-[8px] sm:text-[9px] font-mono text-zinc-500 tracking-[0.2em] uppercase transition-colors duration-500 group-hover:text-zinc-400">STAGE_01 // AUTHENTICATE</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3 relative z-10 tracking-wide">Connect Wallet</h3>
              <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed relative z-10 font-medium group-hover:text-zinc-400 transition-colors duration-500 max-w-[90%]">
                Securely link your preferred Web3 wallet to initialize your session with the staking gateway.
              </p>
            </div>

 
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 relative overflow-hidden group hover:border-[#2a2a2a] hover:bg-[#0c0c0c] transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] min-h-[220px]">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#111] border border-zinc-700 -translate-x-[4px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors duration-500 z-20 shadow-[0_0_10px_rgba(223,254,0,0)] group-hover:shadow-[0_0_8px_rgba(223,254,0,0.5)]" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#111] border border-zinc-700 translate-x-[4px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors duration-500 z-20 shadow-[0_0_10px_rgba(223,254,0,0)] group-hover:shadow-[0_0_8px_rgba(223,254,0,0.5)]" />
              
           
              <div className="absolute -bottom-4 -right-4 text-[10rem] sm:text-[12rem] font-black text-white/[0.02] select-none group-hover:text-white/[0.03] transition-colors duration-500 font-mono leading-none pointer-events-none">02</div>
              
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/[0.02] flex items-center justify-center mb-6 sm:mb-8 border border-white/[0.05] group-hover:bg-brand/5 group-hover:border-brand/20 transition-all duration-500 relative z-10">
                <ArrowRightLeft className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500 group-hover:text-brand transition-colors duration-500" strokeWidth={1.5} />
              </div>
              
              <div className="flex items-center gap-2 mb-2 sm:mb-3 relative z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-brand transition-colors duration-500 shadow-[0_0_5px_rgba(223,254,0,0)] group-hover:shadow-[0_0_5px_rgba(223,254,0,0.8)]" />
                <span className="text-[8px] sm:text-[9px] font-mono text-zinc-500 tracking-[0.2em] uppercase transition-colors duration-500 group-hover:text-zinc-400">STAGE_02 // EXECUTION</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3 relative z-10 tracking-wide">Stake or Unstake</h3>
              <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed relative z-10 font-medium group-hover:text-zinc-400 transition-colors duration-500 max-w-[90%]">
                Input your target SOL amount to stake, or JIP30 to unstake. Approve the contract directly within your interface.
              </p>
            </div>

            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 relative overflow-hidden group hover:border-[#2a2a2a] hover:bg-[#0c0c0c] transition-all duration-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] min-h-[220px]">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#111] border border-zinc-700 -translate-x-[4px] hidden lg:block group-hover:bg-brand group-hover:border-brand transition-colors duration-500 z-20 shadow-[0_0_10px_rgba(223,254,0,0)] group-hover:shadow-[0_0_8px_rgba(223,254,0,0.5)]" />
           
              <div className="absolute -bottom-4 -right-4 text-[10rem] sm:text-[12rem] font-black text-white/[0.02] select-none group-hover:text-white/[0.03] transition-colors duration-500 font-mono leading-none pointer-events-none">03</div>
              
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/[0.02] flex items-center justify-center mb-6 sm:mb-8 border border-white/[0.05] group-hover:bg-brand/5 group-hover:border-brand/20 transition-all duration-500 relative z-10">
                <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500 group-hover:text-brand transition-colors duration-500" strokeWidth={1.5} />
              </div>
              
              <div className="flex items-center gap-2 mb-2 sm:mb-3 relative z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-brand transition-colors duration-500 shadow-[0_0_5px_rgba(223,254,0,0)] group-hover:shadow-[0_0_5px_rgba(223,254,0,0.8)]" />
                <span className="text-[8px] sm:text-[9px] font-mono text-zinc-500 tracking-[0.2em] uppercase transition-colors duration-500 group-hover:text-zinc-400">STAGE_03 // SETTLEMENT</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3 relative z-10 tracking-wide">Settle & Compound</h3>
              <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed relative z-10 font-medium group-hover:text-zinc-400 transition-colors duration-500 max-w-[90%]">
                Receive JIP30 liquid tokens instantly to auto-compound yield, or retrieve your native SOL balance back into your connected wallet.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}