import { memo, useMemo, useState } from 'react';
import Image from 'next/image';
import PhoneActive from '@/assets/logo/phone-active.png';
import PhoneInActive from '@/assets/logo/phone-inactive.png';
import LLMActive from '@/assets/logo/llm-active.png';
import LLMInActive from '@/assets/logo/llm-inactive.png';
import ASRView from './ASRView';
import LLMView from './LLMView';
import { SESSION_TYPE } from './type';
import { useAppStore } from '@/stores/app';
import { useShallow } from 'zustand/react/shallow';
import { Message } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';

const DebugView = () => {
    const { t } = useTranslation();

    const { appDetail } = useAppStore(
        useShallow((state) => ({
            appDetail: state.appDetail,
        }))
    );
    // 运行类型
    const [runType, setRunType] = useState(SESSION_TYPE.ASR);

    const handleChangeRunType = (val: SESSION_TYPE) => {
        if (val === SESSION_TYPE.LLM) {
            Message.info(t('app.notOpen'));
            return;
        }
        setRunType(val);
    };

    const isASR = useMemo(() => {
        return runType === SESSION_TYPE.ASR;
    }, [runType]);

    const isLLM = useMemo(() => {
        return runType === SESSION_TYPE.LLM;
    }, [runType]);

    return (
        <div className="w-full h-full">
            {/* <div className="inline-flex w-[265px] h-[40px] p-1 items-start  rounded-xl bg-[#F7FBFA] gap-2">
                <div
                    className={`w-[129px] h-[32px] flex items-center justify-center ${isASR ? `bg-white shadow-sm rounded-lg` : `bg-[#F7FBFA]`}`}
                    onClick={() => handleChangeRunType(SESSION_TYPE.ASR)}
                >
                    <Image src={isASR ? PhoneActive : PhoneInActive} alt="logo" className=" rounded-md w-4 h-4 mr-2" />
                    <span className={`text-base ${isASR ? 'font-medium' : 'font-normal'}`}>Test Audio</span>
                </div>
                <div className={`w-[129px] h-[32px] flex items-center justify-center ${isLLM? `bg-white shadow-sm rounded-lg`: `bg-[#F7FBFA]`}`} onClick={()=>handleChangeRunType(SESSION_TYPE.LLM)}>
                    <Image src={isLLM?LLMActive:LLMInActive} alt="logo"  className=" rounded-md w-4 h-4 mr-2" />
                    <span className={`text-base ${isLLM?'font-medium':'font-normal'}`}>Test LLM</span>
                </div>
            </div> */}
            <div className="h-full">
                {isASR && <ASRView appDetail={appDetail} bubbleListStyle={{ height: 'calc(100vh - 156px - 116px - 16px)' }} />}
                {isLLM && <LLMView appDetail={appDetail} />}
            </div>
        </div>
    );
};

export default memo(DebugView);
