import type {
    BlockEnum,
    // ConversationVariable,
    // Edge,
    // EnvironmentVariable,
    // Node,
} from '@/app/components/Workflow/types';

export type NodeTracing = {
    id: string
    index: number
    predecessor_node_id: string
    node_id: string
    node_type: BlockEnum
    title: string
    inputs: any
    process_data: any
    outputs?: any
    status: string
    parallel_run_id?: string
    error?: string
    elapsed_time: number
    execution_metadata: {
        total_tokens: number
        total_price: number
        currency: string
        iteration_id?: string
        iteration_index?: number
        parallel_id?: string
        parallel_start_node_id?: string
        parent_parallel_id?: string
        parent_parallel_start_node_id?: string
        parallel_mode_run_id?: string
    }
    metadata: {
        iterator_length: number
        iterator_index: number
    }
    created_at: number
    created_by: {
        id: string
        name: string
        email: string
    }
    finished_at: number
    extras?: any
    expand?: boolean // for UI
    details?: NodeTracing[][] // iteration detail
    parallel_id?: string
    parallel_start_node_id?: string
    parent_parallel_id?: string
    parent_parallel_start_node_id?: string
}