import { useState, useEffect, useRef } from 'react';
import { PublicKey, SystemProgram, LAMPORTS_PER_SOL, Connection, ComputeBudgetProgram, Transaction } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { Program, AnchorProvider, BN, web3, type Idl } from '@coral-xyz/anchor';
import { toast } from "sonner";

import { useAppKitAccount, useAppKitProvider } from '@reown/appkit/react';
import type { Provider } from '@reown/appkit-adapter-solana/react';

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, ArrowDown, RefreshCw, Sparkles, Droplets, Activity } from "lucide-react";

import idl from '../idl/jip30_staking.json';
import CustomConnectButton from './CustomConnectButton';
import { Spinner } from './ui/spinner';

const programIdl = idl as Idl;

const PROGRAM_ID = new PublicKey(import.meta.env.VITE_PROGRAM_ID_SOLANA!);
const RPC_CONNECTION = new Connection(import.meta.env.VITE_RPC_URL!, "confirmed");

interface UserData {
  stakedSol: number;
  jip30Balance: number;
  pendingRewards: number;
  walletBalance: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  type: 'node' | 'cross' | 'binary';
  value?: string;
}


const getCrispyError = (err: any) => {
  let text = err?.message || err?.toString() || "Transaction failed";
  text = text.replace(/https?:\/\/[^\s]+/g, '');
  if (text.includes('{')) text = text.substring(0, text.indexOf('{')).trim();
  if (text.includes('User rejected')) return "Cancelled by user";
  if (text.includes('HTTP Polling timeout')) return "Network timeout. Syncing...";
  if (text.includes('blockhash')) return "Network congested";
  return text.length > 45 ? text.substring(0, 42) + "..." : text.trim();
};

