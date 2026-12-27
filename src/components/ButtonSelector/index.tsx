interface RadioSelectorOption {
  id: string;
  label: string;
  colorClass?: string;
}

interface RadioSelectorProps {
  options: RadioSelectorOption[];
  value?: string;
  onChange: (id: string) => void;
  fieldName: string;
}

export const ButtonSelector = ({ options, value, onChange, fieldName }: RadioSelectorProps) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };
  return (
    <div className="flex w-full items-center justify-center">
      <div className="dark:border-accent-soft border-default-soft inline-flex w-full overflow-hidden rounded-lg border">
        {options.map((option) => (
          <label key={option.id} htmlFor={option.id} className="flex-1 cursor-pointer">
            <input
              type="radio"
              name={fieldName}
              id={option.id}
              value={option.id}
              className="peer sr-only"
              checked={value === option.id}
              onChange={handleChange}
            />
            <span className="peer-checked:border-accent text-accent-soft-foreground hover:dark:bg-accent-soft-hover hover:peer-checked:dark:text-brand-purple-300 peer-checked:dark:bg-accent peer-checked:bg-accent peer-checked:text-foreground peer-checked:dark:text-accent-foreground hover:bg-default-hover bg-default relative inline-flex size-full items-center justify-center space-x-2 py-2 pr-3 pl-7 text-sm peer-checked:border-b-2 peer-checked:font-semibold">
              <span
                className={`before:absolute before:top-3.5 before:left-3 before:size-2 before:rounded-full before:${option.colorClass ?? 'bg-blue-500'}`}
              >
                {option.label}
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};
