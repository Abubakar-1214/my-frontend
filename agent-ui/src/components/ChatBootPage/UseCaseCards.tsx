import React from 'react';
import { CaseReply } from '@ant-design/agentic-ui';
import { USE_CASE_CARDS } from './types';

interface UseCaseCardsProps {
    activeTab: string;
}

const UseCaseCards: React.FC<UseCaseCardsProps> = ({ activeTab }) => {
    const filteredCards =
        activeTab === 'all'
            ? USE_CASE_CARDS
            : USE_CASE_CARDS.filter((c) => c.category === activeTab);

    if (filteredCards.length === 0) {
        return (
            <div
                style={{
                    textAlign: 'center',
                    color: '#8c8c8c',
                    fontSize: '14px',
                    padding: '40px 0',
                    width: '100%',
                }}
            >
                No use cases in this category yet
            </div>
        );
    }

    return (
        <div
            style={{
                display: 'flex',
                gap: '24px',
                flexWrap: 'wrap',
                justifyContent: 'center',
                maxWidth: '700px',
                width: '100%',
            }}
        >
            {filteredCards.map((card) => (
                <CaseReply
                    key={card.id}
                    coverBackground={card.coverBackground}
                    quoteIconColor={card.quoteIconColor}
                    quote={card.quote}
                    title={card.title}
                    description={card.description}
                    buttonText={card.buttonText}
                    buttonBar={undefined}
                    onButtonClick={(e) => console.log('Button clicked:', card.title, e)}
                    onClick={() => console.log('Card clicked:', card.title)}
                    style={undefined}
                    className={undefined}
                    prefixCls={undefined}
                />
            ))}
        </div>
    );
};

export default UseCaseCards;
