/**
 * Approval API — list, count, get, resolve, delete
 */

import type { ApprovalResponse, ApprovalResolvePayload, ApprovalCountResponse } from '../types/approval';
import type { PaginatedResponse } from '../types/common';
import { get, post, del } from './client';

/** List approvals (paginated) */
export function fetchApprovals(params?: {
  status?: string;
  source_type?: string;
  approval_type?: string;
  pause_type?: string;
  agent_id?: string;
  team_id?: string;
  workflow_id?: string;
  user_id?: string;
  schedule_id?: string;
  run_id?: string;
  limit?: number;
  page?: number;
}): Promise<PaginatedResponse<ApprovalResponse>> {
  const qs = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v != null) qs.set(k, String(v));
    }
  }
  return get<PaginatedResponse<ApprovalResponse>>(`/approvals?${qs.toString()}`);
}

/** Get pending approval count */
export function fetchApprovalCount(userId?: string): Promise<ApprovalCountResponse> {
  const qs = userId ? `?user_id=${userId}` : '';
  return get<ApprovalCountResponse>(`/approvals/count${qs}`);
}

/** Get a single approval */
export function fetchApproval(approvalId: string): Promise<ApprovalResponse> {
  return get<ApprovalResponse>(`/approvals/${approvalId}`);
}

/** Resolve (approve/reject) an approval */
export function resolveApproval(approvalId: string, body: ApprovalResolvePayload): Promise<ApprovalResponse> {
  return post<ApprovalResponse>(`/approvals/${approvalId}/resolve`, body);
}

/** Delete an approval */
export function deleteApproval(approvalId: string): Promise<void> {
  return del<void>(`/approvals/${approvalId}`);
}
