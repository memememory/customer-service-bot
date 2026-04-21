'use client';

import type { ReactNode } from 'react';

interface StatCardItem {
    label: string;
    value: number;
    color: string;
    icon?: ReactNode;
}

interface StatCardsProps {
    items: StatCardItem[];
}

const StatCards = ({ items }: StatCardsProps) => {
    return (
        <div className="flex items-center gap-4 mb-4 flex-wrap">
            {items.map((item, index) => (
                <div key={index} className="flex items-center gap-2 px-4 py-3 bg-white rounded-lg min-w-[120px]">
                    {item.icon && <span style={{ color: item.color }}>{item.icon}</span>}
                    <div>
                        <div className="text-xs text-gray-500">{item.label}</div>
                        <div className="text-xl font-semibold" style={{ color: item.color }}>
                            {item.value}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatCards;
