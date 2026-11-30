import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/ui/Select';
import { AUTH_FILE_ICONS, getTypeLabel } from '../constants';

export function AccountIconSelect({
  value,
  disabled,
  onChange,
}: {
  value?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="form-group">
      <label htmlFor={id}>{t('daily_port.icon')}</label>
      <Select
        id={id}
        value={value ?? ''}
        options={[
          { value: '', label: t('daily_port.automatic') },
          ...Object.keys(AUTH_FILE_ICONS).map((key) => ({
            value: key,
            label: getTypeLabel(t, key),
          })),
        ]}
        ariaLabel={t('daily_port.icon')}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
