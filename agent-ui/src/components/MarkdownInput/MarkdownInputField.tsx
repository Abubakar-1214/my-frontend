import React, { useState, useRef } from 'react';
import { MarkdownInputField, type MarkdownEditorInstance } from '@ant-design/agentic-ui';
import { useRunStore } from '../../stores/useRunStore';

/**
 * MarkdownInputField - Thin wrapper around @ant-design/agentic-ui MarkdownInputField
 * 
 * This component provides a controlled input for markdown messages with:
 * - Local attachment handling using URL.createObjectURL
 * - Reactive connection to run store for streaming state
 * - All render slots passed as undefined
 * 
 * No external props - fully self-contained component
 */
const MarkdownInputFieldWrapper: React.FC = () => {
    // Controlled state - zero external props
    const [value, setValue] = useState('');

    // Refs for MarkdownEditorInstance
    const inputRef = useRef<MarkdownEditorInstance | undefined>(undefined);
    const targetRef = useRef<HTMLDivElement>(null);

    // Reactive selectors for store state
    const isStreaming = useRunStore((s) => s.isStreaming);

    // Static getter for onStop - NOT reactive
    const onStop = () => useRunStore.getState().reset();

    // Handle input change - simple setValue update
    const handleOnChange = (newValue: string) => {
        setValue(newValue);
    };

    // Send message handler - placeholder implementation
    const handleOnSend = async (val: string) => {
        console.log('onSend placeholder:', val);
    };

    const handleOnSkillModeOpenChange = (open: boolean) => {
        console.log('onSkillModeOpenChange placeholder:', open);
    };

    const handleOnMaxLengthExceeded = (value: string) => {
        console.warn('onMaxLengthExceeded placeholder:', value);
    };

    const handleAttachmentUpload = async (file: File): Promise<string> => {
        return URL.createObjectURL(file);
    };

    const handleAttachmentDelete = async (file: { previewUrl?: string }) => {
        if (file.previewUrl) {
            URL.revokeObjectURL(file.previewUrl);
        }
    };

    return (
        <MarkdownInputField
            // Value and state
            value={value}
            onChange={handleOnChange}

            // Store connections
            typing={isStreaming}
            onStop={onStop}
            inputRef={inputRef}
            targetRef={targetRef as React.RefObject<HTMLDivElement>}

            // Basic props
            placeholder="Type a message..."
            disabled={false}
            triggerSendKey="Enter"
            allowEmptySubmit={false}
            maxLength={10000}
            maxHeight={300}
            borderRadius={12}
            disableHoverAnimation={false}
            sendButtonProps={{ compact: false }}
            style={{ width: '100%' }}
            className="neuraflux-markdown-input"

            // Attachment configuration - local success
            attachment={{
                enable: true,
                maxFileSize: 10485760, // 10MB
                maxFileCount: 5,
                allowMultiple: true,
                upload: handleAttachmentUpload,
                onDelete: handleAttachmentDelete,
                onPreview: async (file) => console.log('Attachment preview:', file),
                onDownload: async (file) => console.log('Attachment download:', file),
            }}

            // Paste configuration - all valid types
            pasteConfig={{
                enabled: true,
                allowedTypes: ['text/plain', 'text/html', 'text/markdown', 'Files', 'application/x-slate-md-fragment'],
            }}

            // Enlargeable configuration
            enlargeable={{
                enable: true,
                height: 600,
            }}

            // Display options
            isShowTopOperatingArea={false}
            isShowBackTo={false}

            // Skill mode - undefined
            skillMode={undefined}

            // Tag input - undefined
            tagInputProps={undefined}

            // Markdown props - undefined
            markdownProps={undefined}

            // Render slots - all undefined
            actionsRender={undefined}
            toolsRender={undefined}
            beforeToolsRender={undefined}
            quickActionRender={undefined}
            operationBtnRender={undefined}
            leafRender={undefined}

            // Event handlers
            onSend={handleOnSend}
            onSkillModeOpenChange={handleOnSkillModeOpenChange}
            onMaxLengthExceeded={handleOnMaxLengthExceeded}
            onFocus={() => console.log('Input focused')}
            onBlur={() => console.log('Input blurred')}

            // Refine prompt - placeholder implementation
            refinePrompt={{
                enable: false,
                onRefine: async (input: string) => {
                    console.log('refinePrompt.onRefine placeholder:', input);
                    return '';
                },
            }}
        />
    );
};

export default MarkdownInputFieldWrapper;
