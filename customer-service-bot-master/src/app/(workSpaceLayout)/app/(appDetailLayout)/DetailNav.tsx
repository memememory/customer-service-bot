'use client';

import { useEffect, useState, memo, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { IconFile, IconRobot, IconSettings } from '@arco-design/web-react/icon';
import Navbar from '@/app/components/Widget/NavbarLink';

const DetailNav = ({ onChange, navigation }: { onChange?: (val: string) => void, navigation:Array<{
    name: string
    href: string
    value: string
  }> }) => {
    const { t } = useTranslation();
    const onChangeNav = useCallback((val: string) => {
        onChange?.(val);
    },[onChange]) ;

    return (
        <div className="flex justify-center pb-4">
            <Navbar onChange={onChangeNav} options={navigation} />
        </div>
    );
};

export default memo(DetailNav);
