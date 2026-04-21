import { createContext, useContext } from 'use-context-selector';
import { getLanguage } from '@/i18n/language';
import { setLocaleOnClient } from '@/i18n';
import type { Locale } from '@/i18n';
import i18n from '@/i18n/i18n-config';

type II18nContextState = {
    locale: Locale;
    i18n: Record<string, any>;
    setLocaleOnClient: (_lang: Locale, _reloadPage?: boolean) => void;
};

const I18nContext = createContext<II18nContextState>({
    locale: 'en-US',
    i18n: {},
    setLocaleOnClient,
});

export const useI18n = () => useContext(I18nContext);
export const useGetLanguage = () => {
    const { locale } = useI18n();

    return getLanguage(locale);
};

export const useLanguage = () => {
    const { locale } = useContext(I18nContext);
    return locale.replace('-', '_');
}

export default I18nContext;
