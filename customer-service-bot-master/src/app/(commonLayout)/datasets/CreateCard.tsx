'use client';

import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { IconPlus, IconArrowRight } from '@arco-design/web-react/icon';

const CreateCard = forwardRef<HTMLAnchorElement>((props, ref) => {
    const { t } = useTranslation();
    return (
        <Link
            ref={ref}
            className="group flex flex-col col-span-1 min-h-[174px] border rounded bg-slate-100 hover:bg-white hover:shadow-md transition-all duration-300 ease-in-out cursor-pointer"
            href="/datasets/create"
        >
            <div className="flex items-center shrink-0 px-6 pt-4 pb-2">
                <div className="w-10 h-10 flex items-center justify-center border-[0.5px] border-dashed rounded border-neutral-350 bg-white">
                    <IconPlus className="w-4 h-4 text-gray-500" />
                </div>
                <div className="ml-3 text font-medium leading-5 text-neutral-850 group-hover:text-primary-600">
                    {t('dataset.createDataset')}
                </div>
            </div>
            <div className="mb-1 px-6 text-xs leading-normal text-gray-550 line-clamp-4">
                {t('dataset.createDatasetIntro')}
            </div>
            <div className="mt-auto border-t px-4 py-2 text-xs">
                <div className="px-2 py-2 text-gray-550 rounded hover:bg-gray-75 transition-all duration-300 ease-in-out">
                    {t('dataset.connectDataset')}
                    <IconArrowRight className="ml-2" />
                </div>
            </div>
        </Link>
    );
});

CreateCard.displayName = 'CreateCard';

export default CreateCard;
