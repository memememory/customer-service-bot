import React from 'react';
import type { FC } from 'react';
import type { Metadata } from 'next';
import { AppContextProvider } from '@/context/AppContext';
export const metadata: Metadata = {
    title: 'Customer Service',
};

const Layout: FC<{
    children: React.ReactNode;
}> = ({ children }) => {
    return (
        // <AppContextProvider>
        <div className="w-full h-full">{children}</div>
        // </AppContextProvider>
    );
};

export default Layout;
