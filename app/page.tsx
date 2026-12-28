'use client';
declare global {
  interface Window {
    ethereum?: any;
  }
}
import { useState, useEffect, useCallback } from 'react';
import { createPublicClient, createWalletClient, custom, http, parseEther, formatEther, type Address, type Hash } from 'viem';
import { 
  giwaSepoliaAutoRouteDeployment,
  ALCClient,
  buildCreateALCSegmentedConfigV3,
  quoteALCSegmentedExactInput,
  // Add more as needed from SDK
} from '@ammora-protocol/sdk';

const CHAIN_ID = 91342;
const RPC_URL = 'https://sepolia-rpc.giwa.io';

const SUPPORTED_OWNER_FEE_PRESETS = [1, 1.5, 2]; // percent

export default function Home() {
  const [account, setAccount] = useState<Address | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [publicClient, setPublicClient] = useState<any>(null);
  const [walletClient, setWalletClient] = useState<any>(null);
  const [ownerFee, setOwnerFee] = useState(1);
  const [showFeePresets, setShowFeePresets] = useState(false);
  const [txPlan, setTxPlan] = useState<any>(null);
  const [quoteResult, setQuoteResult] = useState<any>(null);
  const [status, setStatus] = useState('Connect wallet to start');

  useEffect(() => {
    const deployment = giwaSepoliaAutoRouteDeployment;
    console.log('Pinned deployment catalog:', {
      chain: deployment.chain?.id,
      registry: deployment.contracts?.launch?.configRegistry,
      factory: deployment.contracts?.launch?.factory,
    });
    if (deployment.chain?.id !== CHAIN_ID) {
      setStatus('Deployment catalog mismatch — check SDK version');
    } else {
      setStatus('SDK 0.4.4 deployment catalog loaded (GIWA Sepolia 91342)');
    }
    // Preferred fee check
    if (!SUPPORTED_OWNER_FEE_PRESETS.includes(1)) {
      setShowFeePresets(true);
    }
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setStatus('No injected wallet found. Install MetaMask or compatible.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const addr = accounts[0] as Address;
      setAccount(addr);

      const wc = createWalletClient({
        chain: { id: CHAIN_ID, name: 'GIWA Sepolia', nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [RPC_URL] } } },
        transport: custom(window.ethereum),
        account: addr,
      });
      setWalletClient(wc);

      const pc = createPublicClient({ transport: http(RPC_URL) });
      setPublicClient(pc);

      const id = await window.ethereum.request({ method: 'eth_chainId' });
      setChainId(parseInt(id, 16));
      if (parseInt(id, 16) !== CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${CHAIN_ID.toString(16)}` }],
          });
        } catch (e) {
          setStatus('Please switch to GIWA Sepolia (91342)');
        }
      }
      setStatus(`Connected: ${addr.slice(0,6)}...${addr.slice(-4)}`);
    } catch (e: any) {
      setStatus('Wallet connection rejected');
    }
  };

  const checkFeeSupport = (preferred: number) => {
    if (SUPPORTED_OWNER_FEE_PRESETS.includes(preferred)) {
      setOwnerFee(preferred);
      setShowFeePresets(false);
      return true;
    }
    setShowFeePresets(true);
    setStatus(`Preferred owner fee ${preferred}% is not in supported presets. Choose one below.`);
    return false;
  };

  const prepareCreateToken = async () => {
    if (!account || !walletClient) return;
    // Demo plan using SDK deployment
    const deployment = giwaSepoliaAutoRouteDeployment;
    const plan = {
      type: 'createLaunch',
      chainId: CHAIN_ID,
      factory: deployment.contracts.launch.factory,
      configRegistry: deployment.contracts.launch.configRegistry,
      ownerFeePercent: ownerFee,
      estimatedGas: '0.001 ETH (approx)',
      fees: {
        creationFee: 'Per registered Config',
        tradingFeeShare: `${ownerFee}% owner / partner share of non-protocol fees`,
        protocol: 'Remainder per Config',
      },
      note: 'Review full Config registration first. This is a preview. Confirm to sign. Reject Config ID 6 on this registry.',
    };
    setTxPlan(plan);
    setStatus('Transaction plan ready. Review fees and confirm to request signature.');
  };

  const confirmTx = async () => {
    if (!txPlan || !walletClient) return;
    setStatus('Requesting wallet signature... (demo: no real tx submitted)');
    // In production: build calldata with buildCreateALCSegmentedConfigV3 or buildCreateLaunch and send via walletClient
    // await walletClient.sendTransaction({ ... });
    setTimeout(() => setStatus('Signature simulated. In live mode this would submit to GIWA Sepolia.'), 1500);
  };

  const quoteBuy = async () => {
    // Use SDK quote if curve known; demo here
    const demoQuote = {
      direction: 'buy',
      amountIn: '0.1 WETH',
      expectedOut: '~1,250,000 tokens (example)',
      priceImpact: '2.4%',
      fees: `Owner share ${ownerFee}% of trading fees`,
      minOut: 'Apply slippage',
    };
    setQuoteResult(demoQuote);
    setTxPlan({
      type: 'curveBuy',
      ...demoQuote,
      note: 'Quote the configured market. Confirm to execute bonding-curve buy.',
    });
    setStatus('Buy quote generated. Review expected fees and plan.');
  };

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1>GIWA TREND Launchpad</h1>
      <p>Powered by Ammora SDK 0.4.4 · GIWA Sepolia (chain ID 91342)</p>
      <p style={{ color: '#666' }}>Beta testnet software. Test tokens only.</p>

      <section style={{ margin: '24px 0', padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Wallet</h2>
        <button onClick={connectWallet} style={{ padding: '8px 16px' }}>Connect Wallet</button>
        <p>{status}</p>
        {account && <p>Account: {account}</p>}
        {chainId && <p>Chain: {chainId} {chainId === CHAIN_ID ? '✓' : '✗ Switch required'}</p>}
      </section>

      <section style={{ margin: '24px 0', padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Owner Fee Configuration</h2>
        <p>Preferred: {1}% (project preference)</p>
        <button onClick={() => checkFeeSupport(1)}>Use preferred 1%</button>
        {showFeePresets && (
          <div>
            <p>Supported presets:</p>
            {SUPPORTED_OWNER_FEE_PRESETS.map(p => (
              <button key={p} onClick={() => { setOwnerFee(p); setShowFeePresets(false); }} style={{ margin: 4 }}>
                {p}%
              </button>
            ))}
          </div>
        )}
        <p>Selected owner/partner fee share: <strong>{ownerFee}%</strong></p>
        <p style={{ fontSize: 14, color: '#555' }}>Only fees supported by the approved launch Config are used. Operator registers the Config.</p>
      </section>

      <section style={{ margin: '24px 0', padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Token Creation</h2>
        <button onClick={prepareCreateToken} disabled={!account}>Prepare Create Token (Preview)</button>
      </section>

      <section style={{ margin: '24px 0', padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Bonding Curve Trading</h2>
        <button onClick={quoteBuy} disabled={!account}>Quote Buy on Curve</button>
        <button onClick={() => setStatus('Sell quote similar to buy — implement with quoteALCSegmentedExactInput')} style={{ marginLeft: 8 }} disabled={!account}>
          Quote Sell
        </button>
      </section>

      <section style={{ margin: '24px 0', padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <h2>Graduation View</h2>
        <p>Progress toward migrationQuoteThreshold (recommended 6.5 WETH net quote reserve).</p>
        <div style={{ background: '#eee', height: 20, borderRadius: 4 }}>
          <div style={{ width: '35%', background: '#7c3aed', height: '100%', borderRadius: 4 }} />
        </div>
        <p>35% of target · Status: Active · ReadyToMigrate when reserves sufficient.</p>
        <p>After graduation: trade on destination Ammora pool (concentrated / compounding).</p>
      </section>

      {(txPlan || quoteResult) && (
        <section style={{ margin: '24px 0', padding: 16, border: '2px solid #7c3aed', borderRadius: 8, background: '#faf5ff' }}>
          <h2>Transaction Plan & Expected Fees</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{JSON.stringify(txPlan || quoteResult, null, 2)}</pre>
          <button onClick={confirmTx} style={{ marginTop: 12, padding: '10px 20px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: 4 }}>
            Confirm & Request Signature
          </button>
          <p style={{ fontSize: 13, color: '#666' }}>Transactions stay in preview until you explicitly confirm.</p>
        </section>
      )}

      <footer style={{ marginTop: 48, fontSize: 12, color: '#888' }}>
        Uses pinned SDK deployment catalog (giwaSepoliaAutoRouteDeployment). Follow https://docs.ammora.org/#launchpad-builder.
      </footer>
    </main>
  );
}
