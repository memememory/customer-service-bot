'use client';

import LoginForm from './LoginForm';
import LogoASR from '@/assets/logo/logo-asr.png';
import LogoAgent from '@/assets/logo/logo-agent.png';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';
import style from './style/index.module.css';

const NORMAL = 'NORMAL';
const ASR = 'ASR';

const Container = () => {
    const searchParams = useSearchParams();
    const [pageType, setPageType] = useState(NORMAL);
    const { t } = useTranslation();

    const PAGE_TITLE = {
        NORMAL: t('user.login.title'),
        ASR: t('user.login.welcomeASR'),
    };
    useEffect(() => {
        if (searchParams.get('originalUrl')) {
            if (searchParams.get('originalUrl').includes('asr')) {
                setPageType(ASR);
            } else {
                setPageType(NORMAL);
            }
        }
    }, []);

    return (
        <div className={style['login-container']}>
            <div className={style['login-content']}>
                <div className={style['login-brand']}>
                    <div className={classNames(style['brand-title'], 'text-primary-500')}>Ørchestra</div>
                    <div className={style['brand-subtitle']}>{pageType === ASR ? t('user.login.welcomeASR') : t('user.login.title')}</div>
                </div>
                <div className={style['login-card']}>
                    <LoginForm title={PAGE_TITLE[pageType]} />
                </div>
            </div>
        </div>
    );
};

export default Container;
