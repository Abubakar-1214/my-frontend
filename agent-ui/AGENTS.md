# AGENTS.md — NeuraFlux Agent UI (Frontend)

Instructions for AI coding agents working on the frontend.

---

## Overview

This is the **data/connectivity layer** for the NeuraFlux Agent UI. It provides typed API clients, Zustand stores, SSE/WebSocket event handling, and React hooks for the entire NeuraFlux backend. UI components from `@ant-design/agentic-ui` should be added on top of this layer.

---

## Architecture

```
agent-ui/src/
├── config/          ← API_BASE_URL, WS_BASE_URL, constants
├── types/           ← TypeScript types for ALL backend schemas + 50+ events
├── api/             ← Typed fetch client + 13 domain API modules
├── events/          ← SSE parser, WebSocket manager, event dispatcher
├── stores/          ← 12 Zustand stores (one per backend domain)
├── hooks/           ← React hooks (run orchestration, HITL, selectors)
├── components/      ← UI Components (agentic-ui wrappers)
│   ├── History/     ← Left sidebar session history
│   └── MarkdownInput/ ← Reusable markdown input field
├── App.tsx          ← Root shell with AgenticLayout + drag system
└── main.tsx         ← Entry point
```

---

## Stores (Zustand)

| Store | Purpose | Key State |
|-------|---------|-----------|
| `useAuthStore` | API key / Bearer token | `apiKey`, `bearerToken`, `userId` |
| `useConfigStore` | Backend config, models, health | `config`, `models`, `health` |
| `useAgentStore` | Agent list + detail | `agents`, `activeAgent` |
| `useTeamStore` | Team list + detail | `teams`, `activeTeam` |
| `useWorkflowStore` | Workflow list + detail | `workflows`, `activeWorkflow` |
| `useSessionStore` | Sessions CRUD + runs | `sessions`, `activeSessionId`, `sessionRuns` |
| `useRunStore` | **Core** — active run, streaming content, ALL events | `content`, `status`, `toolCalls`, `requirements`, `events` |
| `useKnowledgeStore` | Knowledge content + search | `contents`, `searchResults` |
| `useMemoryStore` | Memories, topics, stats | `memories`, `topics`, `stats` |
| `useApprovalStore` | Pending approvals | `approvals`, `pendingCount` |
| `useScheduleStore` | Schedules + runs | `schedules`, `scheduleRuns` |
| `useEvalStore` | Evaluation runs | `evalRuns` |

---

## Hooks

| Hook | Purpose |
|------|---------|
| `useAgentRun()` | Start/cancel/continue agent runs with SSE streaming |
| `useTeamRun()` | Start/cancel/continue team runs with SSE streaming |
| `useWorkflowRun()` | Start/reconnect/disconnect workflow runs via WebSocket |
| `useHITL()` | Resolve HITL requirements (confirm/reject/input/feedback/external) |
| `useWebSocket()` | Low-level WebSocket lifecycle (connect/disconnect/send) |
| `useStreamContent()` | Selector: accumulated streamed content |
| `useRunStatus()` | Selector: current run status |
| `useIsStreaming()` | Selector: whether run is actively streaming |
| `useToolCalls()` | Selector: active tool calls with status |
| `useRunEvents()` | Selector: raw event log |
| `useRunError()` | Selector: error info |
| `useRunMetrics()` | Selector: token counts, timing |
| `useTaskIteration()` | Selector: team task iteration state |
| `useActiveHooks()` | Selector: pre/post hook execution state |
| `useMemoryUpdate()` | Selector: memory update status |
| `useSessionSummary()` | Selector: session summary status |
| `useModelRequests()` | Selector: model request tracking |
| `useReasoningContent()` | Selector: accumulated reasoning content |

---

## API Modules

All in `src/api/`. Each module exports typed functions for the backend endpoints:

| Module | Endpoints | Key Functions |
|--------|-----------|---------------|
| `client.ts` | Base | `get`, `post`, `put`, `patch`, `del`, `postForm`, `postStream` |
| `agents.ts` | `/agents/*` | `fetchAgents`, `createAgentRun`, `cancelAgentRun`, `continueAgentRun` |
| `teams.ts` | `/teams/*` | `fetchTeams`, `createTeamRun`, `cancelTeamRun`, `continueTeamRun` |
| `workflows.ts` | `/workflows/*` | `fetchWorkflows`, `createWorkflowRun`, `cancelWorkflowRun` |
| `sessions.ts` | `/sessions/*` | `fetchSessions`, `createSession`, `deleteSession`, `renameSession` |
| `knowledge.ts` | `/knowledge/*` | `uploadContent`, `searchKnowledge`, `fetchContents` |
| `memory.ts` | `/memory/*` | `fetchMemories`, `createMemory`, `optimizeMemories` |
| `approvals.ts` | `/approvals/*` | `fetchApprovals`, `resolveApproval`, `fetchApprovalCount` |
| `schedules.ts` | `/schedules/*` | `fetchSchedules`, `createSchedule`, `triggerSchedule` |
| `evals.ts` | `/evals/*` | `fetchEvalRuns`, `createEvalRun` |
| `config.ts` | `/config`, `/models`, `/health` | `fetchConfig`, `fetchModels`, `fetchHealth` |
| `components.ts` | `/components/*` | Component builder CRUD |
| `registry.ts` | `/registry/*` | Registry resource listing |
| `database.ts` | `/database/*` | DB migration triggers |

