import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Message } from "@arco-design/web-react";
import { renameFile } from '@/services/file';
import { FileInfoResponse, FileBaseInfo } from '@/types/file';

export const useFileRename = () => {
    const { t } = useTranslation();

    const [renameVisiable, setRenameVisiable] = useState(false);
    const [currentFile, setCurrentFile] = useState<FileBaseInfo>(null);

    const onClickRename = (file: FileBaseInfo) => {
        setCurrentFile(file);
        setRenameVisiable(true);
    }

    const submitRename = (newName: string, callback?: () => void) => {
        renameFile(currentFile.file_id, newName).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            setRenameVisiable(false);
            callback && callback();
        }).catch((err) => {
            Message.error(t('common.updateFailed'));
        });
    };

    return {
        renameVisiable,
        setRenameVisiable,
        currentFile,
        setCurrentFile,
        onClickRename,
        submitRename,
    }
}