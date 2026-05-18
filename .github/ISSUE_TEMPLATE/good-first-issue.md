name: "Good First Issue"
description: "Implement TypeScript types for HealthClaim, PoolMember, and ClaimStatus"
title: "[Good First Issue] Implement TypeScript types"
labels: ["good first issue", "typescript"]
body:
  - type: markdown
    attributes:
      value: |
        We need to solidify our core types in the TypeScript module to ensure consistency across the dashboard and claim submission logic.
  - type: checkbox
    attributes:
        label: tasks
        options:
          - label: "Define `HealthClaim` interface with fields: id, claimant, amount, ipfsHash, status, voteCount, quorum."
          - label: "Define `PoolMember` interface with fields: address, balance, contributionStatus."
          - label: "Define `ClaimStatus` enum: Pending, Approved, Rejected, PaidOut."
