import { useTranslations } from 'next-intl';
import { HiBackspace } from 'react-icons/hi2';
import { Button } from '@/components/Button';

const OPERATORS = [
  { key: '+', label: '+', name: 'add' },
  { key: '-', label: '−', name: 'subtract' },
  { key: '*', label: '×', name: 'multiply' },
  { key: '/', label: '÷', name: 'divide' },
  { key: '=', label: '=', name: 'equals' },
] as const;

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'Backspace'] as const;

interface AmountKeypadProps {
  decimal: string;
  onPress: (key: string) => void;
}

export const AmountKeypad = ({ decimal, onPress }: AmountKeypadProps) => {
  const t = useTranslations('AmountFlow');

  const getKeyPresentation = (key: string) => {
    if (key === 'Backspace') {
      return { label: t('backspace'), content: <HiBackspace aria-hidden="true" /> };
    }

    if (key === '.') {
      return { label: t('decimal'), content: decimal };
    }

    return { label: key, content: key };
  };

  return (
    <div className="flex flex-col gap-3" role="group" aria-label={t('calculator')}>
      <div className="grid grid-cols-5 gap-2">
        {OPERATORS.map(({ key, label, name }) => (
          <Button
            key={key}
            fullWidth
            type="button"
            variant="secondary"
            aria-label={t(name)}
            className="min-h-11 min-w-0 rounded-full text-xl"
            onPress={() => onPress(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {KEYPAD_KEYS.map((key) => {
          const presentation = getKeyPresentation(key);

          return (
            <Button
              key={key}
              fullWidth
              type="button"
              variant="secondary"
              className="min-h-12 min-w-0 rounded-xl text-2xl"
              aria-label={presentation.label}
              onPress={() => onPress(key)}
            >
              {presentation.content}
            </Button>
          );
        })}
      </div>
    </div>
  );
};
