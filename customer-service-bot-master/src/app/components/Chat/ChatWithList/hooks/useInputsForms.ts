import { useRef, useMemo, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Message } from '@arco-design/web-react';
import useRequest from '@/hooks/useRequest';
import { fetchAppParameters } from '@/services/share';

export default function useInputsForms() {
    const { t } = useTranslation();
    const { data: appParams } = useRequest(fetchAppParameters);

    const newConversationInputsRef = useRef<Record<string, any>>({});
    const [newConversationInputs, setNewConversationInputs] = useState<Record<string, any>>({});
    const handleNewConversationInputsChange = useCallback((newInputs: Record<string, any>) => {
        newConversationInputsRef.current = newInputs;
        setNewConversationInputs(newInputs);
    }, []);

    const inputsForms = useMemo(() => {
        return (appParams?.user_input_form || [])
            .filter((item: any) => item.paragraph || item.select || item['text-input'] || item.number)
            .map((item: any) => {
                if (item.paragraph) {
                    return {
                        ...item.paragraph,
                        type: 'paragraph',
                    };
                }
                if (item.number) {
                    return {
                        ...item.number,
                        type: 'number',
                    };
                }
                if (item.select) {
                    return {
                        ...item.select,
                        type: 'select',
                    };
                }

                return {
                    ...item['text-input'],
                    type: 'text-input',
                };
            });
    }, [appParams]);

    useEffect(() => {
        const conversationInputs: Record<string, any> = {};

        inputsForms.forEach((item: any) => {
            conversationInputs[item.variable] = item.default || '';
        });
        handleNewConversationInputsChange(conversationInputs);
    }, [handleNewConversationInputsChange, inputsForms]);

    const checkInputsRequired = useCallback(
        (silent?: boolean) => {
            if (inputsForms.length) {
                for (let i = 0; i < inputsForms.length; i += 1) {
                    const item = inputsForms[i];

                    if (item.required && !newConversationInputsRef.current[item.variable]) {
                        if (!silent) {
                            Message.error(t('appDebug.errorMessage.valueOfVarRequired', { key: item.variable }));
                        }
                        return;
                    }
                }
                return true;
            }

            return true;
        },
        [inputsForms, t]
    );

    return {
        inputsForms,
        newConversationInputs,
        handleNewConversationInputsChange,
        checkInputsRequired,
    };
}
