'use client'

import { createContext, useContextSelector } from 'use-context-selector';

const RadioGroupContext = createContext<any>(null);

export const useRadioGroup = () => {
    return useContextSelector(RadioGroupContext, (state) => state);
};

export default RadioGroupContext;
