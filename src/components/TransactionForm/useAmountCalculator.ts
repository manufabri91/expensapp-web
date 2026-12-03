import { useState } from 'react';
import { calculatorKey, calculatorResult, createCalculator, parsePastedAmount } from '@/utils/amountCalculator';

export const useAmountCalculator = (locale: string) => {
  const [state, setState] = useState(createCalculator);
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
  return { state, result, press, paste, reset: (value = 0) => setState(createCalculator(value)) };
};
export type AmountCalculator = ReturnType<typeof useAmountCalculator>;
