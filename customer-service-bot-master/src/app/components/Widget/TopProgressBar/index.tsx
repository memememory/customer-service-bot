'use client';

import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';

const TopProgressBar = () => {
    return (
        <>
            <ProgressBar height="2px" color="#0E5BFF" options={{ showSpinner: false }} shallowRouting />
        </>
    );
};

export default TopProgressBar;
