import  { type ReactNode } from 'react';
import { createAppKit } from "@reown/appkit/react";
import { SolanaAdapter } from "@reown/appkit-adapter-solana/react";
import { solana, solanaTestnet, solanaDevnet } from "@reown/appkit/networks";
import { 
  PhantomWalletAdapter, 
  SolflareWalletAdapter,
  TrustWalletAdapter,
  CoinbaseWalletAdapter
} from '@solana/wallet-adapter-wallets';

const solanaWeb3JsAdapter = new SolanaAdapter({
  wallets: [
    new PhantomWalletAdapter(), 
    new SolflareWalletAdapter(),
    new TrustWalletAdapter(),
    new CoinbaseWalletAdapter()
  ]
});



const DEVELOPMENTMODE=false


let website_url="https://jip30.tokenstravels.xyz"

if (DEVELOPMENTMODE){
  website_url="http://localhost:5173"
}

const metadata = {
  name: "JIP30 Staking",
  description: "Earn yield on your SOL with JIP30",
  url: website_url,
  icons: ["https://avatars.githubusercontent.com/u/179229932"],
};

const projectId = import.meta.env.VITE_REOWNKIT_PROJECT_ID;

if (!projectId) {
  throw new Error("VITE_REOWNKIT_PROJECT_ID is not defined in .env file");
}


createAppKit({
  adapters: [solanaWeb3JsAdapter],
  networks: [solana, solanaTestnet, solanaDevnet],
  metadata: metadata,
  projectId: projectId,
  features: {
    analytics: true,
    email: true,
    socials: ['google', 'x', 'discord', 'github'],
    emailShowWallets: true,
  },
  themeMode: 'dark'
});

interface AppKitProviderProps {
  children: ReactNode;
}

export function AppKitProvider({ children }: AppKitProviderProps) {
  return <>{children}</>;
}