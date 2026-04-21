'use client';
import Image from 'next/image';
import type { FC } from 'react';
import classNames from '@/utils/classnames';
import { useSelector } from '@/context/AppContext';
import logoSiteLight from '@/assets/logo/logo-site.png';
import logoSiteDark from '@/assets/logo/logo-site-dark.png';

type LogoSiteProps = {
    className?: string;
};

const LogoSite: FC<LogoSiteProps> = ({ className }) => {
    const { theme } = useSelector((s) => {
        return {
            theme: s.theme,
        };
    });

    const src = theme === 'light' ? logoSiteLight : logoSiteDark;
    return <Image src={src} className={classNames('block w-auto', className)} width={20} height={20} alt="logo" />;
};

export default LogoSite;
