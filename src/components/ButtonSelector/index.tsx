interface RadioSelectorOption {
  id: string;
  label: string;
  colorClass?: string; // Ej: "bg-red-500", "bg-emerald-500"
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
        {options.map((option) => {
          const inputId = `${fieldName}-${option.id}`;
          return (
            <label key={option.id} htmlFor={inputId} className="flex-1 cursor-pointer">
              <input
                type="radio"
                name={fieldName}
                id={inputId}
                value={option.id}
                className="peer sr-only"
                checked={value === option.id}
                onChange={handleChange}
              />
              <span className="peer-checked:border-accent text-accent-soft-foreground hover:dark:bg-accent-soft-hover hover:peer-checked:dark:text-brand-purple-300 peer-checked:dark:bg-accent peer-checked:bg-accent peer-checked:text-foreground peer-checked:dark:text-accent-foreground hover:bg-default-hover bg-default inline-flex size-full items-center justify-center gap-2 px-3 py-2 text-sm peer-checked:border-b-2 peer-checked:font-semibold">
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${option.colorClass ?? 'bg-blue-500'}`}
                />
                <span>{option.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};
