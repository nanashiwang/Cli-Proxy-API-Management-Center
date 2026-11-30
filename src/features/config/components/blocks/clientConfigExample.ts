export type SetupClient = 'Codex' | 'Grok' | 'Gemini';

export function clientConfigExample(client: SetupClient, base: string, key: string) {
  const url = base.replace(/\/+$/, '');
  if (client === 'Gemini') {
    return {
      path: '~/.gemini/config/config.json',
      text: JSON.stringify(
        { gateway: { enabled: true, url, wireProtocol: 'genai', apiKey: key } },
        null,
        2
      ),
    };
  }
  const endpoint = JSON.stringify(url + '/v1');
  if (client === 'Grok') {
    return {
      path: '~/.grok/config.toml',
      text: `[models]\ndefault = "cpa"\n\n[model.cpa]\nmodel = "grok-4.7"\nbase_url = ${endpoint}\napi_key = ${JSON.stringify(key)}\napi_backend = "responses"`,
    };
  }
  return {
    path: '~/.codex/config.toml',
    text: `model_provider = "cpa"\n\n[model_providers.cpa]\nname = "CPA"\nbase_url = ${endpoint}\nwire_api = "responses"\nexperimental_bearer_token = ${JSON.stringify(key)}`,
  };
}
