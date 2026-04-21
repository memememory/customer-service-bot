'use client';

import { createContext, useContextSelector } from 'use-context-selector';

type ActiveKey = string | string[];

export type CollapseContextType = {
    activeKeys?: ActiveKey;
    defaultActiveKey?: ActiveKey;
    onChange: (key: ActiveKey) => void;
};

export const CollapseContext = createContext<CollapseContextType>({
    activeKeys: [],
    defaultActiveKey: [],
    onChange: () => {},
});

export const useCollapse = () => {
    return useContextSelector(CollapseContext, (state) => state);
};

export default CollapseContext;
