/**
 * WalletInfo Component
 * Display wallet address and balance
 */

'use client';

import { useCurrentAccount, useConnectWallet, useDisconnectWallet } from '@mysten/dapp-kit';
import { useSuiWallet } from '@/hooks/useSuiWallet';
import { useEffect } from 'react';

export function WalletInfo() {
  const account = useCurrentAccount();
  const { mutate: connect } = useConnectWallet();
  const { mutate: disconnect } = useDisconnectWallet();
  const { state } = useSuiWallet();

  if (!account) {
    return (
      <button
        onClick={() => connect()}
        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-2 px-6 rounded-lg transition"
      >
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="text-right">
        <div className="text-sm font-mono text-gray-300">
          {account.address.substring(0, 6)}...{account.address.substring(-4)}
        </div>
        {state.balance && (
          <div className="text-xs text-gray-500">
            {state.balance} SUI
          </div>
        )}
      </div>
      <button
        onClick={() => disconnect()}
        className="bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 text-xs px-3 py-1 rounded transition"
      >
        Disconnect
      </button>
    </div>
  );
}
