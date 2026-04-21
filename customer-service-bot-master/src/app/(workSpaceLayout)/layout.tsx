import React from 'react';
import { AppContextProvider } from '@/context/AppContext';
import { LayoutContextProvider } from '@/app/components/WorkSpaceLayout';
import { EventEmitterContextProvider } from '@/context/EventEmitter';
import { ModalContextProvider } from '@/context/ModalContext';
import { ProviderContextProvider } from '@/context/ProviderContext';
import type { ReactNode } from 'react';

const MainLayout = ({ children }: { children: ReactNode }) => {
    console.log('--------------------MainLayout------------------------');

    return (
        <>
            <AppContextProvider>
                <EventEmitterContextProvider>
                    <ProviderContextProvider>
                        <ModalContextProvider>
                            <LayoutContextProvider>{children}</LayoutContextProvider>
                        </ModalContextProvider>
                    </ProviderContextProvider>
                </EventEmitterContextProvider>
            </AppContextProvider>
        </>
    );
};

export default MainLayout;
