# HealthLedger

HealthLedger is a decentralized community health insurance pool platform built on **Stellar Soroban**. It empowers communities to pool resources and manage health insurance claims collectively without a central authority.

## Features

- **Community Pools**: Contribute XLM or other Stellar assets to a shared pool.
- **IPFS Claim Verification**: Submit claims with medical documentation hashed on IPFS for privacy and transparency.
- **Decentralized Voting**: Community members vote on claims. Approval requires reaching a configurable quorum.
- **Auto-Payouts**: Claims are automatically paid out from the pool upon reaching the approval threshold.
- **Transparent Ledger**: All contributions, claims, and payouts are recorded on the Stellar blockchain.

## Getting Started

### Prerequisites

- [Soroban CLI](https://soroban.stellar.org/docs/getting-started/setup#install-the-soroban-cli)
- [Rust](https://www.rust-lang.org/tools/install)
- [Node.js](https://nodejs.org/)

### Contract Development

The smart contract is located in `/contracts/health_ledger`.

```bash
cd contracts/health_ledger
cargo build --target wasm32-unknown-unknown --release
```

### Dashboard Setup

```bash
npm install
npm run dev
```

## How It Works

1. **Pooling**: Members join the platform and contribute a monthly fee to the community pool.
2. **Claiming**: When a health expense occurs, a member submits a claim. They upload documentation to IPFS and provide the CID (Content Identifier) in the claim.
3. **Voting**: Other members review the claim details (verification of CID) and vote 'Yes' or 'No'.
4. **Disbursement**: If the 'Yes' votes exceed the quorum (e.g., 60%), the funds are automatically transferred from the contract to the claimant's wallet.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
