/**
 * Knowledge API — upload, CRUD, search, config, sources
 */

import type { ContentResponse, ContentUpdatePayload, VectorSearchRequest, VectorSearchResult, KnowledgeConfigResponse, SourceFile } from '../types/knowledge';
import type { PaginatedResponse } from '../types/common';
import { get, put, del, postForm } from './client';

/** Upload content (file or text or URL) */
export function uploadContent(params: {
  knowledgeId?: string;
  file?: File;
  url?: string;
  text?: string;
  name?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  reader_id?: string;
  chunker_id?: string;
}): Promise<ContentResponse> {
  const fd = new FormData();
  if (params.file) fd.append('file', params.file);
  if (params.url) fd.append('url', params.url);
  if (params.text) fd.append('text', params.text);
  if (params.name) fd.append('name', params.name);
  if (params.description) fd.append('description', params.description);
  if (params.metadata) fd.append('metadata', JSON.stringify(params.metadata));
  if (params.reader_id) fd.append('reader_id', params.reader_id);
  if (params.chunker_id) fd.append('chunker_id', params.chunker_id);
  if (params.knowledgeId) fd.append('knowledge_id', params.knowledgeId);
  return postForm<ContentResponse>('/knowledge/content', fd);
}

/** Upload from remote source */
export function uploadRemoteContent(params: {
  knowledgeId?: string;
  source_type: string;
  config: Record<string, unknown>;
}): Promise<ContentResponse> {
  const fd = new FormData();
  fd.append('source_type', params.source_type);
  fd.append('config', JSON.stringify(params.config));
  if (params.knowledgeId) fd.append('knowledge_id', params.knowledgeId);
  return postForm<ContentResponse>('/knowledge/content/remote', fd);
}

/** Update content metadata */
export function updateContent(contentId: string, body: ContentUpdatePayload, knowledgeId?: string): Promise<ContentResponse> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return put<ContentResponse>(`/knowledge/content/${contentId}${qs}`, body);
}

/** List content (paginated) */
export function fetchContents(params?: {
  knowledgeId?: string;
  page?: number;
  limit?: number;
  sort?: string;
  status?: string;
}): Promise<PaginatedResponse<ContentResponse>> {
  const qs = new URLSearchParams();
  if (params?.knowledgeId) qs.set('knowledge_id', params.knowledgeId);
  if (params?.page != null) qs.set('page', String(params.page));
  if (params?.limit != null) qs.set('limit', String(params.limit));
  if (params?.sort) qs.set('sort', params.sort);
  if (params?.status) qs.set('status', params.status);
  return get<PaginatedResponse<ContentResponse>>(`/knowledge/content?${qs.toString()}`);
}

/** Get single content item */
export function fetchContent(contentId: string, knowledgeId?: string): Promise<ContentResponse> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return get<ContentResponse>(`/knowledge/content/${contentId}${qs}`);
}

/** Delete content */
export function deleteContent(contentId: string, knowledgeId?: string): Promise<void> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return del<void>(`/knowledge/content/${contentId}${qs}`);
}

/** Delete all content */
export function deleteAllContent(knowledgeId?: string): Promise<void> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return del<void>(`/knowledge/content${qs}`);
}

/** Get content processing status */
export function fetchContentStatus(contentId: string, knowledgeId?: string): Promise<{ id?: string; status: string; status_message: string }> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return get(`/knowledge/content/${contentId}/status${qs}`);
}

/** Vector search */
export function searchKnowledge(body: VectorSearchRequest, knowledgeId?: string): Promise<VectorSearchResult[]> {
  const fd = new FormData();
  fd.append('query', body.query);
  if (body.search_type) fd.append('search_type', body.search_type);
  if (body.limit != null) fd.append('limit', String(body.limit));
  if (body.filters) fd.append('filters', JSON.stringify(body.filters));
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return postForm<VectorSearchResult[]>(`/knowledge/search${qs}`, fd);
}

/** Get knowledge config (readers, chunkers, vector DBs) */
export function fetchKnowledgeConfig(knowledgeId?: string): Promise<KnowledgeConfigResponse> {
  const qs = knowledgeId ? `?knowledge_id=${knowledgeId}` : '';
  return get<KnowledgeConfigResponse>(`/knowledge/config${qs}`);
}

/** Get sources list */
export function fetchKnowledgeSources(knowledgeId: string): Promise<Array<Record<string, unknown>>> {
  return get(`/knowledge/${knowledgeId}/sources`);
}

/** Get source files */
export function fetchSourceFiles(knowledgeId: string, sourceId: string): Promise<SourceFile[]> {
  return get<SourceFile[]>(`/knowledge/${knowledgeId}/sources/${sourceId}/files`);
}
