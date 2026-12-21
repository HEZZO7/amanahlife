import React, { useEffect, useState } from 'react';
import { DEFAULT_REMINDERS, startPageReminders } from '@/lib/optInReminders';
import { useI18n } from '@/lib/i18n';
import { useUserSettings } from '@/lib/UserSettingsContext';
import { Switch } from '@/components/ui/switch';
import { Bell } from 'lucide-react';

const NOTIFY_KEYS = [
  { key: 'notify_tasks', label: 'settings.notifyTasks' },
  { key: 'notify_finance', label: 'settings.notifyFinance' },
  { key: 'notify_prayer', label: 'settings.notifyPrayer' },
  { key: 'notify_goals', label: 'settings.notifyGoals' },
  { key: 'notify_wellness', label: 'settings.notifyWellness' },
  { key: 'notify_ai', label: 'settings.notifyAI' },
];

function ToggleRow({ label, checked, onCheckedChange, bold, isRTL }) {
  return (
    <div dir="ltr" style={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      padding: '12px 0',
      borderBottom: '1px solid var(--mizan-border)',
      gap: '12px',
    }}>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
      <span style={{
        flex: 1,
        fontSize: '15px',
        fontWeight: bold ? '600' : '500',
        color: bold ? 'var(--mizan-text)' : 'var(--mizan-text-secondary)',
        textAlign: isRTL ? 'right' : 'left',
      }}>
        {label}
      </span>
    </div>
  );
}

export default function NotificationsSection() {
  const { t, language, isRTL } = useI18n();
  const { settings, updateSettings } = useUserSettings();
  const [reminders, setReminders] = useState(() => {
    try { return { ...DEFAULT_REMINDERS, ...JSON.parse(localStorage.getItem('amanahlife_reminders_v1') || '{}') }; }
    catch { return { ...DEFAULT_REMINDERS }; }
  });
  const [permission, setPermission] = useState(() => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  useEffect(() => { localStorage.setItem('amanahlife_reminders_v1', JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => startPageReminders(() => reminders, () => ({ language, completedCount: 0 })), [reminders, language]);
  const changeReminder = (key, value) => setReminders(p => ({ ...p, [key]: value }));
  const enableReminders = async () => {
    if (typeof Notification === 'undefined') { setPermission('unsupported'); return; }
    const next = await Notification.requestPermission();
    setPermission(next);
    if (next === 'granted') changeReminder('enabled', true);
  };
  return (
    <div style={{ width: '100%' }}>
      <h2 className="text-lg font-semibold mizan-section-header" style={{ color: 'var(--mizan-text)', marginBottom: '8px' }}>
        {t('settings.notifications')}
      </h2>

      <ToggleRow
        label={t('settings.notifyAll')}
        checked={settings?.notifications_enabled ?? true}
        onCheckedChange={(val) => updateSettings({ notifications_enabled: val })}
        bold
        isRTL={isRTL}
      />

      {(settings?.notifications_enabled !== false) && NOTIFY_KEYS.map(({ key, label }) => (
        <ToggleRow
          key={key}
          label={t(label)}
          checked={settings?.[key] ?? true}
          onCheckedChange={(val) => updateSettings({ [key]: val })}
          isRTL={isRTL}
        />
      ))}

      <div className="mt-4 rounded-xl p-4 space-y-3" style={{ background: 'var(--mizan-elevated)', border: '1px solid var(--mizan-border)' }}>
        <p className="font-semibold">{language === 'ar' ? 'تذكيرات أمانة لايف الاختيارية' : 'Optional AmanahLife reminders'}</p>
        <p className="text-xs" style={{ color: 'var(--mizan-text-secondary)' }}>{language === 'ar' ? 'إشعارات المتصفح تعمل أثناء فتح التطبيق فقط؛ الدفع في الخلفية غير مفعل.' : 'Browser reminders work while the app is open; background push is not enabled.'}</p>
        {reminders.enabled
          ? <button className="px-3 py-2 rounded-lg" onClick={() => changeReminder('enabled', false)}>{language === 'ar' ? 'إيقاف التذكيرات' : 'Disable reminders'}</button>
          : <button className="px-3 py-2 rounded-lg" onClick={enableReminders}>{language === 'ar' ? 'تفعيل التذكيرات بإذني' : 'Enable reminders with permission'}</button>}
        <p className="text-xs">{language === 'ar' ? 'إذن الإشعارات:' : 'Notification permission:'} {permission}</p>
        {[
          ['adhkarMorning', 'أذكار الصباح', 'Morning adhkar'],
          ['adhkarEvening', 'أذكار المساء', 'Evening adhkar'],
          ['tasks', 'متابعة المهام', 'Tasks'],
          ['goals', 'متابعة الأهداف', 'Goals'],
          ['achievements', 'الإشادة بالإنجازات', 'Achievements'],
        ].map(([key, ar, en]) => <ToggleRow key={key} label={language === 'ar' ? ar : en} checked={reminders[key]} onCheckedChange={v => changeReminder(key,v)} isRTL={isRTL}/>)}
        {[['morningTime','وقت الصباح','Morning time'],['eveningTime','وقت المساء','Evening time']].map(([key,ar,en]) =>
          <label key={key} className="flex justify-between gap-3 items-center text-sm">{language === 'ar' ? ar : en}<input type="time" value={reminders[key]} onChange={e => changeReminder(key,e.target.value)} aria-label={language === 'ar' ? ar : en}/></label>)}
      </div>
      {/* Task Due Reminder Section */}
      {settings?.notifications_enabled !== false && settings?.notify_tasks !== false && (
        <div className="mt-3 rounded-xl p-4" style={{ background: 'var(--mizan-elevated)', border: '1px solid var(--mizan-border)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4" style={{ color: 'var(--mizan-emerald)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--mizan-text)' }}>
              {t('settings.taskDueReminder')}
            </span>
          </div>
          <ToggleRow
            label={t('settings.taskDueReminderDesc')}
            checked={settings?.task_due_reminder_enabled ?? true}
            onCheckedChange={(val) => updateSettings({ task_due_reminder_enabled: val })}
            isRTL={isRTL}
          />
          {settings?.task_due_reminder_enabled !== false && (
            <div style={{ paddingTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="text-xs" style={{ color: 'var(--mizan-text-secondary)' }}>
                {t('settings.taskReminderTiming')}
              </span>
              <div className="flex gap-2">
                {[
                  { value: '1hour', label: t('settings.reminder1hour') },
                  { value: '1day', label: t('settings.reminder1day') },
                ].map(option => {
                  const isSelected = (settings?.task_due_reminder_timing || '1day') === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => updateSettings({ task_due_reminder_timing: option.value })}
                      className="flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all"
                      style={{
                        background: isSelected ? 'var(--mizan-emerald)' : 'var(--mizan-surface)',
                        color: isSelected ? 'white' : 'var(--mizan-text-secondary)',
                        border: `1px solid ${isSelected ? 'var(--mizan-emerald)' : 'var(--mizan-border)'}`,
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}