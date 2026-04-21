import languageData from './languages.json';

export type Item = {
    value: number | string
    name: string
    example: string
}

export type I18nLocaleText = {
    'en-US': string;
    'zh-CN': string;
    'zh-HK': string;
    'vi-VN': string;
    'ms-MY': string;
};

export const languages = languageData.languages;
export const LanguagesSupported = languages.filter(item => item.supported).map(item => item.value)

export const getLanguage = (locale: string) => {
    const supportedLocale = LanguagesSupported.find(lang => lang.startsWith(locale.split('-')[0]))
    return (supportedLocale || LanguagesSupported[0]).replace('-', '_');
}
