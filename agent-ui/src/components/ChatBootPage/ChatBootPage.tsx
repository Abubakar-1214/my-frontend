import React, { useState } from 'react';
import MarkdownInputFieldWrapper from '../MarkdownInput/MarkdownInputField';
import CategoryTabs from './CategoryTabs';
import UseCaseCards from './UseCaseCards';
import WelcomeTitle from './WelcomeTitle';

const ChatBootPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('all');

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'center',
                width: '100%',
                padding: '40px 24px',
                overflow: 'auto',
            }}
        >

        <WelcomeTitle />

            <div style={{ width: '100%', maxWidth: '800px' }}>
                <MarkdownInputFieldWrapper />
            </div>

            <div style={{ marginTop: '24px', width: '100%', maxWidth: '800px' }}>
                <CategoryTabs activeKey={activeTab} onChange={setActiveTab} />
            </div>

            <div style={{ marginTop: '16px' }}>
                <UseCaseCards activeTab={activeTab} />
            </div>
        </div>
    );
};

export default ChatBootPage;
