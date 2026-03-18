import { WelcomeMessage } from '@ant-design/agentic-ui';
import React from 'react';

const gradientStyle: React.CSSProperties = {
    background: 'linear-gradient(270deg, #18031ffd 0%, #c75858ff 24%, #496596ff 55%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
};

const WelcomeTitle: React.FC = () => {
    return (
        <WelcomeMessage
            title={<>Welcome to Neura<span style={gradientStyle}>flux</span></>}
            titleAnimateProps={{
                typeSpeed: 100,
                showCursor: true,
                cursorStyle: 'underscore',
                blinkCursor: true,
                startOnView: false,
                delay: 0,
                loop: true,
                
            }}
            description="Your intelligent AI assistant — ask anything, build anything."
            descriptionAnimateProps={{
                delay: 0.8,
                duration: 1.2,
                animation: 'slideUp',
                by: 'character',
                startOnView: true,
                once: true,
                variants: undefined,
            }}
            style={{ marginBottom: 20 }}
        />
    );
};

export default WelcomeTitle;
