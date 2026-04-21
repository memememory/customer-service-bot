'use client';

import { useCallback } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';

import { useAppContext } from '@/context/AppContext';
import { useGetLanguage } from '@/context/i18n';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

export const useTimestamp = () => {
    const {
        userInfo: { timezone },
    } = useAppContext();

    const formatTime = useCallback(
        (value: number, format: string) => {
            return dayjs.unix(value).tz(timezone).format(format);
        },
        [timezone]
    );

    return { formatTime };
};

export const useFormatTime = () => {
    const language = useGetLanguage();

    const formatTimeFromNow = useCallback(
        (time: string) => {
            const localeCode = language === 'zh_CN' ? 'zh-cn' : language.replace('_', '-').toLowerCase();
            return dayjs(time).locale(localeCode).fromNow();
        },
        [language]
    );

    const getTimeByUTC = (time: string) => {
        return dayjs.utc(time).local().valueOf();
    };

    return { formatTimeFromNow, getTimeByUTC };
};

export const formatLocaleTime = (time: string, format = 'YYYY-MM-DD HH:mm:ss') => {
    try {
        if (!dayjs(time).isValid()) {
            throw new Error('Invalid time string');
        }

        const userTimezone = dayjs.tz.guess();
        return dayjs(time).tz(userTimezone).format(format);
    } catch (error) {
        console.error('Time formatting error:', error);
        return '';
    }
};

export default dayjs;
