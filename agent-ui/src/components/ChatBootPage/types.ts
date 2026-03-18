import { type ReactNode } from 'react';

export interface UseCaseItem {
    id: string;
    coverBackground: string;
    quoteIconColor: string;
    quote: string;
    title: string;
    description: string;
    buttonText: string;
    category: string;
}

export interface CategoryTab {
    key: string;
    label: string;
    icon?: ReactNode;
}

export const CATEGORY_TABS: CategoryTab[] = [
    { key: 'all', label: 'All' },
    { key: 'coding', label: 'Coding' },
    { key: 'writing', label: 'Writing' },
    { key: 'analysis', label: 'Analysis' },
];

export const USE_CASE_CARDS: UseCaseItem[] = [
    {
        id: 'analyze-code',
        coverBackground: 'rgba(24, 144, 255, 0.15)',
        quoteIconColor: 'rgb(24, 144, 255)',
        quote: 'Get instant code analysis, find bugs, optimize performance, and understand complex codebases with AI-powered insights.',
        title: 'Analyze Code',
        description: 'Review and optimize your codebase',
        buttonText: 'Try it',
        category: 'coding',
    },
    {
        id: 'write-docs',
        coverBackground: 'rgba(132, 220, 24, 0.15)',
        quoteIconColor: 'rgb(132, 220, 24)',
        quote: 'Generate comprehensive documentation, API references, README files, and technical guides from your source code automatically.',
        title: 'Write Documentation',
        description: 'Auto-generate docs from your code',
        buttonText: 'Try it',
        category: 'writing',
    },
];
