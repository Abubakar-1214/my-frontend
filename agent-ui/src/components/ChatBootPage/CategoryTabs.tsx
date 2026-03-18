import React from 'react';
import { ButtonTabGroup, type ButtonTabItem } from '@ant-design/agentic-ui';
import { CATEGORY_TABS } from './types';

interface CategoryTabsProps {
    activeKey: string;
    onChange: (key: string) => void;
}

const WRAPPER_CLASS = 'chatbootpage-category-tabs-wrapper';

const CategoryTabs: React.FC<CategoryTabsProps> = ({ activeKey, onChange }) => {
    const items: ButtonTabItem[] = CATEGORY_TABS.map((tab) => ({
        key: tab.key,
        label: tab.label,
        icon: tab.icon || undefined,
        onIconClick: undefined,
        disabled: false,
    }));

    return (
        <>
            <style>{`.${WRAPPER_CLASS}::-webkit-scrollbar { display: none; }`}</style>
            <div
                className={WRAPPER_CLASS}
                style={{
                    overflowX: 'auto',
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    scrollbarWidth: 'none' as any,
                    msOverflowStyle: 'none' as any,
                    WebkitOverflowScrolling: 'touch' as any,
                }}
            >
            <ButtonTabGroup
                items={items}
                activeKey={activeKey}
                onChange={onChange}
                className={undefined}
                prefixCls={undefined}
                defaultActiveKey={undefined}
            />
        </div>
        </>
    );
};

export default CategoryTabs;
