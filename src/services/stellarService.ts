import { HealthClaim, ClaimStatus, PoolMember, PoolState } from '../types';

// This is a mock service to simulate interaction with the Soroban contract
// In a real app, this would use the Stellar SDK and Soroban-client

const MOCK_MEMBERS: PoolMember[] = [
  { address: 'G...ABC123', balance: 500, joinedAt: '2026-01-15', status: 'Active' },
  { address: 'G...XYZ789', balance: 1200, joinedAt: '2026-02-01', status: 'Active' },
  { address: 'G...DEF456', balance: 0, joinedAt: '2026-03-10', status: 'Active' },
  { address: 'G...MNO012', balance: 2500, joinedAt: '2026-01-20', status: 'Active' },
];

const MOCK_CLAIMS: HealthClaim[] = [
  {
    id: 1,
    claimant: 'G...ABC123',
    amount: 1500,
    ipfsHash: 'QmXoyp...123',
    status: ClaimStatus.Pending,
    votesYes: 2,
    votesNo: 1,
  },
  {
    id: 2,
    claimant: 'G...DEF456',
    amount: 800,
    ipfsHash: 'QmYtrq...456',
    status: ClaimStatus.Approved,
    votesYes: 3,
    votesNo: 0,
  },
  {
    id: 3,
    claimant: 'G...XYZ789',
    amount: 2500,
    ipfsHash: 'QmZpqr...789',
    status: ClaimStatus.PaidOut,
    votesYes: 4,
    votesNo: 0,
  },
];

export async function getPoolState(): Promise<PoolState> {
  return {
    balance: 45000,
    memberCount: 156,
    activeClaims: 4,
    quorumPercent: 60,
  };
}

export async function getMembers(): Promise<PoolMember[]> {
  return MOCK_MEMBERS;
}

export async function getClaims(): Promise<HealthClaim[]> {
  return MOCK_CLAIMS;
}

export async function submitClaim(claimant: string, amount: number, ipfsHash: string): Promise<number> {
  console.log(`Submitting claim for ${claimant}: ${amount} XLM`);
  return Math.floor(Math.random() * 1000);
}

export async function voteOnClaim(voter: string, claimId: number, approve: boolean): Promise<void> {
  console.log(`Voting ${approve ? 'YES' : 'NO'} on claim ${claimId} by ${voter}`);
}
