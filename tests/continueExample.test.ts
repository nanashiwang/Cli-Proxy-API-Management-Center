import { expect, test } from 'bun:test';
import { parse } from 'yaml';
import {
  continueExample,
  preferredContinueModel,
} from '../src/features/config/components/blocks/continueExample';

test('Continue role defaults come from the selected credential catalog', () => {
  const models = ['custom/model', 'gpt-5.4-mini', 'gpt-5.4'];
  expect(preferredContinueModel(models, 'chat')).toBe('gpt-5.4');
  expect(preferredContinueModel(models, 'autocomplete')).toBe('gpt-5.4-mini');
  expect(preferredContinueModel(['custom/model'], 'chat')).toBe('custom/model');
  expect(preferredContinueModel([], 'chat')).toBe('');
});

test('Continue config round trips credentials and selected model names through YAML', () => {
  const key = 'example: # quoted';
  for (const suffix of ['', '/', '/v1/']) {
    const config = parse(
      continueExample('https://proxy.example/p' + suffix, key, 'chat: #1', 'small')
    );
    expect(config.schema).toBe('v1');
    expect(config.models.map((m: { model: string }) => m.model)).toEqual(['chat: #1', 'small']);
    expect(config.models.map((m: { roles: string[] }) => m.roles)).toEqual([
      ['chat', 'edit', 'apply'],
      ['autocomplete'],
    ]);
    for (const model of config.models) {
      expect(model.apiKey).toBe(key);
      expect(model.apiBase).toBe('https://proxy.example/p/v1');
    }
  }
});
