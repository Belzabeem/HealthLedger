export enum ClaimStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  PaidOut = 'PaidOut',
}

export interface HealthClaim {
  id: number;
  claimant: string;
  amount: number;
  ipfsHash: string;
  status: ClaimStatus;
  votesYes: number;
  votesNo: number;
}

export interface PoolMember {
  address: string;
  balance: number;
  joinedAt: string;
  status: 'Active' | 'Inactive';
}

export interface PoolState {
  balance: number;
  memberCount: number;
  activeClaims: number;
  quorumPercent: number;
}
