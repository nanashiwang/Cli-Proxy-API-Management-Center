import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { apiClient } from '@/services/api/client';
import { makeClientId, type PromptRewriteDraft } from '@/types/visualConfig';
import { StringListEditor } from './StringListEditor';

export function PromptRewriteEditor({
  rules,
  disabled,
  onChange,
}: {
  rules: PromptRewriteDraft[];
  disabled?: boolean;
  onChange: (rules: PromptRewriteDraft[]) => void;
}) {
  const { t } = useTranslation();
  const [edit, setEdit] = useState<PromptRewriteDraft | null>(null);
  const [sample, setSample] = useState('');
  const [result, setResult] = useState<{ output: string; matched: boolean } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const version = useRef(0);
  function invalidate() {
    version.current++;
    setResult(null);
    setError('');
    setBusy(false);
  }
  function open(rule: PromptRewriteDraft | null) {
    invalidate();
    setSample('');
    setEdit(rule);
  }
  function change(patch: Partial<PromptRewriteDraft>) {
    invalidate();
    if (edit) setEdit({ ...edit, ...patch });
  }
  async function preview(save: boolean) {
    if (!edit || disabled) return;
    const revision = ++version.current;
    setBusy(true);
    setError('');
    try {
      const rule = {
        ...edit,
        name: edit.name.trim(),
        providers: edit.providers.map((p) => p.trim()).filter(Boolean),
      };
      const { id, ...wire } = rule;
      const data = await apiClient.post<{ output: string; matched: boolean }>(
        '/requests/prompt-rewrite/preview',
        { rule: wire, text: save ? '' : sample }
      );
      if (version.current !== revision) return;
      if (save) {
        onChange(
          rules.some((r) => r.id === id)
            ? rules.map((r) => (r.id === id ? rule : r))
            : [...rules, rule]
        );
        open(null);
      } else setResult(data);
    } catch (err) {
      if (version.current === revision)
        setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      if (version.current === revision) setBusy(false);
    }
  }
  const valid = Boolean(edit?.name.trim() && edit.pattern);
  return (
    <div>
      {rules.map((rule, i) => (
        <div key={rule.id} className="form-group">
          <Button variant="secondary" disabled={disabled} onClick={() => open(rule)}>
            {rule.name} · {rule.providers.join(', ') || t('daily_port.all')}
          </Button>
          <Button
            variant="ghost"
            disabled={disabled || i === 0}
            aria-label={t('config_management.visual.payload_replace.move_up')}
            onClick={() => {
              const next = [...rules];
              [next[i - 1], next[i]] = [next[i], next[i - 1]];
              onChange(next);
            }}
          >
            ↑
          </Button>
          <Button
            variant="ghost"
            disabled={disabled}
            onClick={() => onChange(rules.filter((r) => r.id !== rule.id))}
          >
            {t('common.delete')}
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        disabled={disabled}
        onClick={() =>
          open({
            id: makeClientId(),
            name: '',
            providers: [],
            mode: 'prefix',
            pattern: '',
            replacement: '',
          })
        }
      >
        {t('common.add')}
      </Button>
      <Modal
        title={t('daily_port.rewrite')}
        open={edit !== null}
        onClose={() => open(null)}
        footer={
          <Button disabled={!valid || busy || disabled} onClick={() => void preview(true)}>
            {t('common.confirm')}
          </Button>
        }
      >
        {edit && (
          <fieldset disabled={disabled} style={{ border: 0, padding: 0 }}>
            <label className="form-group">
              {t('daily_port.name')}
              <input
                className="input"
                value={edit.name}
                onChange={(e) => change({ name: e.target.value })}
              />
            </label>
            <div className="form-group">
              {t('daily_port.providers')}
              <StringListEditor
                value={edit.providers}
                inputAriaLabel={t('daily_port.providers')}
                onChange={(providers) => change({ providers })}
              />
            </div>
            <label className="form-group">
              {t('daily_port.mode')}
              <select
                className="input"
                value={edit.mode}
                onChange={(e) => change({ mode: e.target.value === 'regex' ? 'regex' : 'prefix' })}
              >
                <option value="prefix">{t('daily_port.prefix')}</option>
                <option value="regex">{t('config_management.visual.payload_replace.regex')}</option>
              </select>
            </label>
            <label className="form-group">
              {t('daily_port.match')}
              <textarea
                className="input"
                value={edit.pattern}
                onChange={(e) => change({ pattern: e.target.value })}
              />
            </label>
            <label className="form-group">
              {t('sensitive_replacements.replacement')}
              <textarea
                className="input"
                value={edit.replacement}
                onChange={(e) => change({ replacement: e.target.value })}
              />
            </label>
            <label className="form-group">
              {t('daily_port.sample')}
              <textarea
                className="input"
                value={sample}
                onChange={(e) => {
                  invalidate();
                  setSample(e.target.value);
                }}
              />
            </label>
            <Button
              variant="secondary"
              disabled={!valid || busy}
              onClick={() => void preview(false)}
            >
              {t('daily_port.preview')}
            </Button>
            {result && (
              <div role="status">
                {t(result.matched ? 'daily_port.matched' : 'daily_port.unmatched')}
                <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  {result.output}
                </pre>
              </div>
            )}
            {error && <p role="alert">{error}</p>}
          </fieldset>
        )}
      </Modal>
    </div>
  );
}
