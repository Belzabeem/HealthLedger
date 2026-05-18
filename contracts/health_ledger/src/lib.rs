#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol, Vec, Map};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ClaimStatus {
    Pending = 0,
    Approved = 1,
    Rejected = 2,
    PaidOut = 3,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Claim {
    pub id: u32,
    pub claimant: Address,
    pub amount: i128,
    pub ipfs_hash: Symbol,
    pub status: ClaimStatus,
    pub votes_yes: u32,
    pub votes_no: u32,
}

#[contracttype]
pub enum DataKey {
    PoolBalance,
    Members,
    Claims,
    ClaimCount,
    QuorumPercent,
}

#[contract]
pub struct HealthLedgerContract;

#[contractimpl]
impl HealthLedgerContract {
    pub fn init(env: Env, quorum: u32) {
        env.storage().instance().set(&DataKey::PoolBalance, &0i128);
        env.storage().instance().set(&DataKey::ClaimCount, &0u32);
        env.storage().instance().set(&DataKey::QuorumPercent, &quorum);
        
        let members: Map<Address, bool> = Map::new(&env);
        env.storage().instance().set(&DataKey::Members, &members);
        
        let claims: Map<u32, Claim> = Map::new(&env);
        env.storage().instance().set(&DataKey::Claims, &claims);
    }

    pub fn contribute(env: Env, contributor: Address, amount: i128) {
        contributor.require_auth();
        
        let mut balance: i128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        balance += amount;
        env.storage().instance().set(&DataKey::PoolBalance, &balance);

        let mut members: Map<Address, bool> = env.storage().instance().get(&DataKey::Members).unwrap();
        members.set(contributor.clone(), true);
        env.storage().instance().set(&DataKey::Members, &members);
        
        // In a real scenario, we would transfer tokens here using the token SDK
    }

    pub fn submit_claim(env: Env, claimant: Address, amount: i128, ipfs_hash: Symbol) -> u32 {
        claimant.require_auth();
        
        let mut count: u32 = env.storage().instance().get(&DataKey::ClaimCount).unwrap_or(0);
        count += 1;
        
        let claim = Claim {
            id: count,
            claimant: claimant.clone(),
            amount,
            ipfs_hash,
            status: ClaimStatus::Pending,
            votes_yes: 0,
            votes_no: 0,
        };
        
        let mut claims: Map<u32, Claim> = env.storage().instance().get(&DataKey::Claims).unwrap();
        claims.set(count, claim);
        
        env.storage().instance().set(&DataKey::Claims, &claims);
        env.storage().instance().set(&DataKey::ClaimCount, &count);
        
        count
    }

    pub fn vote(env: Env, voter: Address, claim_id: u32, approve: bool) {
        voter.require_auth();
        
        // Verify voter is a member
        let members: Map<Address, bool> = env.storage().instance().get(&DataKey::Members).unwrap();
        if !members.get(voter.clone()).unwrap_or(false) {
            panic!("Only members can vote");
        }

        let mut claims: Map<u32, Claim> = env.storage().instance().get(&DataKey::Claims).unwrap();
        let mut claim = claims.get(claim_id).expect("Claim not found");
        
        if approve {
            claim.votes_yes += 1;
        } else {
            claim.votes_no += 1;
        }
        
        let total_members = members.len();
        let quorum: u32 = env.storage().instance().get(&DataKey::QuorumPercent).unwrap_or(60);
        
        // Basic quorum logic: if Yes votes meet percentage of total members
        if (claim.votes_yes * 100) / total_members >= quorum {
            claim.status = ClaimStatus::Approved;
        }
        
        claims.set(claim_id, claim);
        env.storage().instance().set(&DataKey::Claims, &claims);
    }

    pub fn payout(env: Env, claim_id: u32) {
        let mut claims: Map<u32, Claim> = env.storage().instance().get(&DataKey::Claims).unwrap();
        let mut claim = claims.get(claim_id).expect("Claim not found");
        
        if claim.status != ClaimStatus::Approved {
            panic!("Claim not approved");
        }
        
        let mut balance: i128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        if balance < claim.amount {
            panic!("Insufficient pool balance");
        }
        
        balance -= claim.amount;
        claim.status = ClaimStatus::PaidOut;
        
        env.storage().instance().set(&DataKey::PoolBalance, &balance);
        claims.set(claim_id, claim);
        env.storage().instance().set(&DataKey::Claims, &claims);
        
        // In a real scenario, we would transfer tokens to the claimant here
    }

    pub fn get_pool_balance(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0)
    }

    pub fn get_claim(env: Env, claim_id: u32) -> Option<Claim> {
        let claims: Map<u32, Claim> = env.storage().instance().get(&DataKey::Claims).unwrap();
        claims.get(claim_id)
    }
}