---

## Event System

### SSE (Agent + Team Runs)

- `events/sse.ts` — `parseSSEStream(response)` async generator
- Parses `text/event-stream` format from `POST /agents/{id}/runs` and `/teams/{id}/runs`
- Yields typed `RunEventData` objects
- All 50+ event types are handled in `useRunStore.handleEvent()`

### WebSocket (Workflow Runs)

- `events/websocket.ts` — `WorkflowWebSocket` class
- Connects to `ws://host/workflows/ws`
- Actions: `authenticate`, `start-workflow`, `reconnect`, `ping`
- Events dispatched to `useRunStore` via `eventDispatcher`

### Event Dispatcher

- `events/eventDispatcher.ts` — `dispatchRunEvent(event)`
- Normalizes team-prefixed events (`TeamRunStarted` → `RunStarted`)
- Routes all events to `useRunStore.handleEvent()`

---

## HITL (Human-in-the-Loop)

When a run pauses (`RunPaused` event), the `useRunStore` populates:
- `isPaused: true`
- `pausedTools: ToolExecution[]`
- `requirements: RunRequirement[]`

Use `useHITL()` hook to build resolution payloads:
```typescript
const { confirm, reject, provideInput, provideFeedback, provideExternalResult } = useHITL();

// Then pass to continueRun:
const { continueRun } = useAgentRun();
await continueRun([confirm('tool_call_id_123', 'Looks good')]);
```

---

## Adding UI Components

The layer is ready for `@ant-design/agentic-ui` components. Example:

```tsx
import { useStreamContent, useRunStatus, useToolCalls } from './hooks';
import { useAgentRun } from './hooks';
// import { Bubble, ThoughtChainList } from '@ant-design/agentic-ui';

function ChatView() {
  const content = useStreamContent();
  const status = useRunStatus();
  const toolCalls = useToolCalls();
  const { startRun, cancelRun } = useAgentRun();

  // Connect to agentic-ui components:
  // <Bubble content={content} />
  // <ThoughtChainList items={toolCalls.map(...)} />
}
```

---

## UI Components Layer

The `src/components/` directory contains `@ant-design/agentic-ui` wrapper components. Each component is a thin wrapper that:
- Connects to Zustand stores for data
- Wires all framework props (including optional ones)
- Uses placeholder callbacks for features not yet implemented
- Accepts zero external props (fully store-driven) unless noted

### Component Conventions

1. **File location:** `src/components/<ComponentName>/<ComponentName>.tsx`
2. **Zero external props** — all state comes from stores (matches `HistoryPanel` pattern)
3. **Reactive selectors** for render-critical state: `useStore(s => s.value)`
4. **Static getters** for callbacks: `useStore.getState().action()` (avoids stale closures)
5. **No mock data** — all data from real stores/API
6. **Placeholder callbacks** use `console.log` / `console.warn` for unimplemented features
7. **No `voiceRecognizer`** — voice system not yet implemented, exclude from all components

### Completed Components (2 of ~7 planned)

| # | Component | File | AgenticUI Source | Slot in Layout | Status |
|---|---|---|---|---|---|
| 1 | `HistoryPanel` | `components/History/HistoryPanel.tsx` | `History` from `@ant-design/agentic-ui` | Left sidebar (`AgenticLayout.left`) | ✅ Done |
| 2 | `MarkdownInputField` | `components/MarkdownInput/MarkdownInputField.tsx` | `MarkdownInputField` from `@ant-design/agentic-ui` | Input area (used by ChatBootPage + ChatLayout) | ✅ Done |

### Planned Components (not yet implemented)

| # | Component | Planned File | AgenticUI Source | Slot | Notes |
|---|---|---|---|---|---|
| 3 | `ChatBootPage` | `components/ChatBootPage/ChatBootPage.tsx` | `ChatBootPage.*` sub-components | Center — welcome screen | Shown when New Chat clicked |
| 4 | `ChatLayout` | `components/ChatLayout/ChatLayout.tsx` | `ChatLayout` + `BubbleList` | Center — active chat | Shown when session active |
| 5 | `WorkspacePanel` | `components/Workspace/WorkspacePanel.tsx` | `Workspace.*` sub-components | Right sidebar (`AgenticLayout.right`) | Realtime + Task + File panels |
| 6 | `EntitySelector` | `components/EntitySelector/EntitySelector.tsx` | Custom (antd Table/List) | Center — agent/team/workflow picker | Tab-based selection screen |
| 7 | `TabSystem` | `components/TabSystem/TabSystem.tsx` | Custom (antd Tabs) | Center — multi-tab container | Wraps EntitySelector + ChatLayout |

### HistoryPanel — Key Implementation Notes

