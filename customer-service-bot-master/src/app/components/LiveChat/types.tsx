export type Message = {
    id: string;
    senderId: string;
    content: string;
    user_name: string;
    created_time: string;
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

export type CopilotChatItem = {
    id: string;
    content: string;
    citation?: CitationItem[];
    isAnswer: boolean;
    feedback?: FeedbackType;
    feedbackDisabled?: boolean;
    more?: MessageMore;
    useCurrentUserAvatar?: boolean;
    isOpeningStatement?: boolean;
    suggestedQuestions?: string[];
    // message_files?: VisionFile[];
    // for agent log
    conversationId?: string;
    input?: any;
    parentMessageId?: string;
};
