export interface UseCase {
  key: string;
  permissionKey: string;
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
}

export interface PolicyPack {
  id: string;
  name: string;
  description: string;
  useCases: UseCase[];
}

export const policyPacks: PolicyPack[] = [
  {
    id: 'defi-security',
    name: 'DeFi Security Pack',
    description: 'DeFi protokolleri için hazır permission & policy setleri.',
    useCases: [
      {
        key: 'protocol-pause',
        permissionKey: 'can_pause_protocol',
        riskLevel: 'high',
        summary: 'Acil durumda protokolü durdurma.',
      },
      {
        key: 'emergency-withdraw',
        permissionKey: 'can_emergency_withdraw',
        riskLevel: 'high',
        summary: 'Acil durumda fon çekme.',
      },
      {
        key: 'update-parameters',
        permissionKey: 'can_update_parameters',
        riskLevel: 'medium',
        summary: 'Protokol parametrelerini güncelleme.',
      },
      {
        key: 'manage-liquidity',
        permissionKey: 'can_manage_liquidity',
        riskLevel: 'medium',
        summary: 'Likidite yönetimi.',
      },
    ],
  },
  {
    id: 'nft-marketplace',
    name: 'NFT Marketplace Pack',
    description: 'NFT marketplace platformları için access control setleri.',
    useCases: [
      {
        key: 'list-nft',
        permissionKey: 'can_list_nft',
        riskLevel: 'low',
        summary: 'NFT listeleme.',
      },
      {
        key: 'cancel-listing',
        permissionKey: 'can_cancel_listing',
        riskLevel: 'low',
        summary: 'Listeyi iptal etme.',
      },
      {
        key: 'update-listing-price',
        permissionKey: 'can_update_listing_price',
        riskLevel: 'low',
        summary: 'Liste fiyatını güncelleme.',
      },
      {
        key: 'manage-marketplace-fees',
        permissionKey: 'can_manage_marketplace_fees',
        riskLevel: 'high',
        summary: 'Marketplace komisyon oranlarını yönetme.',
      },
    ],
  },
  {
    id: 'dao-governance',
    name: 'DAO Governance Pack',
    description: 'DAO yönetimi için permission setleri.',
    useCases: [
      {
        key: 'create-proposal',
        permissionKey: 'can_create_proposal',
        riskLevel: 'low',
        summary: 'Yeni öneri oluşturma.',
      },
      {
        key: 'vote',
        permissionKey: 'can_vote',
        riskLevel: 'low',
        summary: 'Önerilere oy verme.',
      },
      {
        key: 'execute-proposal',
        permissionKey: 'can_execute_proposal',
        riskLevel: 'high',
        summary: 'Onaylanmış önerileri yürütme.',
      },
      {
        key: 'manage-treasury',
        permissionKey: 'can_manage_treasury',
        riskLevel: 'high',
        summary: 'Hazine yönetimi.',
      },
    ],
  },
  {
    id: 'game-fi',
    name: 'GameFi Pack',
    description: 'GameFi ve oyun protokolleri için access control.',
    useCases: [
      {
        key: 'mint-items',
        permissionKey: 'can_mint_items',
        riskLevel: 'medium',
        summary: 'Oyun eşyası basma.',
      },
      {
        key: 'update-game-state',
        permissionKey: 'can_update_game_state',
        riskLevel: 'medium',
        summary: 'Oyun durumunu güncelleme.',
      },
      {
        key: 'distribute-rewards',
        permissionKey: 'can_distribute_rewards',
        riskLevel: 'high',
        summary: 'Ödül dağıtımı.',
      },
      {
        key: 'manage-economy',
        permissionKey: 'can_manage_economy',
        riskLevel: 'high',
        summary: 'Oyun ekonomisi yönetimi.',
      },
    ],
  },
  {
    id: 'multi-sig',
    name: 'Multi-Signature Pack',
    description: 'Multi-sig cüzdan ve kontrat yönetimi için.',
    useCases: [
      {
        key: 'add-signer',
        permissionKey: 'can_add_signer',
        riskLevel: 'high',
        summary: 'Yeni imzacı ekleme.',
      },
      {
        key: 'remove-signer',
        permissionKey: 'can_remove_signer',
        riskLevel: 'high',
        summary: 'İmzacı çıkarma.',
      },
      {
        key: 'change-threshold',
        permissionKey: 'can_change_threshold',
        riskLevel: 'high',
        summary: 'İmza eşiğini değiştirme.',
      },
      {
        key: 'execute-transaction',
        permissionKey: 'can_execute_transaction',
        riskLevel: 'high',
        summary: 'Onaylanmış işlemleri yürütme.',
      },
    ],
  },
  {
    id: 'token-management',
    name: 'Token Management Pack',
    description: 'Token yönetimi ve minting için permission setleri.',
    useCases: [
      {
        key: 'mint-tokens',
        permissionKey: 'can_mint_tokens',
        riskLevel: 'high',
        summary: 'Token basma.',
      },
      {
        key: 'burn-tokens',
        permissionKey: 'can_burn_tokens',
        riskLevel: 'high',
        summary: 'Token yakma.',
      },
      {
        key: 'pause-transfers',
        permissionKey: 'can_pause_transfers',
        riskLevel: 'medium',
        summary: 'Transferleri durdurma.',
      },
      {
        key: 'update-metadata',
        permissionKey: 'can_update_metadata',
        riskLevel: 'low',
        summary: 'Token metadata güncelleme.',
      },
    ],
  },
  {
    id: 'staking',
    name: 'Staking Pack',
    description: 'Staking protokolleri için access control.',
    useCases: [
      {
        key: 'stake',
        permissionKey: 'can_stake',
        riskLevel: 'low',
        summary: 'Stake etme.',
      },
      {
        key: 'unstake',
        permissionKey: 'can_unstake',
        riskLevel: 'low',
        summary: 'Stake çekme.',
      },
      {
        key: 'claim-rewards',
        permissionKey: 'can_claim_rewards',
        riskLevel: 'low',
        summary: 'Ödül talep etme.',
      },
      {
        key: 'update-staking-params',
        permissionKey: 'can_update_staking_params',
        riskLevel: 'high',
        summary: 'Staking parametrelerini güncelleme.',
      },
    ],
  },
  {
    id: 'lending',
    name: 'Lending Pack',
    description: 'Lending ve borç verme protokolleri için.',
    useCases: [
      {
        key: 'deposit-collateral',
        permissionKey: 'can_deposit_collateral',
        riskLevel: 'low',
        summary: 'Teminat yatırma.',
      },
      {
        key: 'borrow',
        permissionKey: 'can_borrow',
        riskLevel: 'medium',
        summary: 'Borç alma.',
      },
      {
        key: 'liquidate',
        permissionKey: 'can_liquidate',
        riskLevel: 'high',
        summary: 'Likidasyon yapma.',
      },
      {
        key: 'update-interest-rates',
        permissionKey: 'can_update_interest_rates',
        riskLevel: 'high',
        summary: 'Faiz oranlarını güncelleme.',
      },
    ],
  },
  {
    id: 'bridge',
    name: 'Bridge Pack',
    description: 'Cross-chain bridge protokolleri için.',
    useCases: [
      {
        key: 'lock-assets',
        permissionKey: 'can_lock_assets',
        riskLevel: 'high',
        summary: 'Varlıkları kilitleme.',
      },
      {
        key: 'unlock-assets',
        permissionKey: 'can_unlock_assets',
        riskLevel: 'high',
        summary: 'Varlıkları açma.',
      },
      {
        key: 'mint-wrapped',
        permissionKey: 'can_mint_wrapped',
        riskLevel: 'high',
        summary: 'Wrapped token basma.',
      },
      {
        key: 'update-bridge-params',
        permissionKey: 'can_update_bridge_params',
        riskLevel: 'high',
        summary: 'Bridge parametrelerini güncelleme.',
      },
    ],
  },
];

