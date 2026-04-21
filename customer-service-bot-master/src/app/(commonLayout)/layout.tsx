import React from 'react';
import { AppContextProvider } from '@/context/AppContext';
import { LayoutContextProvider } from '@/app/components/CommonLayout';
import { EventEmitterContextProvider } from '@/context/EventEmitter';
import { ModalContextProvider } from '@/context/ModalContext';
import { ProviderContextProvider } from '@/context/ProviderContext';
import type { ReactNode } from 'react';

const MainLayout = ({ children }: { children: ReactNode }) => {
    console.log('--------------------MainLayout------------------------');

    // const childrenWithProps = React.Children.map(children, child => {
    //     return React.cloneElement(child, { test: 'test' })
    // })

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
