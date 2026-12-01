import { stringify } from 'yaml';

const preferred = {
  chat: ['gpt-5.4', 'gpt-5.3-codex', 'gpt-5.2', 'gpt-5.4-mini'],
  autocomplete: ['gpt-5.4-mini', 'gpt-5.3-codex-spark', 'gpt-5.3-codex', 'gpt-5.2'],
};

export function preferredContinueModel(models: string[], role: keyof typeof preferred): string {
  return preferred[role].find((name) => models.includes(name)) ?? models[0] ?? '';
}

export function continueExample(base: string, apiKey: string, chat: string, autocomplete: string) {
  const root = base.replace(/\/+$/, '').replace(/\/v1(?:\/models)?$/i, '');
  const connection = { provider: 'openai', apiBase: root + '/v1', apiKey };
  return stringify({
    name: 'CPA',
    version: '1.0.0',
    schema: 'v1',
    models: [
      {
        name: 'CPA Chat',
        ...connection,
        model: chat,
        roles: ['chat', 'edit', 'apply'],
        useResponsesApi: false,
      },
      { name: 'CPA Autocomplete', ...connection, model: autocomplete, roles: ['autocomplete'] },
    ],
  });
}
