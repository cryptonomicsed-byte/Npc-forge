/**
 * useSuiWalletReal Hook
 * Real Sui wallet integration using @mysten/wallet-kit
 */

import { useCallback, useEffect, useState } from 'react';
import {
  useWallet,
  useConnectWallet,
  useDisconnectWallet,
  useSignAndExecuteTransaction,
} from '@mysten/wallet-kit';
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { Transaction } from '@mysten/sui.js/transactions';

const SUI_NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet';

export interface WalletState {
  connected: boolean;
  account: {
    address?: string;
    publicKey?: string;
  } | null;
  balance?: string;
  network: 'testnet' | 'mainnet';
  loading: boolean;
  error?: string;
}

export interface UseSuiWallet {
  state: WalletState;
  connect: () => Promise<void>;
  disconnect: () => void;
  signAndExecuteTransaction: (tx: Transaction) => Promise<string>;
  getBalance: () => Promise<string>;
  requestTestnetCoins: () => Promise<void>;
}

export function useSuiWalletReal(): UseSuiWallet {
  const wallet = useWallet();
  const { mutate: connectWallet } = useConnectWallet();
  const { mutate: disconnectWallet } = useDisconnectWallet();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [state, setState] = useState<WalletState>({
    connected: false,
    account: null,
    network: SUI_NETWORK,
    loading: false,
  });

  // Sync wallet state
  useEffect(() => {
    if (wallet.account) {
      setState((prev) => ({
        ...prev,
        connected: true,
        account: {
          address: wallet.account?.address,
          publicKey: wallet.account?.publicKey,
        },
      }));

      // Fetch balance
      fetchBalance(wallet.account.address);
    } else {
      setState((prev) => ({
        ...prev,
        connected: false,
        account: null,
      }));
    }
  }, [wallet.account]);

  const fetchBalance = useCallback(async (address: string) => {
    try {
      const client = new SuiClient({
        url: getFullnodeUrl(SUI_NETWORK),
      });

      const balance = await client.getBalance({
        owner: address,
      });

      setState((prev) => ({
        ...prev,
        balance: (BigInt(balance.totalBalance) / BigInt(1e9)).toString(), // Convert to SUI
      }));
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  }, []);

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      connectWallet();
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to connect',
        loading: false,
      }));
    }
  }, [connectWallet]);

  const disconnect = useCallback(() => {
    disconnectWallet();
    setState({
      connected: false,
      account: null,
      network: SUI_NETWORK,
      loading: false,
    });
  }, [disconnectWallet]);

  const signAndExecuteTransaction = useCallback(
    (tx: Transaction): Promise<string> => {
      return new Promise((resolve, reject) => {
        try {
          signAndExecute(
            { transaction: tx },
            {
              onSuccess: (result) => {
                resolve(result.digest);
              },
              onError: (error) => {
                reject(error);
              },
            }
          );
        } catch (error) {
          reject(error);
        }
      });
    },
    [signAndExecute]
  );

  const getBalance = useCallback(async (): Promise<string> => {
    if (!wallet.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const client = new SuiClient({
        url: getFullnodeUrl(SUI_NETWORK),
      });

      const balance = await client.getBalance({
        owner: wallet.account.address,
      });

      return (BigInt(balance.totalBalance) / BigInt(1e9)).toString();
    } catch (error) {
      throw new Error('Failed to fetch balance');
    }
  }, [wallet.account]);

  const requestTestnetCoins = useCallback(async () => {
    if (!wallet.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const response = await fetch('https://faucet.testnet.sui.io/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ FixedAmountRequest: { recipient: wallet.account.address } }),
      });

      if (!response.ok) {
        throw new Error('Faucet request failed');
      }

      // Wait a moment for coins to arrive
      setTimeout(() => {
        if (wallet.account) {
          fetchBalance(wallet.account.address);
        }
      }, 2000);
    } catch (error) {
      console.error('Failed to request testnet coins:', error);
      throw new Error('Failed to request testnet coins');
    }
  }, [wallet.account, fetchBalance]);

  return {
    state,
    connect,
    disconnect,
    signAndExecuteTransaction,
    getBalance,
    requestTestnetCoins,
  };
}
