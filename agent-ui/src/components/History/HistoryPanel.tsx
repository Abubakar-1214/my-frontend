import React, { useRef, useCallback } from 'react';
import { History } from '@ant-design/agentic-ui';
import type { HistoryDataType } from '@ant-design/agentic-ui';
import { useSessionStore } from '../../stores/useSessionStore';
import { useRunStore } from '../../stores/useRunStore';

// ---------------------------------------------------------------------------
// Module-scope date helpers — pure, no external deps
// ---------------------------------------------------------------------------

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Format a date as "MMM D, YYYY" — e.g. "Dec 19, 2024"
 */
function formatItemDate(dateStr: string | number | Date): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * Format a date as "Today", "Yesterday", or "MMM D" — e.g. "Dec 19"
 */
function formatGroupDate(dateStr: string | number | Date): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const target = new Date(d);
  target.setHours(0, 0, 0, 0);

  if (target.getTime() === today.getTime()) return 'Today';
  if (target.getTime() === yesterday.getTime()) return 'Yesterday';
  return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}`;
}

// ---------------------------------------------------------------------------
// HistoryPanel — zero props, fully driven by Zustand stores
// ---------------------------------------------------------------------------

const HistoryPanel: React.FC = () => {
  // Reactive selectors — trigger re-renders when these values change
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const loading = useSessionStore((s) => s.loading);
  const error = useSessionStore((s) => s.error);
  const sessions = useSessionStore((s) => s.sessions);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const removeSession = useSessionStore((s) => s.removeSession);

  const runSessionId = useRunStore((s) => s.sessionId);
  const isStreaming = useRunStore((s) => s.isStreaming);

  // External action handle (e.g. programmatic reload)
  const actionRef = useRef<{ reload: () => void } | null>(null);

  // Stable request adapter — uses getState() to avoid stale closure deps
  const request = useCallback(async (): Promise<HistoryDataType[]> => {
    await useSessionStore.getState().loadSessions('agent', { limit: 100, sort: 'desc' });

    if (useSessionStore.getState().error) {
      return [];
    }

    const loadedSessions = useSessionStore.getState().sessions;

    return loadedSessions.map((session) => ({
      id: session.session_id,
      sessionId: session.session_id,
      sessionTitle: session.session_name,
      gmtCreate: session.created_at ?? '',
      isFavorite: false,
      agentId: 'neuraflux-agent',
    }));  
  }, []);

  // Guard: only mark a session as running when it's actively streaming
  // and the session actually exists in the loaded list
  const runningId =
    isStreaming && runSessionId && sessions.some((s) => s.session_id === runSessionId)
      ? [runSessionId]
      : [];

  // Error-aware empty state
  const emptyRender = () => {
    if (error) {
      return <div>Failed to load sessions — please try again</div>;
    }
    return <div>No conversations yet</div>;
  };

  return (
    <History
      agentId="neuraflux-agent"
      sessionId={activeSessionId ?? ''}
      request={request}
      standalone={true}
      type="chat"
      isLoading={loading}
      onClick={(sessionId) => setActiveSession(sessionId, 'agent')}
      // @ts-expect-error — onDelete exists in source (agentic-ui ≥2.29) but not yet in installed package types; preferred over deprecated onDeleteItem per ticket
      onDelete={(sessionId: string) => removeSession(sessionId, 'agent')}
      actionRef={actionRef}
      emptyRender={emptyRender}
      itemDateFormatter={formatItemDate}
      customDateFormatter={formatGroupDate}
      sessionSort={(a, b) =>
        new Date(b.gmtCreate || 0).getTime() - new Date(a.gmtCreate || 0).getTime()
      }
      agent={{
        enabled: true,
        onNewChat: () => {
          useSessionStore.getState().setActiveSession(null, null);
          console.log('New Chat — ChatBootPage coming next');
        },
        onSearch: () => {},
        onFavorite: (sessionId, isFavorite) =>
          console.warn('Favorite not yet supported by backend', sessionId, isFavorite),
        onSelectionChange: (selectedIds) =>
          console.log('Selection changed:', selectedIds),
        runningId: runningId,
        searchOptions: {
          placeholder: 'Search conversations...',
        },
      }}
    />
  );
};

export default HistoryPanel;