- **Store:** `useSessionStore` (sessions, activeSessionId, loading, error) + `useRunStore` (isStreaming, sessionId)
- **Data mapping:** `SessionSchema` → `HistoryDataType` (session_id → sessionId, session_name → sessionTitle, created_at → gmtCreate)
- **Request strategy:** cached-first via `useSessionStore.getState().loadSessions('agent', { limit: 100 })`
- **Delete:** calls `removeSession(sessionId, 'agent')` — relies on History internal reload (no manual `actionRef.reload()`)
- **Running indicator:** guarded — only set when `isStreaming && runSessionId && sessions.some(s => s.session_id === runSessionId)`
- **Error state:** returns `[]` + shows error `emptyRender` when `useSessionStore.getState().error` is truthy

- **New Chat:** calls `useSessionStore.getState().setActiveSession(null, null)` — ChatBootPage integration pending

### MarkdownInputField — Key Implementation Notes

- **Store:** `useRunStore` only (isStreaming → typing, getState().reset → onStop)
- **All props wired:** 40+ props from `@ant-design/agentic-ui` MarkdownInputField, all except `voiceRecognizer`
- **onSend:** placeholder `console.log` — real implementation pending agent selection UI
- **Attachment:** local-success placeholder via `URL.createObjectURL(file)` — backend upload deferred
- **refinePrompt:** `enable: false` — hidden until LLM refinement endpoint exists
- **pasteConfig.allowedTypes:** all 5 types: `'application/x-slate-md-fragment'`, `'text/html'`, `'Files'`, `'text/markdown'`, `'text/plain'`
- **Refs:** `inputRef: useRef<MarkdownEditorInstance>`, `targetRef: useRef<HTMLDivElement>`

### Root Shell — App.tsx Key Notes

- **Framework:** `AgenticLayout` from `@ant-design/agentic-ui` — 3-column layout shell
- **Providers:** `antd ConfigProvider (enUS)` → `I18nProvide (en-US, autoDetect=false)` → `AgenticLayout`
- **Viewport:** `position: fixed; inset: 0; overflow: hidden` — no scrollbars on any device
- **Left sidebar width:** `leftWidth` state (default 220px), drag-resizable (MIN=80px, MAX=30vw)
- **Left drag handle:** 6px absolute div at right edge of LeftSidebarWrapper, transparent → blue on hover
- **Drag-to-hide:** when drag width < 80px, calls `setLeftCollapsed(true)` only (leftWidth NOT reset — preserves restore-to-last-width)
- **Right sidebar:** `rightWidth=540` constant — framework manages its own drag-resize (MIN=400px, MAX=70vw)
- **Responsive:** both sidebars collapse at `window.innerWidth < 768px`
- **Header:** all 13 `LayoutHeaderConfig` props wired, title="NeuraFlux", showShare=false
- **Current slots:** left=`HistoryPanel`, center=`PlaceholderPanel`, right=`PlaceholderPanel`

### Adding a New Component — Checklist

When adding a new `@ant-design/agentic-ui` component:

1. **Research first:** Read `agentic-ui/src/<ComponentName>/` source + `agentic-ui/docs/components/` docs
2. **Check the demo:** `agentic-layoput-demo/` shows canonical usage patterns
3. **Create** `src/components/<ComponentName>/<ComponentName>.tsx`
4. **Wire all props:** Include all optional props — use `undefined` for unimplemented render slots
5. **No voiceRecognizer:** Exclude this prop from every component
6. **Store connections:** Use reactive selectors for render state, static getters for callbacks
7. **Placeholder callbacks:** `console.log` for unimplemented handlers, `console.warn` for unsupported features
8. **Update App.tsx:** Replace the relevant `PlaceholderPanel` with the new component
9. **Update this AGENTS.md:** Move component from "Planned" to "Completed" table

---

## Configuration

Set backend URL via environment variable:
```bash
VITE_API_BASE_URL=http://localhost:7777
```

Set auth before making API calls:
```typescript
import { useAuthStore } from './stores';
useAuthStore.getState().setApiKey('your-api-key');
```

---

## Running

```bash
cd agent-ui
pnpm install
pnpm dev        # Vite dev server
pnpm build      # Production build
```

---

## Key Files to Know

| If you need to... | Look at... |
|-------------------|------------|
| Add a new backend endpoint | `src/api/` + `src/types/` |
| Handle a new event type | `src/types/events.ts` + `src/stores/useRunStore.ts` |
| Add a new entity store | `src/stores/` (follow existing pattern) |
| Connect a UI component | `src/hooks/` for data, `src/stores/` for state |
| Change auth behavior | `src/api/client.ts` + `src/stores/useAuthStore.ts` |
| Debug streaming | `src/events/sse.ts` (has console.warn for parse errors) |
| Add a new UI component | `src/components/` (follow HistoryPanel pattern) |
| Understand AgenticLayout shell | `src/App.tsx` + `agentic-ui/src/AgenticLayout/` |
| See agentic-ui component API | `agentic-ui/src/<ComponentName>/types/` |
| See canonical usage examples | `agentic-layoput-demo/App.tsx` |
