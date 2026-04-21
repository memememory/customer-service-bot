import type { ReactNode } from 'react';
import type { TypeWithI18N } from '@/types/common';
import type { VisionFile } from '@/types/app';
import type { ChatConfig, ChatItem, Feedback, OnRegenerate, OnSend } from '../types';
import type { AppData } from '@/types/share';
import type { Emoji } from '@/app/components/Tools/types';
import type { ThemeBuilder } from '../EmbeddedChatBot/theme/theme-context';

export type OnAnnotationEdited = (question: string, answer: string, index: number) => void;
export type OnAnnotationAdded = (annotationId: string, authorName: string, question: string, answer: string, index: number) => void;
export type OnAnnotationRemoved = (index: number) => void;
export type OnFeedback = (messageId: string, feedback: Feedback) => Promise<void>;

export type ChatProps = {
    className?: string;
    appData?: AppData;
    chatList: ChatItem[];
    config?: ChatConfig;
    isResponding?: boolean;
    noStopResponding?: boolean;
    onStopResponding?: () => void;
    noChatInput?: boolean;
    onSend?: OnSend;
    onRegenerate?: OnRegenerate;
    chatContainerClassName?: string;
    chatContainerInnerClassName?: string;
    chatFooterClassName?: string;
    chatFooterInnerClassName?: string;
    suggestedQuestions?: string[];
    showPromptLog?: boolean;
    showCitation?: (visible: boolean, item?: ChatItem) => void;
    questionIcon?: ReactNode;
    answerIcon?: ReactNode;
    allToolIcons?: Record<string, string | Emoji>;
    chatNode?: ReactNode;
    onAnnotationEdited?: OnAnnotationEdited;
    onAnnotationAdded?: OnAnnotationAdded;
    onAnnotationRemoved?: OnAnnotationRemoved;
    onFeedback?: OnFeedback;
    chatAnswerContainerInner?: string;
    hideProcessDetail?: boolean;
    hideLogModal?: boolean;
    themeBuilder?: ThemeBuilder;
    noSpacing?: boolean;
    addMark?: boolean; // 是否有标注功能
    onQuestionChange?: (visible: string) => void;
    logsList?: boolean; // 是否是日志页面
};

export type ThoughtItem = {
    id: string;
    tool: string; // plugin or dataset. May has multi.
    thought: string;
    tool_input: string;
    tool_labels?: { [key: string]: TypeWithI18N };
    message_id: string;
    observation: string;
    position: number;
    files?: string[];
    message_files?: VisionFile[];
};

export type CitationItem = {
    id: string;
    content: string;
    data_source_type: string;
    dataset_name: string;
    dataset_id: string;
    doc_id: string;
    doc_name: string;
    hit_count: number;
    index_node_hash: string;
    segment_id: string;
    segment_position: number;
    score: number;
    word_count: number;
    updated_time: string;
};

export type MessageMore = {
    time: string;
    tokens: number;
    latency: number | string;
};

export const MessageRatings = ['like', 'dislike', null] as const;
export type MessageRating = typeof MessageRatings[number];

export type FeedbackType = {
    rating: MessageRating;
    content?: string | null;
};

export type IChatItem = {
    id: string;
    content: string;
    reasoning_content?: string;
    citation?: CitationItem[];
    /**
     * Specific message type
     */
    isAnswer: boolean;
    /**
     * The user feedback result of this message
     */
    feedback?: FeedbackType;
    /**
     * The admin feedback result of this message
     */
    adminFeedback?: FeedbackType;
    /**
     * Whether to hide the feedback area
     */
    feedbackDisabled?: boolean;
    /**
     * More information about this message
     */
    more?: MessageMore;
    // annotation?: Annotation
    useCurrentUserAvatar?: boolean;
    isOpeningStatement?: boolean;
    suggestedQuestions?: string[];
    log?: { role: string; text: string; files?: VisionFile[] }[];
    // agent_thoughts?: ThoughtItem[]
    message_files?: VisionFile[];
    workflow_run_id?: string;
    // for agent log
    conversationId?: string;
    input?: any;
    parentMessageId?: string;
};

export type Metadata = {
    retriever_resources?: CitationItem[];
    annotation_reply: {
        id: string;
        account: {
            id: string;
            name: string;
        };
    };
};

export type MessageEnd = {
    id: string;
    metadata: Metadata;
};

export type MessageReplace = {
    id: string;
    task_id: string;
    answer: string;
    conversation_id: string;
};
