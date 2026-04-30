'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, Button, Form, Input } from '@arco-design/web-react';

const FormItem = Form.Item;
const TabPane = Tabs.TabPane;

interface TimeSlotEditorProps {
    form: any;
}

const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const WEEKDAY_LABELS: Record<string, string> = {
    monday: '周一', tuesday: '周二', wednesday: '周三', thursday: '周四',
    friday: '周五', saturday: '周六', sunday: '周日',
};
const TOTAL_HOURS = 24;

const PRESETS = [
    { label: '早九晚六', start: 9, end: 18 },
    { label: '早八晚五', start: 8, end: 17 },
    { label: '早十晚七', start: 10, end: 19 },
    { label: '全天', start: 0, end: 24 },
];

const formatHour = (h: number) => {
    const hh = Math.floor(h);
    const mm = Math.round((h % 1) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

const parseTimeStr = (s: string): number => {
    if (!s) return 0;
    const parts = s.split(':').map(Number);
    return (parts[0] || 0) + (parts[1] || 0) / 60;
};

type TimeRange = { start: number; end: number };

/** 单行甘特图 */
function GanttRow({ label, value, onChange }: {
    label: string;
    value: TimeRange;
    onChange: (v: TimeRange) => void;
}) {
    const barRef = useRef<HTMLDivElement>(null);
    const [editing, setEditing] = useState(false);
    const [editStart, setEditStart] = useState('');
    const [editEnd, setEditEnd] = useState('');

    const hourToPercent = (h: number) => (h / TOTAL_HOURS) * 100;

    const getMouseHour = useCallback((clientX: number) => {
        if (!barRef.current) return 0;
        const rect = barRef.current.getBoundingClientRect();
        const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        return Math.max(0, Math.min(TOTAL_HOURS, Math.round((pct / 100) * TOTAL_HOURS * 2) / 2));
    }, []);

    const handleMouseDown = (e: React.MouseEvent, type: 'start' | 'end' | 'move') => {
        e.preventDefault();
        e.stopPropagation();
        const initStart = value.start;
        const initEnd = value.end;
        const initHour = getMouseHour(e.clientX);

        const handleMouseMove = (ev: MouseEvent) => {
            const hour = getMouseHour(ev.clientX);
            if (type === 'start') {
                onChange({ start: Math.min(hour, initEnd - 0.5), end: initEnd });
            } else if (type === 'end') {
                onChange({ start: initStart, end: Math.max(hour, initStart + 0.5) });
            } else {
                const delta = hour - initHour;
                const duration = initEnd - initStart;
                const newStart = Math.max(0, Math.min(TOTAL_HOURS - duration, initStart + delta));
                onChange({ start: newStart, end: newStart + duration });
            }
        };
        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    const handleBarClick = (e: React.MouseEvent) => {
        if (value.start === 0 && value.end === 0) {
            const hour = getMouseHour(e.clientX);
            onChange({ start: Math.max(0, hour - 4.5), end: Math.min(TOTAL_HOURS, hour + 4.5) });
        }
    };

    const handleDoubleClick = () => {
        setEditStart(formatHour(value.start));
        setEditEnd(formatHour(value.end));
        setEditing(true);
    };

    const handleEditConfirm = () => {
        const s = parseTimeStr(editStart);
        const e = parseTimeStr(editEnd);
        if (e > s) onChange({ start: s, end: e });
        setEditing(false);
    };

    const hasValue = value.start !== value.end;

    return (
        <div className="flex items-center gap-2 mb-2">
            <span className="w-10 text-xs text-gray-600 shrink-0 text-right">{label}</span>
            <div ref={barRef} className="relative flex-1 h-8 bg-gray-100 rounded cursor-pointer select-none"
                onClick={handleBarClick}>
                {[0, 3, 6, 9, 12, 15, 18, 21].map(h => (
                    <div key={h} className="absolute top-0 h-full border-l border-gray-200" style={{ left: `${hourToPercent(h)}%` }}>
                        <span className="absolute -top-4 -translate-x-1/2 text-[10px] text-gray-400">{h}</span>
                    </div>
                ))}
                {hasValue && (
                    <div className="absolute top-1 bottom-1 bg-blue-400 rounded opacity-80 flex items-center justify-center text-white text-[10px] cursor-move"
                        style={{ left: `${hourToPercent(value.start)}%`, width: `${hourToPercent(value.end - value.start)}%`, minWidth: 20 }}
                        onMouseDown={(e) => handleMouseDown(e, 'move')}
                        onDoubleClick={handleDoubleClick}>
                        {formatHour(value.start)}-{formatHour(value.end)}
                        <div className="absolute left-0 top-0 bottom-0 w-2 cursor-w-resize hover:bg-blue-600 rounded-l"
                            onMouseDown={(e) => handleMouseDown(e, 'start')} />
                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-e-resize hover:bg-blue-600 rounded-r"
                            onMouseDown={(e) => handleMouseDown(e, 'end')} />
                    </div>
                )}
            </div>
            {editing && (
                <div className="flex items-center gap-1">
                    <Input size="small" style={{ width: 60 }} value={editStart} onChange={setEditStart} placeholder="09:00" />
                    <span>-</span>
                    <Input size="small" style={{ width: 60 }} value={editEnd} onChange={setEditEnd} placeholder="18:00" />
                    <Button size="mini" type="primary" onClick={handleEditConfirm}>✓</Button>
                    <Button size="mini" onClick={() => setEditing(false)}>✕</Button>
                </div>
            )}
        </div>
    );
}

const TimeSlotEditor = ({ form }: TimeSlotEditorProps) => {
    const { t } = useTranslation();
    const [mode, setMode] = useState<'natural' | 'workday'>('natural');

    // 用本地 state 驱动即时渲染
    const [naturalTimes, setNaturalTimes] = useState<Record<string, TimeRange>>(() => {
        const init: Record<string, TimeRange> = {};
        WEEKDAYS.forEach(d => { init[d] = { start: 0, end: 0 }; });
        return init;
    });
    const [workdayTime, setWorkdayTime] = useState<TimeRange>({ start: 0, end: 0 });
    const [holidayTime, setHolidayTime] = useState<TimeRange>({ start: 0, end: 0 });

    // 从 form 初始化（编辑回显）— 监听 form 变化
    useEffect(() => {
        const checkForm = () => {
            const natural = form.getFieldValue('call_time_natural');
            if (natural) {
                const updated: Record<string, TimeRange> = {};
                let hasData = false;
                WEEKDAYS.forEach(d => {
                    const v = natural[d];
                    if (v?.start_time) {
                        updated[d] = { start: parseTimeStr(v.start_time), end: parseTimeStr(v.end_time) };
                        hasData = true;
                    } else {
                        updated[d] = { start: 0, end: 0 };
                    }
                });
                if (hasData) setNaturalTimes(updated);
            }
            const wd = form.getFieldValue('call_time_workday');
            if (wd?.workday?.start_time) setWorkdayTime({ start: parseTimeStr(wd.workday.start_time), end: parseTimeStr(wd.workday.end_time) });
            if (wd?.holiday?.start_time) setHolidayTime({ start: parseTimeStr(wd.holiday.start_time), end: parseTimeStr(wd.holiday.end_time) });
        };
        // 立即检查一次
        checkForm();
        // 延迟再检查（等 setFieldsValue 异步完成）
        const timer = setTimeout(checkForm, 500);
        return () => clearTimeout(timer);
    }, [form]);

    // 同步 state → form
    const syncNatural = (day: string, val: TimeRange) => {
        setNaturalTimes(prev => ({ ...prev, [day]: val }));
        form.setFieldValue(`call_time_natural.${day}.start_time`, formatHour(val.start));
        form.setFieldValue(`call_time_natural.${day}.end_time`, formatHour(val.end));
    };

    const syncWorkday = (val: TimeRange) => {
        setWorkdayTime(val);
        form.setFieldValue('call_time_workday.workday.start_time', formatHour(val.start));
        form.setFieldValue('call_time_workday.workday.end_time', formatHour(val.end));
    };

    const syncHoliday = (val: TimeRange) => {
        setHolidayTime(val);
        form.setFieldValue('call_time_workday.holiday.start_time', formatHour(val.start));
        form.setFieldValue('call_time_workday.holiday.end_time', formatHour(val.end));
    };

    const applyPresetNatural = (preset: { start: number; end: number }) => {
        const updated: Record<string, TimeRange> = {};
        WEEKDAYS.forEach(d => {
            updated[d] = { start: preset.start, end: preset.end };
            form.setFieldValue(`call_time_natural.${d}.start_time`, formatHour(preset.start));
            form.setFieldValue(`call_time_natural.${d}.end_time`, formatHour(preset.end));
        });
        setNaturalTimes(updated);
    };

    const applyPresetWorkday = (preset: { start: number; end: number }) => {
        syncWorkday({ start: preset.start, end: preset.end });
        syncHoliday({ start: preset.start, end: preset.end });
    };

    return (
        <Tabs activeTab={mode} onChange={(key) => setMode(key as 'natural' | 'workday')}>
            <TabPane key="natural" title={t('callCenter.form.naturalDay')}>
                <div className="flex items-center gap-2 mb-3">
                    {PRESETS.map(p => (
                        <Button key={p.label} size="small" type="outline" onClick={() => applyPresetNatural(p)}>{p.label}</Button>
                    ))}
                </div>
                <div className="pt-5">
                    {WEEKDAYS.map(day => (
                        <div key={day}>
                            <FormItem field={`call_time_natural.${day}.start_time`} noStyle><input type="hidden" /></FormItem>
                            <FormItem field={`call_time_natural.${day}.end_time`} noStyle><input type="hidden" /></FormItem>
                            <GanttRow label={WEEKDAY_LABELS[day]} value={naturalTimes[day]} onChange={(v) => syncNatural(day, v)} />
                        </div>
                    ))}
                </div>
            </TabPane>

            <TabPane key="workday" title={t('callCenter.form.workday')}>
                <div className="flex items-center gap-2 mb-3">
                    {PRESETS.map(p => (
                        <Button key={p.label} size="small" type="outline" onClick={() => applyPresetWorkday(p)}>{p.label}</Button>
                    ))}
                </div>
                <div className="pt-5">
                    <FormItem field="call_time_workday.workday.start_time" noStyle><input type="hidden" /></FormItem>
                    <FormItem field="call_time_workday.workday.end_time" noStyle><input type="hidden" /></FormItem>
                    <GanttRow label={t('callCenter.form.workdayLabel')} value={workdayTime} onChange={syncWorkday} />
                    <FormItem field="call_time_workday.holiday.start_time" noStyle><input type="hidden" /></FormItem>
                    <FormItem field="call_time_workday.holiday.end_time" noStyle><input type="hidden" /></FormItem>
                    <GanttRow label={t('callCenter.form.holidayLabel')} value={holidayTime} onChange={syncHoliday} />
                </div>
            </TabPane>
        </Tabs>
    );
};

export default TimeSlotEditor;
