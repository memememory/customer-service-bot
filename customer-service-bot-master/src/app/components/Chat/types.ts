import { ModelConfigResponse } from '@/types/debug';
import { IChatItem } from './ChatBox/type';
import type { NodeTracing } from '@/types/workflow';
import type { WorkflowRunningStatus } from '@/app/components/Workflow/types';
import type { VisionFile } from '@/types/file';
import { FileEntity } from '@/app/components/FileUploader/types';

export type { VisionFile } from '@/types/file';

export type { Inputs, PromptVariable } from '@/types/debug';

export type EnableType = {
    enabled: boolean;
};

export type ChatConfig = Omit<ModelConfigResponse, 'model' | 'id' | 'model_id'> & {
    appId?: string;
    supportAnnotation?: boolean;
    supportFeedback?: boolean;
    supportCitationHitInfo?: boolean;
};

export type WorkflowProcess = {
    status: WorkflowRunningStatus;
    tracing: NodeTracing[];
    expand?: boolean; // for UI
    resultText?: string;
    files?: FileEntity[];
};

export type ChatItem = IChatItem & {
    created_time?: any;
    conversation_id?: any;
    isError?: boolean;
    workflowProcess?: WorkflowProcess;
    conversationId?: string;
    allFiles?: FileEntity[];
};

export type OnSend = (message: string, files?: VisionFile[], last_answer?: ChatItem | null) => void;

export type OnRegenerate = (chatItem: ChatItem) => void;

export type Callback = {
    onSuccess: () => void;
};

export type Feedback = {
    rating: 'like' | 'dislike' | null;
};
