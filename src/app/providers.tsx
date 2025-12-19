/**
 * App Providers
 * Wraps app with SuiClientProvider and WalletProvider
 */

'use client';

import { ReactNode } from 'react';
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui.js/client';
import '@mysten/dapp-kit/dist/index.css';

const SUI_NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet';

const networks = {
  testnet: { url: getFullnodeUrl('testnet') },
  mainnet: { url: getFullnodeUrl('mainnet') },
};

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SuiClientProvider networks={networks} defaultNetwork={SUI_NETWORK}>
      <WalletProvider>
        {children}
      </WalletProvider>
    </SuiClientProvider>
  );
}
