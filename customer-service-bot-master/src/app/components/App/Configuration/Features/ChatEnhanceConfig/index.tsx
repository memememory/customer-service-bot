'use client';
import type { FC } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import GroupHeader from '@/app/components/App/Configuration/common/GroupHeader';
import type { PersonalizationConfig } from '@/types/debug';
import OpeningStatement from './OpeningStatement';
import type { IOpeningStatementProps } from './OpeningStatement';
import SuggestedQuestionsAfterAnswer from './SuggestedQuestionsAfterAnswer';
// import SpeechToText from './speech-to-text';
// import TextToSpeech from './text-to-speech';
import Citation from './Citation';
import PersonalizedConfig from './PersonalizedConfig';
/*
 * Include
 * 1. Conversation Opener
 * 2. Opening Suggestion
 * 3. Next question suggestion
 */
type ChatGroupProps = {
    isShowOpeningStatement: boolean;
    openingStatementConfig?: IOpeningStatementProps;
    isShowPersonalizedConfig: boolean;
    personalizationConfig?: PersonalizationConfig;
    isShowSuggestedQuestionsAfterAnswer?: boolean;
    isShowSpeechText?: boolean;
    isShowTextToSpeech?: boolean;
    isShowCitation?: boolean;
};
const ChatGroup: FC<ChatGroupProps> = ({
    isShowOpeningStatement,
    openingStatementConfig,
    isShowPersonalizedConfig,
    personalizationConfig,
    isShowSuggestedQuestionsAfterAnswer,
    // isShowSpeechText,
    // isShowTextToSpeech,
    isShowCitation,
}) => {
    const { t } = useTranslation();

    return (
        <div className="mt-7">
            <GroupHeader name={t('appDebug.feature.groupChat.title')} />
            <div className="mt-4 space-y-3">
                {isShowOpeningStatement && <OpeningStatement {...openingStatementConfig} />}
                {isShowSuggestedQuestionsAfterAnswer && <SuggestedQuestionsAfterAnswer />}
                {isShowCitation && <Citation />}
                {isShowPersonalizedConfig && <PersonalizedConfig />}
            </div>
        </div>
    );
};
export default React.memo(ChatGroup);
