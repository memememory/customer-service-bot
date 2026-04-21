import { Progress, Tooltip } from '@arco-design/web-react';
import type { RecallTestRecord } from '@/types/datasets';
import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';

import IconTarget from '@/assets/icons/target.svg';

import './style.css';

type RecallSectionCardProps = {
    record: RecallTestRecord;
    answer?: string;
    content: string;
};

const RecallSectionCard = ({ record, answer, content }: RecallSectionCardProps) => {
    const fileName = `${record.name}.${record.ext}`;

    const renderContent = () => {
        if (answer) {
            return (
                <>
                    <div className="flex mb-2">
                        <div className="mr-2 text-sm font-semibold text-gray-400">Q</div>
                        <div className="text-sm">{content}</div>
                    </div>
                    <div className="flex">
                        <div className="mr-2 text-sm font-semibold text-gray-400">A</div>
                        <div className="text-sm">{answer}</div>
                    </div>
                </>
            );
        }
        return content;
    };

    return (
        <div className="grow px-4 pt-4 pb-3 rounded bg-gray-75">
            <div className="flex items-center">
                <IconTarget className="mr-2 w-3.5 h-3.5 fill-gray-550" />
                <Progress className="recall-progress" percent={record.score * 100} color="#307AF3" formatText={() => record.score?.toFixed(2)} />
            </div>
            <div className="h-[135px] py-3 text-sm leading-6 text-gray-850 overflow-hidden text-ellipsis">
                <Tooltip content={renderContent()}>{renderContent()}</Tooltip>
            </div>
            <div className="flex items-center pt-2 mt-1 border-t border-gray-200">
                <TypeIcon type={record.ext} size="sm" />
                <div className="ml-1 grow truncate" title={fileName}>
                    {fileName}
                </div>
            </div>
        </div>
    );
};

export default RecallSectionCard;
