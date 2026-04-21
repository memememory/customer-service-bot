'use client';

import { Popover, Checkbox } from '@arco-design/web-react';
import { IconSettings } from '@arco-design/web-react/icon';
import { useTranslation } from 'react-i18next';

interface ColumnOption {
    key: string;
    label: string;
}

interface ColumnSettingsProps {
    columns: ColumnOption[];
    visibleKeys: string[];
    onChange: (keys: string[]) => void;
}

const ColumnSettings = ({ columns, visibleKeys, onChange }: ColumnSettingsProps) => {
    const { t } = useTranslation();

    const content = (
        <div className="p-2 max-h-[300px] overflow-y-auto">
            <div className="text-xs text-gray-500 mb-2">{t('callCenter.callRecord.columnSettings')}</div>
            {columns.map((col) => (
                <div key={col.key} className="py-1">
                    <Checkbox
                        checked={visibleKeys.includes(col.key)}
                        onChange={(checked) => {
                            if (checked) {
                                onChange([...visibleKeys, col.key]);
                            } else {
                                onChange(visibleKeys.filter((k) => k !== col.key));
                            }
                        }}
                    >
                        {col.label}
                    </Checkbox>
                </div>
            ))}
        </div>
    );

    return (
        <Popover content={content} trigger="click" position="br">
            <IconSettings className="text-gray-500 cursor-pointer hover:text-primary-600 text-lg" />
        </Popover>
    );
};

export default ColumnSettings;
