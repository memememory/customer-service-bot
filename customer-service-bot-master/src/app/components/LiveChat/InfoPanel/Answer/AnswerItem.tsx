import Markdown from '@/app/components/Widget/Markdown';
import Operation from './Operation';

const AnswerItem = ({ content }: { content: string }) => {
    return (
        <div className="flex pr-11">
            <div className="grow shrink-0 w-8 h-8 mr-2 rounded-full bg-sky-50 overflow-hidden">
                <img src={process.env.NEXT_PUBLIC_PATH + '/images/logo.png'} alt="avatar" width={32} />
            </div>
            <div className="flex flex-col gap-y-2 px-3 ml-auto">
                <Markdown className="text-sm font-normal text-gray-550" content={content} />
                <Operation />
            </div>
        </div>
    );
};

export default AnswerItem;
