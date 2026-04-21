'use client';
import type { FC } from 'react';
import React from 'react';
import style from './style.module.css';

export type ILoadingAnimProps = {
    type: 'text' | 'avatar';
};

const LoadingAnim: FC<ILoadingAnimProps> = ({ type }) => {
    return <div className={`${style['dot-flashing']} ${style[type]}`}></div>;
};
export default React.memo(LoadingAnim);
