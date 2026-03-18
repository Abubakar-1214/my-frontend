/**
 * Workflow API — CRUD + run + cancel
 */

import type { WorkflowResponse, WorkflowRunRequest } from '../types/workflow';
import type { WorkflowRunSchema } from '../types/run';
import { get, post, postStream } from './client';

export function fetchWorkflows(): Promise<WorkflowResponse[]> {
  return get<WorkflowResponse[]>('/workflows');
}

export function fetchWorkflow(workflowId: string): Promise<WorkflowResponse> {
  return get<WorkflowResponse>(`/workflows/${workflowId}`);
}

/** Start a workflow run (streaming SSE) */
export function createWorkflowRun(workflowId: string, body: WorkflowRunRequest): Promise<Response> {
  const fd = new FormData();
  fd.append('input', JSON.stringify(body.input));
  if (body.session_id) fd.append('session_id', body.session_id);
  if (body.user_id) fd.append('user_id', body.user_id);
  return postStream(`/workflows/${workflowId}/runs`, fd);
}

/** Cancel a workflow run */
export function cancelWorkflowRun(workflowId: string, runId: string): Promise<void> {
  return post<void>(`/workflows/${workflowId}/run/${runId}/cancel`);
}

/** Get a specific workflow run */
export function fetchWorkflowRun(workflowId: string, runId: string): Promise<WorkflowRunSchema> {
  return get<WorkflowRunSchema>(`/workflows/${workflowId}/run/${runId}`);
}
