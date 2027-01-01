// Public labels only. A local model string may contain a path, host or private deployment name.
export const publicModels = new Set([
  'gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra',
  'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna', 'gpt-5.6-sol', 'gpt-5.6-luna', 'gpt-5.5',
  'gpt-5.4', 'gpt-5.3-codex', 'gpt-5.2-codex', 'gpt-5.2', 'gpt-5.1-codex', 'gpt-5.1',
  'gpt-5-codex', 'gpt-5', 'gemini-4-carbon', 'gemini-4-argon', 'gemini-4-neon',
  'gemini-4-hydrogen', 'deepseek-flash', 'deepseek-v4-flash', 'deepseek-v4.1-flash',
  'deepseek-v4-flash-vision-exp', 'deepseek-v4-pro', 'deepseek-v3.2', 'qwen3-coder',
  'kimi-k2', 'glm-4.5', 'claude-sonnet-4-5',
]);
