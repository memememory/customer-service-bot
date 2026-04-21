'use client'
import type { FC } from 'react'
import React from 'react'
import GroupHeader from '@/app/components/App/Configuration/common/GroupHeader';

export type IFeatureGroupProps = {
    title: string
    description?: string
    children: React.ReactNode
}

const FeatureGroup: FC<IFeatureGroupProps> = ({
    title,
    description,
    children,
}) => {
    return (
        <div className='mb-6'>
            <div className='mb-2'>
                <GroupHeader name={title} />
                {description && (
                    <div className='text-xs font-normal text-gray-500'>{description}</div>
                )}
            </div>
            <div className='space-y-2'>
                {children}
            </div>
        </div>
    )
}
export default React.memo(FeatureGroup)
