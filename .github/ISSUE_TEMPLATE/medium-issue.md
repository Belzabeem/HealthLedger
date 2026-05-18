name: "Medium Issue"
description: "Implement claim voting in Soroban with configurable quorum percentage"
title: "[Medium] Implement claim voting in Soroban contract"
labels: ["enhancement", "rust", "soroban"]
body:
  - type: markdown
    attributes:
      value: |
        Currently, the voting logic is a placeholder. We need a robust implementation in the Rust contract.
  - type: checkbox
    attributes:
        label: tasks
        options:
          - label: "Add `vote_on_claim` function to the Soroban contract."
          - label: "Store voter addresses to prevent double voting."
          - label: "Implement quorum check logic (Yes votes / Total Members or Total Possible Votes)."
          - label: "Add configuration for quorum percentage (e.g., 60%)."
