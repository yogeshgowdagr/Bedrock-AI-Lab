import React from "react";

interface ModelSelectorProps {
  modelId: string;
  onChange: (id: string) => void;
}

const MODEL_OPTIONS = [
  { id: "eu.anthropic.claude-opus-4-7", label: "Claude Opus 4.7" },
  { id: "eu.anthropic.claude-opus-4-8", label: "Claude Opus 4.8" },
  { id: "eu.anthropic.claude-opus-4-6-v1", label: "Claude Opus 4.6" },
  { id: "eu.anthropic.claude-opus-4-5-20251101-v1:0", label: "Claude Opus 4.5" },
];

export const ModelSelector: React.FC<ModelSelectorProps> = ({ modelId, onChange }) => {
  return (
    <div className="model-selector">
      <label htmlFor="model-select">Model</label>
      <select
        id="model-select"
        value={modelId}
        onChange={(e) => onChange(e.target.value)}
      >
        {MODEL_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};
