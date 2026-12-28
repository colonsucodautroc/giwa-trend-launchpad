# GIWA TREND Launchpad

Token launchpad for **GIWA Sepolia** (chain ID `91342`) built with the Ammora TypeScript SDK.

**Pinned SDK:** `@ammora-protocol/sdk@0.4.4` (exact)

**Project preferences:** name=`GIWA TREND`, preferredOwnerFeePercent=`1`

## Features

- Wallet connection (EIP-1193 / injected)
- Network check and switch to GIWA Sepolia
- Owner fee configuration: preferred 1%; if unsupported, shows supported presets (1%, 1.5%, 2%) for operator choice
- Token creation preview (uses pinned `giwaSepoliaAutoRouteDeployment` catalog)
- Bonding-curve buy/sell quotes
- Graduation progress view (target recommended 6.5 WETH net quote reserve)
- Transaction plan + expected fees shown **before** any wallet signature
- All transactions remain in preview until explicit user confirmation

## Local Setup

```bash
# Node 24 recommended
cd giwa-trend-launchpad
npm install --save-exact @ammora-protocol/sdk@0.4.4 viem@2.55.18 next@15.1.0 react@19.0.0 react-dom@19.0.0
npm install -D typescript @types/react @types/react-dom @types/node
npm run dev
