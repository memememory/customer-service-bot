import { useEffect, useState } from 'react';

function useFeature({
    introduction,
    setIntroduction,
    // moreLikeThis,
    // setMoreLikeThis,
    suggestedQuestionsAfterAnswer,
    setSuggestedQuestionsAfterAnswer,
    // speechToText,
    // setSpeechToText,
    // textToSpeech,
    // setTextToSpeech,
    citation,
    setCitation,
    personalization,
    setPersonalization,
    // annotation,
    // setAnnotation,
    moderation,
    setModeration,
}: {
    introduction: string;
    setIntroduction: (introduction: string) => void;
    // moreLikeThis: boolean
    // setMoreLikeThis: (moreLikeThis: boolean) => void
    suggestedQuestionsAfterAnswer: boolean;
    setSuggestedQuestionsAfterAnswer: (suggestedQuestionsAfterAnswer: boolean) => void;
    // speechToText: boolean
    // setSpeechToText: (speechToText: boolean) => void
    // textToSpeech: boolean
    // setTextToSpeech: (textToSpeech: boolean) => void
    citation: boolean;
    setCitation: (citation: boolean) => void;
    personalization: boolean;
    setPersonalization: (personalization: boolean) => void;
    // annotation: boolean
    // setAnnotation: (annotation: boolean) => void
    moderation: boolean;
    setModeration: (moderation: boolean) => void;
}) {
    const [tempShowOpeningStatement, setTempShowOpeningStatement] = useState(!!introduction);
    useEffect(() => {
        // wait to api data back
        if (introduction) setTempShowOpeningStatement(true);
    }, [introduction]);

    // const [tempMoreLikeThis, setTempMoreLikeThis] = React.useState(moreLikeThis)
    // useEffect(() => {
    //   setTempMoreLikeThis(moreLikeThis)
    // }, [moreLikeThis])

    const featureConfig = {
        openingStatement: tempShowOpeningStatement,
        // moreLikeThis,
        suggestedQuestionsAfterAnswer,
        // speechToText,
        // textToSpeech,
        citation,
        personalization,
        // annotation,
        moderation,
    };
    const handleFeatureChange = (key: string, value: boolean) => {
        switch (key) {
            case 'openingStatement':
                if (!value) setIntroduction('');

                setTempShowOpeningStatement(value);
                break;
            case 'moreLikeThis':
                // setMoreLikeThis(value)
                break;
            case 'suggestedQuestionsAfterAnswer':
                setSuggestedQuestionsAfterAnswer(value);
                break;
            case 'speechToText':
                // setSpeechToText(value)
                break;
            case 'textToSpeech':
                // setTextToSpeech(value)
                break;
            case 'citation':
                setCitation(value);
                break;
            case 'personalization':
                setPersonalization(value);
                break;
            case 'annotation':
                // setAnnotation(value)
                break;
            case 'moderation':
                setModeration(value);
        }
    };
    return {
        featureConfig,
        handleFeatureChange,
    };
}

export default useFeature;
