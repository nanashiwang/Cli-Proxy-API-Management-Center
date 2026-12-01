import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { modelsApi } from '@/services/api/models';
import { continueExample, preferredContinueModel } from './continueExample';
import styles from './Blocks.module.scss';

interface Props {
  base: string;
  apiKey: string;
  onCopy: (text: string) => Promise<void>;
}

export function ContinueSetup({ base, apiKey, onCopy }: Props) {
  const { t } = useTranslation();
  const [models, setModels] = useState<string[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [chat, setChat] = useState('');
  const [autocomplete, setAutocomplete] = useState('');

  useEffect(() => {
    let active = true;
    modelsApi.fetchModels(base, apiKey).then(
      (response) => {
        if (!active) return;
        const names = response.map((model) => model.name).filter((name) => name.trim());
        setModels(names);
        setChat(preferredContinueModel(names, 'chat'));
        setAutocomplete(preferredContinueModel(names, 'autocomplete'));
        setStatus('ready');
      },
      () => {
        if (active) setStatus('error');
      }
    );
    return () => {
      active = false;
    };
  }, [base, apiKey, attempt]);

  if (status === 'loading') return <p role="status">{t('system_info.models_loading')}</p>;
  if (status === 'error' || !models.length) {
    return (
      <>
        <p role="status">
          {t(status === 'error' ? 'system_info.models_error' : 'system_info.models_empty')}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setStatus('loading');
            setAttempt(attempt + 1);
          }}
        >
          {t('system_info.models_refresh_button')}
        </Button>
      </>
    );
  }

  const example = continueExample(base, apiKey, chat, autocomplete);
  const options = models.map((name) => <option key={name}>{name}</option>);
  return (
    <>
      <label className="form-group">
        {t('daily_port.continue_chat')}
        <select className="input" value={chat} onChange={(e) => setChat(e.target.value)}>
          {options}
        </select>
      </label>
      <label className="form-group">
        {t('daily_port.continue_autocomplete')}
        <select
          className="input"
          value={autocomplete}
          onChange={(e) => setAutocomplete(e.target.value)}
        >
          {options}
        </select>
      </label>
      <code>~/.continue/config.yaml</code>
      <pre className={styles.clientExample}>{example}</pre>
      <Button onClick={() => void onCopy(example)}>{t('common.copy')}</Button>
    </>
  );
}
