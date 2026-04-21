'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TimePicker, Form } from '@arco-design/web-react';

const FormItem = Form.Item;
const TabPane = Tabs.TabPane;

interface TimeSlotEditorProps {
    form: any;
}

const WEEKDAYS = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
];

const WEEKDAY_LABELS: Record<string, string> = {
    monday: '周一',
    tuesday: '周二',
    wednesday: '周三',
    thursday: '周四',
    friday: '周五',
    saturday: '周六',
    sunday: '周日',
};

const TimeSlotEditor = ({ form }: TimeSlotEditorProps) => {
    const { t } = useTranslation();
    const [mode, setMode] = useState<'natural' | 'workday'>('natural');

    return (
        <Tabs activeTab={mode} onChange={(key) => setMode(key as 'natural' | 'workday')}>
            {/* 自然日模式 */}
            <TabPane key="natural" title={t('callCenter.form.naturalDay')}>
                <div className="space-y-3">
                    {WEEKDAYS.map((day) => (
                        <div key={day} className="flex items-center gap-3">
                            <span className="w-12 text-sm text-gray-600 shrink-0">
                                {WEEKDAY_LABELS[day]}
                            </span>
                            <FormItem
                                field={`call_time_natural.${day}.start_time`}
                                noStyle
                            >
                                <TimePicker
                                    format="HH:mm"
                                    placeholder="开始时间"
                                    style={{ width: 120 }}
                                />
                            </FormItem>
                            <span className="text-gray-400">-</span>
                            <FormItem
                                field={`call_time_natural.${day}.end_time`}
                                noStyle
                            >
                                <TimePicker
                                    format="HH:mm"
                                    placeholder="结束时间"
                                    style={{ width: 120 }}
                                />
                            </FormItem>
                        </div>
                    ))}
                </div>
            </TabPane>

            {/* 工作日/非工作日模式 */}
            <TabPane key="workday" title={t('callCenter.form.workday')}>
                <div className="space-y-3">
                    {/* 工作日 */}
                    <div className="flex items-center gap-3">
                        <span className="w-16 text-sm text-gray-600 shrink-0">
                            {t('callCenter.form.workdayLabel')}
                        </span>
                        <FormItem field="call_time_workday.workday.start_time" noStyle>
                            <TimePicker
                                format="HH:mm"
                                placeholder="开始时间"
                                style={{ width: 120 }}
                            />
                        </FormItem>
                        <span className="text-gray-400">-</span>
                        <FormItem field="call_time_workday.workday.end_time" noStyle>
                            <TimePicker
                                format="HH:mm"
                                placeholder="结束时间"
                                style={{ width: 120 }}
                            />
                        </FormItem>
                    </div>
                    {/* 节假日 */}
                    <div className="flex items-center gap-3">
                        <span className="w-16 text-sm text-gray-600 shrink-0">
                            {t('callCenter.form.holidayLabel')}
                        </span>
                        <FormItem field="call_time_workday.holiday.start_time" noStyle>
                            <TimePicker
                                format="HH:mm"
                                placeholder="开始时间"
                                style={{ width: 120 }}
                            />
                        </FormItem>
                        <span className="text-gray-400">-</span>
                        <FormItem field="call_time_workday.holiday.end_time" noStyle>
                            <TimePicker
                                format="HH:mm"
                                placeholder="结束时间"
                                style={{ width: 120 }}
                            />
                        </FormItem>
                    </div>
                </div>
            </TabPane>
        </Tabs>
    );
};

export default TimeSlotEditor;
