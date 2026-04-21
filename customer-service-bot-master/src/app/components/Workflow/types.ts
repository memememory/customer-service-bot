import type { Edge as ReactFlowEdge, Node as ReactFlowNode, Viewport } from 'reactflow';
import { type Var, VarType, type ValueSelector } from './Variable/types';

export enum BlockEnum {
    Start = 'start',
    End = 'end',
    Answer = 'answer',
    LLM = 'llm',
    KnowledgeRetrieval = 'knowledge-retrieval',
    QuestionClassifier = 'question-classifier',
    IfElse = 'if-else',
    Code = 'code',
    TemplateTransform = 'template-transform',
    HttpRequest = 'http-request',
    VariableAssigner = 'variable-assigner',
    VariableAggregator = 'variable-aggregator',
    Tool = 'tool',
    ParameterExtractor = 'parameter-extractor',
    Iteration = 'iteration',
    IterationStart = 'iteration-start',
    Assigner = 'assigner', // is now named as VariableAssigner
}

export type Branch = {
    id: string
    name: string
}

export enum WorkflowRunningStatus {
    Waiting = 'waiting',
    Running = 'running',
    Succeeded = 'succeeded',
    Failed = 'failed',
    Stopped = 'stopped',
}

export enum NodeRunningStatus {
    NotStart = 'not-start',
    Waiting = 'waiting',
    Running = 'running',
    Succeeded = 'succeeded',
    Failed = 'failed',
}

export type ToolDefaultValue = {
    provider_id: string
    provider_type: string
    provider_name: string
    tool_name: string
    tool_label: string
    title: string
}

export type CommonNodeType<T = {}> = {
    _connectedSourceHandleIds?: string[]
    _connectedTargetHandleIds?: string[]
    _targetBranches?: Branch[]
    _isSingleRun?: boolean
    _runningStatus?: NodeRunningStatus
    _singleRunningStatus?: NodeRunningStatus
    _isCandidate?: boolean
    _isBundled?: boolean
    _children?: string[]
    _isEntering?: boolean
    _showAddVariablePopup?: boolean
    _holdAddVariablePopup?: boolean
    _iterationLength?: number
    _iterationIndex?: number
    _inParallelHovering?: boolean
    isInIteration?: boolean
    iteration_id?: string
    selected?: boolean
    title: string
    desc: string
    type: BlockEnum
    width?: number
    height?: number
} & T & Partial<Pick<ToolDefaultValue, 'provider_id' | 'provider_type' | 'provider_name' | 'tool_name'>>

export type Node<T = {}> = ReactFlowNode<CommonNodeType<T>>

export type NodeOutPutVar = {
    nodeId: string
    title: string
    vars: Var[]
    isStartNode?: boolean
}

export enum SupportUploadFileTypes {
    Image = 'image',
    Document = 'document',
    Audio = 'audio',
    Video = 'video',
    Custom = 'custom',
}