const notify = {
  loading: (msg: string) => toast.loading(` ${msg}`, {
    style: { background: '#09090b', color: '#a1a1aa', border: '1px solid #27272a', fontFamily: 'monospace', fontSize: '12px', fontWeight: 600 }
  }),
  success: (msg: string, id?: string | number) => toast.success(` ${msg}`, {
    id,
    style: { background: '#09090b', color: '#dffe00', border: '1px solid rgba(223,254,0,0.2)', fontFamily: 'monospace', fontSize: '12px', fontWeight: 600 }
  }),
  error: (msg: string, id?: string | number) => toast.error(` ${msg}`, {
    id,
    style: { background: '#09090b', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', fontFamily: 'monospace', fontSize: '12px', fontWeight: 600 }
  })
};

const sendAndPollHttpTransaction = async (tx: Transaction, anchorWallet: any, connection: Connection): Promise<string> => {
  const latestBlockhash = await connection.getLatestBlockhash('confirmed');
  tx.recentBlockhash = latestBlockhash.blockhash;
  tx.feePayer = anchorWallet.publicKey;

  const signedTx = await anchorWallet.signTransaction(tx);
  const signature = await connection.sendRawTransaction(signedTx.serialize(), { skipPreflight: false, maxRetries: 3 });

  let isConfirmed = false;
  let attempts = 0;
  const maxAttempts = 30; 

  while (!isConfirmed && attempts < maxAttempts) {
    const status = await connection.getSignatureStatuses([signature]);
    const confirmationStatus = status.value[0]?.confirmationStatus;
    if (confirmationStatus === 'confirmed' || confirmationStatus === 'finalized') return signature;
    if (status.value[0]?.err) throw new Error(`Tx Failed: ${JSON.stringify(status.value[0].err)}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    attempts++;
  }
  throw new Error("HTTP Polling timeout");
};

const Skeleton = ({ className }: { className?: string }) => (
  <span className={`animate-pulse bg-white/10 rounded block ${className}`} />
);

function CryptoCanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const connectionDistance = 140; 
    const mouseRadius = 180; 
    const hexChars = "0123456789ABCDEF";
    let mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const handleMouseLeave = () => { mouse.x = -1000; mouse.y = -1000; };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.resetTransform(); 
      ctx.scale(dpr, dpr);
      initParticles(width, height);
    };

    const initParticles = (width: number, height: number) => {
      particles = [];
      const particleCount = Math.floor((width * height) / 9000); 
      for (let i = 0; i < Math.min(particleCount, 120); i++) {
        const rand = Math.random();
        let type: Particle['type'] = 'node';
        if (rand > 0.85) type = 'cross';
        else if (rand > 0.70) type = 'binary';
        particles.push({
          x: Math.random() * width, y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35, vy: type === 'binary' ? (Math.random() * -0.5) - 0.1 : (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 1.5 + 0.5, type,
          value: type === 'binary' ? hexChars[Math.floor(Math.random() * hexChars.length)] : undefined
        });
      }
    };

    const drawNetwork = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.012)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
      for (let y = 0; y < height; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.x += p1.vx; p1.y += p1.vy;
        if (p1.type === 'binary') { if (p1.y < -20) p1.y = height + 20; } 
        else { if (p1.x < 0 || p1.x > width) p1.vx *= -1; if (p1.y < 0 || p1.y > height) p1.vy *= -1; }

        const dxMouse = p1.x - mouse.x; const dyMouse = p1.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        const isNearMouse = distMouse < mouseRadius;
        const baseAlpha = p1.type === 'binary' ? 0.15 : 0.4;
        const activeAlpha = isNearMouse ? baseAlpha + (1 - distMouse / mouseRadius) * 0.6 : baseAlpha;

        ctx.fillStyle = `rgba(223, 254, 0, ${activeAlpha})`;
        ctx.strokeStyle = `rgba(223, 254, 0, ${activeAlpha})`;

        if (p1.type === 'node') {
          ctx.beginPath();
          if (isNearMouse) { ctx.shadowBlur = 15; ctx.shadowColor = 'rgba(223, 254, 0, 0.8)'; }
          ctx.arc(p1.x, p1.y, isNearMouse ? p1.radius * 1.5 : p1.radius, 0, Math.PI * 2);
          ctx.fill(); ctx.shadowBlur = 0;

          if (isNearMouse) {
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(mouse.x, mouse.y);
            const mouseLineAlpha = (1 - distMouse / mouseRadius) * 0.3;
            ctx.strokeStyle = `rgba(223, 254, 0, ${mouseLineAlpha})`; ctx.lineWidth = 0.5; ctx.stroke();
            const force = (mouseRadius - distMouse) / mouseRadius;
            p1.x -= (dxMouse / distMouse) * force * 0.2; p1.y -= (dyMouse / distMouse) * force * 0.2;
          }

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            if (p2.type !== 'node') continue;
            const dx = p1.x - p2.x; const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < connectionDistance) {
              const lineAlpha = (1 - dist / connectionDistance) * (isNearMouse ? 0.35 : 0.15);
              ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(223, 254, 0, ${lineAlpha})`; ctx.lineWidth = 0.8; ctx.stroke();
            }
          }
        } else if (p1.type === 'cross') {
          ctx.beginPath(); ctx.moveTo(p1.x - 4, p1.y); ctx.lineTo(p1.x + 4, p1.y);
          ctx.moveTo(p1.x, p1.y - 4); ctx.lineTo(p1.x, p1.y + 4); ctx.lineWidth = 1; ctx.stroke();
        } else if (p1.type === 'binary') {
          ctx.font = '10px monospace'; ctx.fillText(p1.value || '0', p1.x, p1.y);
        }
      }
      animationFrameId = requestAnimationFrame(drawNetwork);
    };

    window.addEventListener('resize', resizeCanvas); resizeCanvas(); drawNetwork();
    return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseleave', handleMouseLeave); window.removeEventListener('resize', resizeCanvas); cancelAnimationFrame(animationFrameId); };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-screen h-screen pointer-events-none z-0" />;
}

