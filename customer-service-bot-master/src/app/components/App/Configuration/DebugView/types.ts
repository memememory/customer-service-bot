export type ModelAndParameter = {
    id: string
    model: string
    provider: string
    parameters: Record<string, any>
}

export const ORCHESTRATE_CHANGED = 'ORCHESTRATE_CHANGED';