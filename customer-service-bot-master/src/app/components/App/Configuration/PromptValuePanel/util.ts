import type { Inputs, PromptVariable } from '@/types/debug';

export function replaceStringWithValues(str: string, promptVariables: PromptVariable[], inputs: Inputs) {
    return str.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
        const name = inputs[key];
        if (name) {
            // has set value
            return String(name);
        }

        const valueObj: PromptVariable | undefined = promptVariables.find((v) => v.key === key);
        return valueObj ? `{{${valueObj.name}}}` : match;
    });
}
