#!/usr/bin/env bash
set -e
echo "Installing exact Ammora SDK 0.4.4 and dependencies..."
npm install --save-exact @ammora-protocol/sdk@0.4.4 viem@2.55.18 next@15.1.0 react@19.0.0 react-dom@19.0.0
npm install -D typescript@5.7.2 @types/react@19.0.1 @types/react-dom@19.0.1 @types/node@22.10.2
echo "Done. Run: npm run dev"
