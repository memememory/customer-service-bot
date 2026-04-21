'use client';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconPlus } from '@arco-design/web-react/icon';
import { useChatWithListContext } from '../Context';
import List from './ConversationList';
import AppIcon from '@/app/components/Widget/Icons/AppIcon';
import { Button, Modal } from '@arco-design/web-react';
import { Edit05 } from '@/app/components/base/icons/src/vender/line/general';
import type { ConversationItem } from '@/types/share';
import RenameModal from '@/app/components/Chat/ChatWithList/Sidebar/RenameModal';

const Sidebar = () => {
    const { t } = useTranslation();
    const {
        appData,
        pinnedConversationList,
        conversationList,
        handleNewConversation,
        currentConversationId,
        handleChangeConversation,
        handlePinConversation,
        handleUnpinConversation,
        renameConversationLoading,
        handleRenameConversation,
        handleDeleteConversation,
        isMobile,
    } = useChatWithListContext();
    const [showRename, setShowRename] = useState<ConversationItem | null>(null);

    const handleOperate = useCallback(
        (type: string, item: ConversationItem) => {
            if (type === 'pin') handlePinConversation(item.conversation_id);

            if (type === 'unpin') handleUnpinConversation(item.conversation_id);

            if (type === 'delete') {
                Modal.confirm({
                    title: t('share.chat.deleteConversation.title'),
                    content: t('share.chat.deleteConversation.content'),
                    okButtonProps: { status: 'danger' },
                    onOk: () => {
                        return handleDeleteConversation(item.conversation_id);
                    },
                });
            }

            if (type === 'rename') setShowRename(item);
        },
        [handlePinConversation, handleUnpinConversation, handleDeleteConversation, t]
    );

    const handleCancelRename = useCallback(() => {
        setShowRename(null);
    }, []);

    const handleRename = useCallback(
        (newName: string) => {
            if (showRename) handleRenameConversation(showRename.conversation_id, newName, { onSuccess: handleCancelRename });
        },
        [showRename, handleRenameConversation, handleCancelRename]
    );

    return (
        <div className="shrink-0 h-full flex flex-col w-[240px] border-r border-r-gray-100">
            {!isMobile && (
                <div className="shrink-0 flex p-4">
                    <AppIcon
                        className="mr-3"
                        size="small"
                        iconType={appData?.site.icon_type}
                        icon={appData?.site.icon}
                        background={appData?.site.icon_background}
                        imageUrl={appData?.site.icon_url}
                    />
                    <div className="py-1 text-base font-semibold text-gray-800">{appData?.site.title}</div>
                </div>
            )}
            <div className="shrink-0 p-4">
                <Button type="primary" long onClick={handleNewConversation} icon={<IconPlus className="inline-block w-4 h-4" />}>
                    {t('share.chat.newChat')}
                </Button>
            </div>
            <div className="grow px-4 py-2 overflow-y-auto">
                {!!pinnedConversationList.length && (
                    <div className="mb-4">
                        <List
                            isPin
                            title={t('share.chat.pinnedTitle') || ''}
                            list={pinnedConversationList}
                            onChangeConversation={handleChangeConversation}
                            onOperate={handleOperate}
                            currentConversationId={currentConversationId}
                        />
                    </div>
                )}
                {!!conversationList.length && (
                    <List
                        title={(pinnedConversationList.length && t('share.chat.unpinnedTitle')) || ''}
                        list={conversationList}
                        onChangeConversation={handleChangeConversation}
                        onOperate={handleOperate}
                        currentConversationId={currentConversationId}
                    />
                )}
            </div>
            <div className="px-4 pb-4 text-xs text-gray-400">
                © {appData?.site.copyright || appData?.site.title} {new Date().getFullYear()}
            </div>
            {showRename && (
                <RenameModal
                    isShow
                    onClose={handleCancelRename}
                    saveLoading={renameConversationLoading}
                    name={showRename?.name || ''}
                    onSave={handleRename}
                />
            )}
        </div>
    );
};

export default Sidebar;
