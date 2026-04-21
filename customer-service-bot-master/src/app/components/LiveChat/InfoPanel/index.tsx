'use client';
import { useState, useCallback, useEffect } from 'react';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import ProfilePanel from './ProfilePanel';
import CopilotPanel from './CopilotPanel';
import IconFold from '@/app/components/LiveChat/Icons/fold.svg';

interface TabItem {
    id: string;
    label: string;
    content: React.ReactNode;
}

const tabs: TabItem[] = [
    {
        id: 'info',
        label: 'Information',
        content: <ProfilePanel />,
    },
    {
        id: 'copilot',
        label: 'AI Copilot',
        content: <CopilotPanel />,
    },
];

const TAB_GAP = 24; // 标签间距常量

const InfoPanel = () => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [tabRefs] = useState<Array<HTMLElement | null>>([]);
    const [indicatorStyle, setIndicatorStyle] = useState({
        width: '0px',
        transform: 'translateX(0px)',
    });

    const getSelectedTabWidth = useCallback((index: number) => tabRefs[index]?.offsetWidth || 0, [tabRefs]);

    const getSelectedTabOffset = useCallback(
        (index: number) => {
            let offset = 0;
            for (let i = 0; i < index; i++) {
                offset += (tabRefs[i]?.offsetWidth || 0) + TAB_GAP;
            }
            return offset;
        },
        [tabRefs]
    );

    useEffect(() => {
        const width = getSelectedTabWidth(selectedIndex);
        const offset = getSelectedTabOffset(selectedIndex);
        setIndicatorStyle({
            width: `${width}px`,
            transform: `translateX(${offset}px)`,
        });
    }, [selectedIndex, getSelectedTabWidth, getSelectedTabOffset]);

    const handleTabChange = (index: number) => {
        setSelectedIndex(index);
    };

    return (
        <div className="ml-auto min-w-[400px] w-2/6 border-l border-l-gray-200">
            <TabGroup className="flex flex-col h-full" as="div" selectedIndex={selectedIndex} onChange={handleTabChange}>
                <TabList className="relative flex h-[66px] px-6 pt-[18px] border-b border-gray-200">
                    <div className="relative flex items-end gap-x-6">
                        {tabs.map((tab, index) => (
                            <Tab
                                key={tab.id}
                                className="relative pb-4 data-[selected]:text-primary-600"
                                ref={(el: HTMLElement | null) => {
                                    tabRefs[index] = el;
                                }}
                            >
                                {tab.label}
                            </Tab>
                        ))}
                        <div
                            className="absolute bottom-0 h-[3px] rounded-t-[2px] bg-primary-600 transition-all duration-300 ease-in-out"
                            style={indicatorStyle}
                        />
                    </div>
                    {/* <div className="ml-auto flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                        <IconFold />
                    </div> */}
                </TabList>
                <TabPanels className="flex-1 flex flex-col min-h-0">
                    {tabs.map((tab) => (
                        <TabPanel key={tab.id} className="grow flex flex-col min-h-0">
                            {tab.content}
                        </TabPanel>
                    ))}
                </TabPanels>
            </TabGroup>
        </div>
    );
};

export default InfoPanel;
