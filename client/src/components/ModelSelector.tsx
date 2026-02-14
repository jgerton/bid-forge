interface ModelSelectorProps {
  value: string;
  onChange: (provider: string) => void;
  disabled?: boolean;
}

const PROVIDERS = [
  { value: 'mock', label: 'Mock (Testing)' },
  { value: 'anthropic', label: 'Claude (Anthropic)' },
  { value: 'openai', label: 'GPT (OpenAI)' },
];

function ModelSelector({ value, onChange, disabled = false }: ModelSelectorProps) {
  return (
    <div className="model-selector">
      <label htmlFor="model-provider">AI Model</label>
      <select
        id="model-provider"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        {PROVIDERS.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ModelSelector;
