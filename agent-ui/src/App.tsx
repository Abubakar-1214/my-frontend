import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ConfigProvider } from 'antd';
import enUS from 'antd/locale';
import { AgenticLayout, I18nProvide, type LayoutHeaderConfig } from '@ant-design/agentic-ui';
import HistoryPanel from './components/History/HistoryPanel';
import ChatBootPage from './components/ChatBootPage/ChatBootPage';

// Mobile breakpoint constant
const MOBILE_BREAKPOINT = 768;
const MIN_LEFT_WIDTH = 80;
const MAX_LEFT_WIDTH_RATIO = 0.3;


// LeftSidebarWrapper component with drag handle
const LeftSidebarWrapper: React.FC<{ onDragStart: (e: React.MouseEvent) => void }> = ({ onDragStart }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            <HistoryPanel />
            <div
                style={{
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: '6px',
                    cursor: 'col-resize',
                    background: isHovered ? 'rgba(29, 122, 252, 0.25)' : 'transparent',
                    zIndex: 10,
                    transition: 'background 0.2s',
                }}
                onMouseDown={onDragStart}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            />
        </div>
    );
};

// App default export
const App: React.FC = () => {
    // Let AgenticLayout manage collapse state internally (uncontrolled)
    const [leftCollapsed, setLeftCollapsed] = useState(() => window.innerWidth < 768);
    const [rightCollapsed, setRightCollapsed] = useState(() => window.innerWidth < 768);
    const [leftWidth, setLeftWidth] = useState(220);

    // Refs for drag tracking
    const isLeftResizingRef = useRef<boolean>(true);
    const leftResizeStartX = useRef<number>(0);
    const leftResizeStartWidth = useRef<number>(220);

    useEffect(() => {
        const handleResize = () => {
            const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
            setLeftCollapsed(isMobile);
            setRightCollapsed(isMobile);
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const handleLeftCollapse = (collapsed: boolean) => {
        setLeftCollapsed(collapsed);
    };

    const handleRightCollapse = (collapsed: boolean) => {
        setRightCollapsed(collapsed);
    };

    const handleShare = () => {
        console.log('Share clicked');
    };

    const handleLeftDragMove = useCallback((e: MouseEvent) => {
        if (!isLeftResizingRef.current) return;
        const deltaX = e.clientX - leftResizeStartX.current;
        const newWidth = leftResizeStartWidth.current + deltaX;
        if (newWidth < MIN_LEFT_WIDTH) {
            setLeftCollapsed(true);
            return;
        }
        const clampedWidth = Math.max(MIN_LEFT_WIDTH, Math.min(newWidth, window.innerWidth * MAX_LEFT_WIDTH_RATIO));
        setLeftWidth(clampedWidth);
    }, []);

    const handleLeftDragEnd = useCallback((_e: MouseEvent) => {
        isLeftResizingRef.current = false;
        document.removeEventListener('mousemove', handleLeftDragMove);
        document.removeEventListener('mouseup', handleLeftDragEnd);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
    }, [handleLeftDragMove]);

    const handleLeftDragStart = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        isLeftResizingRef.current = true;
        leftResizeStartX.current = e.clientX;
        leftResizeStartWidth.current = leftWidth;
        document.addEventListener('mousemove', handleLeftDragMove);
        document.addEventListener('mouseup', handleLeftDragEnd);
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }, [leftWidth, handleLeftDragMove, handleLeftDragEnd]);

    // Cleanup effect — removes orphaned listeners on unmount
    useEffect(() => {
        return () => {
            document.removeEventListener('mousemove', handleLeftDragMove);
            document.removeEventListener('mouseup', handleLeftDragEnd);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [handleLeftDragMove, handleLeftDragEnd]);

    // Header config - uncontrolled (AgenticLayout manages collapse state)
    const headerConfig: LayoutHeaderConfig = {
        title: 'NeuraFlux',
        showShare: false,
        leftCollapsible: true,
        rightCollapsible: true,
        leftDefaultCollapsed: false,
        rightDefaultCollapsed: false,
        leftCollapsed: leftCollapsed,
        rightCollapsed: rightCollapsed,
        leftExtra: undefined,
        rightExtra: undefined,
        onLeftCollapse: handleLeftCollapse,
        onRightCollapse: handleRightCollapse,
        onShare: handleShare,
    };

    return (
        <ConfigProvider locale={enUS}>
            <I18nProvide defaultLanguage="en-US" autoDetect={true}>
                <div
                    style={{
                        position: 'absolute' as const,
                        inset: 0,
                        overflow: 'hidden',
                        minHeight: 450,
                        maxHeight: 'calc(100vh - 16px)',
                        height: 'calc(100vh - 16px)',
                        width: 'calc(100vw - 24px)',
                    }}
                >
                    <AgenticLayout
                        className="neuraflux-root-layout"
                        leftWidth={leftWidth}
                        rightWidth={400}
                        style={{
                            height: '100%',
                            width: '100%',
                        }}
                        header={headerConfig}
                        left={<LeftSidebarWrapper onDragStart={handleLeftDragStart} />}
                        center={<ChatBootPage/>}
                        right={<></>}
                    />
                </div>
            </I18nProvide>
        </ConfigProvider>
    );
};

export default App;
