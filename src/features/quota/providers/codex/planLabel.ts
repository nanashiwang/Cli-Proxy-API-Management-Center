import {
  BUSINESS_PREMIUM_CODEX_PLAN_TYPE,
  normalizePlanType,
  PRO_CODEX_PLAN_TYPE,
  PRO_LITE_CODEX_PLAN_TYPES,
  PRO_MAX_CODEX_PLAN_TYPES,
} from '@/utils/quota';

export function codexPlanLabelKey(plan: string | null) {
  const normalized = normalizePlanType(plan);
  if (!normalized) return null;
  if (normalized === BUSINESS_PREMIUM_CODEX_PLAN_TYPE) return 'codex_quota.plan_business_premium';
  if (PRO_MAX_CODEX_PLAN_TYPES.has(normalized)) return 'codex_quota.plan_promax';
  if (normalized === PRO_CODEX_PLAN_TYPE) return 'codex_quota.plan_pro';
  if (PRO_LITE_CODEX_PLAN_TYPES.has(normalized)) return 'codex_quota.plan_prolite';
  if (normalized === 'plus') return 'codex_quota.plan_plus';
  if (normalized === 'team') return 'codex_quota.plan_team';
  if (normalized === 'free') return 'codex_quota.plan_free';
  return null;
}
