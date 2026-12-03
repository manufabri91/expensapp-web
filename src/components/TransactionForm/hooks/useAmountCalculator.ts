import { useCallback, useState } from 'react';
import { calculatorKey, calculatorResult, createCalculator, parsePastedAmount } from '@/utils/amountCalculator';

export const useAmountCalculator = (locale: string, initialValue = 0) => {
  const [state, setState] = useState(() => createCalculator(initialValue));
  const result = calculatorResult(state);
  const press = (key: string, replace = false) =>
    setState((previous) => {
      const next = calculatorKey(replace ? createCalculator() : previous, key);
      return key === '=' ? { ...next, error: next.error ?? calculatorResult(next).error } : next;
    });
  const paste = (text: string) => {
    const entry = parsePastedAmount(text, locale);
    setState((previous) =>
      entry === undefined ? { ...previous, error: 'invalidPaste' } : { ...createCalculator(), entry, replace: false }
    );
  };
  const reset = useCallback((value = 0) => setState(createCalculator(value)), []);

  return { state, result, press, paste, reset };
};
export type AmountCalculator = ReturnType<typeof useAmountCalculator>;