export default function StakingDashboard() {
  const { address, isConnected, status } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider<Provider>('solana');
  
  const [stakeAmount, setStakeAmount] = useState<string>("");
  const [unstakeAmount, setUnstakeAmount] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isClaimLoading, setIsClaimLoading] = useState<boolean>(false); // NEW STATE FOR CLAIMING
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isFetchingData, setIsFetchingData] = useState<boolean>(true);
  const [userData, setUserData] = useState<UserData>({ stakedSol: 0, jip30Balance: 0, pendingRewards: 0, walletBalance: 0 });

  const isAuthLoading = status === 'connecting' || status === 'reconnecting';

  useEffect(() => {
    if (isConnected && address && walletProvider) {
      setIsFetchingData(true);
      fetchUserData().finally(() => setIsFetchingData(false));
    } else {
      setIsFetchingData(false);
    }
  }, [isConnected, address, walletProvider]);

  const getAnchorWallet = () => {
    if (!address || !walletProvider) return null;
    return {
      publicKey: new PublicKey(address),
      signTransaction: async (tx: any) => await (walletProvider as any).signTransaction(tx),
      signAllTransactions: async (txs: any[]) => await (walletProvider as any).signAllTransactions(txs),
    };
  };

  const getProgram = () => {
    const anchorWallet = getAnchorWallet();
    if (!anchorWallet) throw new Error("Wallet not connected");
    const provider = new AnchorProvider(RPC_CONNECTION, anchorWallet as any, { preflightCommitment: "confirmed" });
    return new Program(programIdl as any, provider) as any;
  };

  const fetchUserData = async () => {
    const anchorWallet = getAnchorWallet();
    if (!anchorWallet) return;

    try {
      const program = getProgram();
      const [mintPda] = PublicKey.findProgramAddressSync([Buffer.from("mint")], PROGRAM_ID);
      const [userStatePda] = PublicKey.findProgramAddressSync([Buffer.from("user_state_v2"), anchorWallet.publicKey.toBuffer()], PROGRAM_ID);

      const walletBal = await RPC_CONNECTION.getBalance(anchorWallet.publicKey);
      const formattedWalletBal = walletBal / LAMPORTS_PER_SOL;

      let stakedSol = 0;
      let totalPendingRewards = 0;
      try {
        const state = await program.account.userState.fetch(userStatePda);
        stakedSol = state.stakedSol.toNumber() / LAMPORTS_PER_SOL;
        const savedPendingRewards = state.pendingRewards.toNumber() / LAMPORTS_PER_SOL;
        const lastUpdateTimestamp = state.lastUpdateTimestamp.toNumber();
        const currentTimeInSeconds = Math.floor(Date.now() / 1000);
        const timeElapsed = Math.max(0, currentTimeInSeconds - lastUpdateTimestamp);
        const newlyAccruedRewards = (stakedSol * 10 * timeElapsed) / 3600; // 10 = REWARD_PER_SOL_PER_HOUR
        totalPendingRewards = savedPendingRewards + newlyAccruedRewards;
      } catch (e) {}

      let jip30Balance = 0;
      try {
        const tokenAccounts = await RPC_CONNECTION.getParsedTokenAccountsByOwner(anchorWallet.publicKey, { mint: mintPda });
        if (tokenAccounts.value.length > 0) jip30Balance = tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmount;
      } catch (e) {}

      setUserData({ stakedSol, jip30Balance, pendingRewards: totalPendingRewards, walletBalance: formattedWalletBal });
    } catch (error) {
      console.error("Critical error fetching data:", error);
    }
  };

  const handleRefreshRewards = async () => {
    setIsRefreshing(true);
    await fetchUserData();
    setTimeout(() => setIsRefreshing(false), 500); 
  };

  const handleTransaction = async (action: "stake" | "unstake") => {
    const anchorWallet = getAnchorWallet();
    if (!anchorWallet) return notify.error("Wallet not connected");
    
    const amountStr = action === "stake" ? stakeAmount : unstakeAmount;
    const inputAmount = Number(amountStr);

    if (!amountStr || isNaN(inputAmount) || inputAmount <= 0) return notify.error("Enter a valid amount");

    const solAmount = action === "stake" ? inputAmount : inputAmount / 1000;

    if (action === "stake" && solAmount > userData.walletBalance) return notify.error("Insufficient SOL");
    if (action === "unstake" && solAmount > (userData.stakedSol + 0.0001)) return notify.error("Exceeds staked amount");

    setIsLoading(true);
    const toastId = notify.loading(action === "stake" ? "Staking SOL" : "Unstaking SOL");

    try {
      const program = getProgram();
      const amountBN = new BN(Math.floor(solAmount * LAMPORTS_PER_SOL));
      const [mintPda] = PublicKey.findProgramAddressSync([Buffer.from("mint")], PROGRAM_ID);
      const [vaultPda] = PublicKey.findProgramAddressSync([Buffer.from("vault")], PROGRAM_ID);
      const [userStatePda] = PublicKey.findProgramAddressSync([Buffer.from("user_state_v2"), anchorWallet.publicKey.toBuffer()], PROGRAM_ID);
      const userJip30Account = getAssociatedTokenAddressSync(mintPda, anchorWallet.publicKey);

      const accounts = {
        user: anchorWallet.publicKey, userState: userStatePda, vault: vaultPda,
        jip30Mint: mintPda, userJip30Account, systemProgram: SystemProgram.programId,
        tokenProgram: TOKEN_PROGRAM_ID, associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: web3.SYSVAR_RENT_PUBKEY,
      };

      const modifyComputeUnits = ComputeBudgetProgram.setComputeUnitLimit({ units: 300000 });
      const addPriorityFee = ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 200000 }); 

      let tx: Transaction = action === "stake" 
        ? await program.methods.stake(amountBN).accountsPartial(accounts).preInstructions([modifyComputeUnits, addPriorityFee]).transaction()
        : await program.methods.unstake(amountBN).accountsPartial(accounts).preInstructions([modifyComputeUnits, addPriorityFee]).transaction();

      await sendAndPollHttpTransaction(tx, anchorWallet, RPC_CONNECTION);

      notify.success(`${action === "stake" ? "Staked" : "Unstaked"} successfully!`, toastId);
      setStakeAmount("");
      setUnstakeAmount("");
      fetchUserData();

    } catch (error: any) {
      console.error(error);
      if (error.message?.includes("HTTP Polling timeout")) {
        notify.success("Network congested, syncing data...", toastId);
        setStakeAmount("");
        setUnstakeAmount("");
        setTimeout(() => { fetchUserData(); }, 3500); 
      } else {
        notify.error(getCrispyError(error), toastId);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async () => {
    const anchorWallet = getAnchorWallet();
    if (!anchorWallet) return;
    
    setIsClaimLoading(true);
    const toastId = notify.loading("Claiming yield");
    try {
      const program = getProgram();
      const [mintPda] = PublicKey.findProgramAddressSync([Buffer.from("mint")], PROGRAM_ID);
      const [userStatePda] = PublicKey.findProgramAddressSync([Buffer.from("user_state_v2"), anchorWallet.publicKey.toBuffer()], PROGRAM_ID);
      const userJip30Account = getAssociatedTokenAddressSync(mintPda, anchorWallet.publicKey);

      const modifyComputeUnits = ComputeBudgetProgram.setComputeUnitLimit({ units: 300000 });
      const addPriorityFee = ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 200000 });

      const tx = await program.methods.claimRewards()
        .accountsPartial({ user: anchorWallet.publicKey, userState: userStatePda, jip30Mint: mintPda, userJip30Account, tokenProgram: TOKEN_PROGRAM_ID })
        .preInstructions([modifyComputeUnits, addPriorityFee]).transaction();

      await sendAndPollHttpTransaction(tx, anchorWallet, RPC_CONNECTION);
      notify.success("Yield claimed successfully!", toastId);
      fetchUserData();

    } catch (error: any) {
      if (error.message?.includes("HTTP Polling timeout")) {
         notify.success("Network congested, syncing data...", toastId);
         setTimeout(() => { fetchUserData(); }, 3500);
      } else {
         notify.error(getCrispyError(error), toastId);
      }
    } finally {
      setIsClaimLoading(false); 
    }
  };

  return (
    <div className="StakingHeroSection relative z-10 w-full max-w-[480px] mx-auto space-y-5 px-1 sm:px-0 min-h-[600px]">
      <CryptoCanvasBackground />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[450px] pointer-events-none -z-10 flex justify-center items-center opacity-30">
        <div className="absolute w-[300px] sm:w-[360px] h-[300px] sm:h-[360px] bg-brand/15 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '6s' }} />
      </div>

      {isAuthLoading ? (
        <Card className="bg-[#030303]/80 backdrop-blur-3xl border border-white/5 shadow-lg rounded-[28px] sm:rounded-[32px] h-[420px] sm:h-[520px] flex flex-col items-center justify-center p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.03] to-transparent pointer-events-none z-0" />
          <Skeleton className="w-24 h-24 rounded-full mb-8 opacity-50" />
          <Skeleton className="w-48 h-8 mb-4 opacity-50" />
          <Skeleton className="w-64 h-4 mb-10 opacity-30" />
          <Skeleton className="w-40 h-12 rounded-full opacity-50" />
        </Card>
      ) : isConnected ? (
        <>
          <Card className="bg-[#030303]/80 backdrop-blur-3xl border border-white/5 shadow-[0_30px_60px_-15px_rgba(0,0,0,1)] rounded-[28px] sm:rounded-[32px] relative z-10">
         
            
            <CardContent className="p-4 sm:p-5 relative">
              <div className="flex justify-between items-center mb-6 px-2">
                <span className="text-[10px] font-mono text-zinc-500 tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3 h-3 text-brand" /> JIP30 LST
                </span>
                <span className="text-[10px] font-mono text-brand bg-brand/10 px-2 py-0.5 rounded border border-brand/20">
                  [SYS_LIVE]
                </span>
              </div>

              <Tabs defaultValue="stake" className="w-full">
                <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-4 w-full px-1 pb-6">
                  
                  {/* --- TABS PADDING/HEIGHT FIXED HERE --- */}
                  <TabsList className="flex w-full sm:w-auto bg-[#0a0a0a] backdrop-blur-xl p-1 sm:p-1.5 rounded-full border border-white/5 h-[45px] sm:h-[52px] shadow-inner shrink-0 items-center">
                    <TabsTrigger value="stake" className="flex-1 sm:w-32 h-full py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-300 outline-none data-[state=inactive]:text-zinc-500 data-[state=inactive]:hover:text-zinc-300 data-[state=inactive]:hover:bg-white/5 data-[state=active]:bg-brand data-[state=active]:text-black data-[state=active]:shadow-[0_4px_20px_rgba(223,254,0,0.3)] flex items-center justify-center m-0 uppercase tracking-widest">
                      Stake
                    </TabsTrigger>
                    <TabsTrigger value="unstake" className="flex-1 sm:w-32 h-full py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-300 outline-none data-[state=inactive]:text-zinc-500 data-[state=inactive]:hover:text-zinc-300 data-[state=inactive]:hover:bg-white/5 data-[state=active]:bg-brand data-[state=active]:text-black data-[state=active]:shadow-[0_4px_20px_rgba(223,254,0,0.3)] flex items-center justify-center m-0 uppercase tracking-widest">
                      Unstake
                    </TabsTrigger>
                  </TabsList>

                  <div className="shrink-0 text-[11px] sm:text-xs font-mono font-bold text-brand bg-brand/5 px-4 py-2 sm:py-3.5 rounded-full border border-brand/10 shadow-[0_0_20px_rgba(223,254,0,0.05)] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse shadow-[0_0_8px_rgba(223,254,0,0.8)]"></span>
                    1 SOL = 1000 JIP30
                  </div>
                </div>

                {/* STAKE */}
                <TabsContent value="stake" className="mt-0 space-y-2 outline-none">
                  <div className="bg-[#0a0a0a]/50 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-white/5 hover:border-brand/20 focus-within:border-brand/40 focus-within:shadow-[0_0_20px_rgba(223,254,0,0.05)] transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 uppercase tracking-widest">You pay</span>
                      <span className="text-[10px] sm:text-xs font-mono text-zinc-400 flex items-center gap-1">
                        BAL: <span className="text-zinc-300">{isFetchingData ? <Skeleton className="w-10 h-3 inline-block" /> : userData.walletBalance.toFixed(4)}</span> SOL
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:gap-4">
                      <input type="number" placeholder="0.00" value={stakeAmount} onChange={(e) => setStakeAmount(e.target.value)} className="w-full bg-transparent text-3xl sm:text-[2.75rem] font-mono tracking-tight font-bold text-zinc-100 outline-none border-none p-0 focus:ring-0 placeholder:text-zinc-800 h-12 sm:h-14 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [appearance:textfield]" />
                      <div className="flex items-center gap-2 sm:gap-2.5 bg-black/60 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full border border-white/5 shrink-0 shadow-md">
                        <img src="https://cryptologos.cc/logos/solana-sol-logo.png" alt="SOL" className="w-5 h-5 sm:w-6 sm:h-6 rounded-full" />
                        <span className="font-bold text-zinc-100 text-sm sm:text-base pr-1">SOL</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Button variant="secondary" size="sm" className="h-7 sm:h-8 px-3 sm:px-4 text-[10px] sm:text-xs font-bold bg-brand/5 text-brand hover:bg-brand/15 border border-brand/10 hover:border-brand/30 rounded-lg transition-colors uppercase tracking-widest" onClick={() => setStakeAmount(userData.walletBalance > 0.05 ? (userData.walletBalance - 0.05).toFixed(4) : "0")}>Max</Button>
                    </div>
                  </div>

                  <div className="flex justify-center -my-3 sm:-my-4 relative z-10">
                    <div className="bg-[#0a0a0a] p-1.5 sm:p-2 rounded-xl border border-white/5 text-zinc-500 shadow-xl hover:text-brand hover:border-brand/40 transition-all cursor-pointer">
                      <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>

                  <div className="bg-[#0a0a0a]/50 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-white/5 hover:border-brand/10 transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 uppercase tracking-widest">You receive</span>
                      <span className="text-[10px] sm:text-xs font-mono text-zinc-400 flex items-center gap-1">
                        BAL: <span className="text-zinc-300">{isFetchingData ? <Skeleton className="w-14 h-3 inline-block" /> : userData.jip30Balance.toLocaleString()}</span> JIP30
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:gap-4 h-12 sm:h-14">
                      <span className="text-3xl sm:text-[2.75rem] text-zinc-100 font-mono tracking-tight font-bold overflow-hidden text-ellipsis">
                        {stakeAmount ? (Number(stakeAmount) * 1000).toLocaleString(undefined, {maximumFractionDigits: 2}) : "0.00"}
                      </span>
                      <div className="flex items-center gap-2 sm:gap-2.5 bg-black/60 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full border border-white/5 shrink-0 shadow-md">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full p-0.5  flex items-center justify-center font-bold text-[10px] sm:text-xs text-black shadow-[0_0_10px_rgba(223,254,0,0.4)]">
                            <img src='/jip3064.png' className='w-5 h-5 object-cover'/>
                        </div>
                        <span className="font-bold text-zinc-100 text-sm sm:text-base pr-1">JIP30</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 sm:pt-4">
                    <Button className="w-full py-6 sm:py-7 text-base sm:text-lg bg-brand hover:bg-brand/90 text-black rounded-2xl font-bold transition-all border-0 shadow-[0_0_20px_rgba(223,254,0,0.15)] hover:shadow-[0_0_30px_rgba(223,254,0,0.3)] uppercase tracking-widest flex items-center justify-center gap-2" onClick={() => handleTransaction("stake")} disabled={isLoading || !stakeAmount || isFetchingData}>
                      {isLoading ? <Spinner className="size-4" /> : null} {isLoading ? "Staking" : "Stake"}
                    </Button>
                  </div>
                </TabsContent>

                {/* UNSTAKE */}
                <TabsContent value="unstake" className="mt-0 space-y-2 outline-none">
                  <div className="bg-[#0a0a0a]/50 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-white/5 hover:border-brand/20 focus-within:border-red-500/30 focus-within:shadow-[0_0_20px_rgba(239,68,68,0.05)] transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 uppercase tracking-widest">You pay</span>
                      <span className="text-[10px] sm:text-xs font-mono text-zinc-400 flex items-center gap-1">
                        STAKED: <span className="text-zinc-300">{isFetchingData ? <Skeleton className="w-14 h-3 inline-block" /> : (userData.stakedSol * 1000).toLocaleString()}</span> JIP30
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:gap-4">
                      <input type="number" placeholder="0.00" value={unstakeAmount} onChange={(e) => setUnstakeAmount(e.target.value)} className="w-full bg-transparent text-3xl sm:text-[2.75rem] font-mono tracking-tight font-bold text-zinc-100 outline-none border-none p-0 focus:ring-0 placeholder:text-zinc-800 h-12 sm:h-14 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [appearance:textfield]" />
                      <div className="flex items-center gap-2 sm:gap-2.5 bg-black/60 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full border border-white/5 shrink-0 shadow-md">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full p-0.5  flex items-center justify-center font-bold text-[10px] sm:text-xs text-black shadow-[0_0_10px_rgba(223,254,0,0.4)]">
                            <img src='/jip3064.png' className='w-5 h-5 object-cover'/>
                        </div>
                        <span className="font-bold text-zinc-100 text-sm sm:text-base pr-1">JIP30</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Button variant="secondary" size="sm" className="h-7 sm:h-8 px-3 sm:px-4 text-[10px] sm:text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-colors uppercase tracking-widest" onClick={() => setUnstakeAmount((userData.stakedSol * 1000).toString())}>Max</Button>
                    </div>
                  </div>

                  <div className="flex justify-center -my-3 sm:-my-4 relative z-10">
                    <div className="bg-[#0a0a0a] p-1.5 sm:p-2 rounded-xl border border-white/10 text-zinc-500 shadow-xl hover:text-red-400 hover:border-red-400/40 transition-all cursor-pointer">
                      <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>

                  <div className="bg-[#0a0a0a]/50 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-white/5 hover:border-brand/10 transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 uppercase tracking-widest">You receive</span>
                      <span className="text-[10px] sm:text-xs font-mono text-zinc-400 flex items-center gap-1">
                        BAL: <span className="text-zinc-300">{isFetchingData ? <Skeleton className="w-10 h-3 inline-block" /> : userData.walletBalance.toFixed(4)}</span> SOL
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:gap-4 h-12 sm:h-14">
                      <span className="text-3xl sm:text-[2.75rem] text-zinc-100 font-mono tracking-tight font-bold overflow-hidden text-ellipsis">
                        {unstakeAmount ? (Number(unstakeAmount) / 1000).toLocaleString(undefined, {maximumFractionDigits: 4}) : "0.00"}
                      </span>
                      <div className="flex items-center gap-2 sm:gap-2.5 bg-black/60 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full border border-white/5 shrink-0 shadow-md">
                        <img src="https://cryptologos.cc/logos/solana-sol-logo.png" alt="SOL" className="w-5 h-5 sm:w-6 sm:h-6 rounded-full  opacity-60" />
                        <span className="font-bold text-zinc-400 text-sm sm:text-base pr-1">SOL</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 sm:pt-4">
                    <Button className="w-full py-6 sm:py-7 text-base sm:text-lg bg-[#111111] hover:bg-red-600 text-zinc-300 hover:text-white rounded-2xl font-bold transition-all border border-white/10 hover:border-transparent shadow-lg uppercase tracking-widest flex items-center justify-center gap-2" onClick={() => handleTransaction("unstake")} disabled={isLoading || !unstakeAmount || isFetchingData}>
                      {isLoading ? <Spinner className="size-4" /> : null} {isLoading ? "Unstaking" : "Unstake"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>


       
          <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-2">
            <Card className="col-span-2 bg-[#030303]/80 backdrop-blur-3xl border border-white/5 rounded-[24px] relative overflow-hidden shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.03] to-transparent pointer-events-none z-0" />
              <CardContent className="p-5 sm:p-6 relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2 text-zinc-400 font-mono text-[10px] sm:text-xs tracking-widest uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-brand" /> Yield Accrued
                  </div>
                  <button onClick={handleRefreshRewards} disabled={isRefreshing} className="text-zinc-500 hover:text-brand transition-colors flex items-center gap-1.5 text-[10px] sm:text-xs font-mono font-bold bg-white/5 px-3 py-1.5 rounded border border-white/5">
                    <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isRefreshing ? "animate-spin text-brand" : ""}`} /> SYNC
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mt-4 gap-4 sm:gap-0">
                  <div className="text-4xl sm:text-[2.75rem] font-mono tracking-tight font-bold text-zinc-100 flex items-baseline gap-2 leading-none">
                    {isFetchingData ? <Skeleton className="w-32 h-10 inline-block" /> : userData.pendingRewards.toFixed(2)}
                    {!isFetchingData && <span className="text-lg sm:text-xl text-zinc-600 font-sans tracking-normal font-medium">JIP30</span>}
                  </div>
                  <Button onClick={handleClaim} disabled={isClaimLoading || isLoading || userData.pendingRewards <= 0 || isFetchingData} className="w-full sm:w-auto bg-brand/10 text-brand hover:bg-brand hover:text-black font-bold rounded-xl px-6 py-5 transition-all border border-brand/20 uppercase tracking-widest text-xs flex items-center justify-center gap-2">
                    {isClaimLoading ? <Spinner className="size-4" /> : null}
                    {isClaimLoading ? "Claiming" : "Claim Yield"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#030303]/80 backdrop-blur-3xl border border-white/5 rounded-[24px] shadow-lg">
              <CardContent className="p-4 sm:p-5 flex flex-col justify-center h-full">
                <div className="text-[10px] sm:text-xs font-mono font-semibold text-zinc-500 mb-2 flex items-center gap-1.5 uppercase tracking-widest">
                  <Droplets className="w-3.5 h-3.5 text-zinc-500" /> TVL (User)
                </div>
                <div className="text-lg sm:text-xl font-mono font-bold text-zinc-100">
                  {isFetchingData ? <Skeleton className="w-16 h-6 inline-block" /> : <>{userData.stakedSol.toFixed(2)} <span className="text-zinc-600 font-sans tracking-normal text-xs sm:text-sm font-normal">SOL</span></>}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#030303]/80 backdrop-blur-3xl border border-white/5 rounded-[24px] shadow-lg">
              <CardContent className="p-4 sm:p-5 flex flex-col justify-center h-full">
                <div className="text-[10px] sm:text-xs font-mono font-semibold text-zinc-500 mb-2 flex items-center gap-1.5 uppercase tracking-widest">
                  <div className="w-3.5 h-3.5 rounded-full  flex items-center justify-center text-[8px] text-black font-bold shadow-[0_0_5px_rgba(223,254,0,0.5)]"><img src='/jip3064.png' className=' w-3 h-3 object-cover'/></div>
                  Liquid Bal
                </div>
                <div className="text-lg sm:text-xl font-mono font-bold text-zinc-100 truncate">
                  {isFetchingData ? <Skeleton className="w-16 h-6 inline-block" /> : <>{userData.jip30Balance.toLocaleString()} <span className="text-zinc-600 font-sans tracking-normal text-xs sm:text-sm font-normal">JIP30</span></>}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
      
        <Card className="group relative bg-[#050505]/80 backdrop-blur-3xl border border-white/5 rounded-[32px] overflow-hidden shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] transition-all duration-500 hover:border-brand/30 hover:shadow-[0_20px_60px_-10px_rgba(223,254,0,0.08)] h-[420px] sm:h-[520px] flex flex-col items-center justify-center p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.03] to-transparent pointer-events-none z-0" />
          <div className="absolute top-6 left-6 text-[9px] font-mono text-zinc-700 tracking-[0.2em] uppercase">[AUTH_GATEWAY]</div>
          <div className="absolute bottom-6 right-6 text-[9px] font-mono text-zinc-700 tracking-[0.2em] uppercase">SECURE_SYNC // V1.0</div>
          
          <div className="relative w-24 h-24 rounded-full bg-[#0a0a0a] border border-white/5 flex items-center justify-center mb-8 shadow-inner transition-transform duration-500 group-hover:scale-105">
            <div className="absolute inset-0 rounded-full border border-brand/20 animate-spin-slow opacity-0 group-hover:opacity-100 transition-opacity" />
            <Wallet className="w-10 h-10 text-brand" strokeWidth={1.5} />
          </div>

          <div className="space-y-3 z-10 text-center max-w-[280px]">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tighter uppercase">Secure Access</h2>
            <p className="text-zinc-500 text-sm leading-relaxed font-medium">Authenticate your Solana wallet to establish a secure link with the JIP Liquid Staking protocol.</p>
          </div>

          <div className="mt-10 z-10 w-full flex justify-center">
             <div className="relative group/button">
               <div className="absolute -inset-0.5 bg-brand rounded-xl blur opacity-20 group-hover/button:opacity-50 transition duration-500" />
               <CustomConnectButton />
             </div>
          </div>
          <div className="absolute bottom-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </Card>
      )}
    </div>
  );
}