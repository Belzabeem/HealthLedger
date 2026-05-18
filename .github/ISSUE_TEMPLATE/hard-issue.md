name: "Hard Issue"
description: "Build contribution scheduler (auto-debit) via Soroban time-based triggers"
title: "[Hard] Implement contribution scheduler"
labels: ["advanced", "rust", "blockchain"]
body:
  - type: markdown
    attributes:
      value: |
        To ensure the pool stays funded, we need a way to automate monthly contributions.
  - type: checkbox
    attributes:
        label: tasks
        options:
          - label: "Research Soroban time-based logic or scheduled execution patterns."
          - label: "Implement a mechanism for members to pre-authorize monthly dues."
          - label: "Create a 'heartbeat' function that can be triggered to process pending debits."
          - label: "Handle edge cases where member balance is insufficient."
