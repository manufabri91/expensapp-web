import Decimal from 'decimal.js';

/** Error codes returned by calculator operations. */
export type CalculatorError = 'invalidAmount' | 'incomplete' | 'divisionByZero' | 'overflow' | 'invalidPaste';

/** The complete state needed to process the calculator's next input. */
export interface CalculatorState {
  entry: string;
  accumulator?: string;
  operator?: Operator;
  expression: string;
  replace: boolean;
  error?: CalculatorError;
}

/** A validated amount or the error that prevented producing one. */
export interface CalculatorResult {
  value?: number;
  error?: CalculatorError;
}

/** Operators supported by the calculator. */
export type Operator = '+' | '-' | '*' | '/';

const operatorSymbols: Record<Operator, string> = {
  '+': '+',
  '-': '-',
  '*': 'x',
  '/': '÷',
};

const CALCULATOR_ENTRY_REGEX = /^-?\d+(\.\d{0,2})?$/;
const SINGLE_DIGIT_KEY_REGEX = /^\d$/;
const NEGATIVE_SIGN_ONLY_REGEX = /^-$/;
const REGEX_METACHARACTER_REGEX = /[.*+?^${}()|[\]\\]/g;

/** Returns the display symbol for an operator. */
export const operatorSymbol = (operator: Operator): string => operatorSymbols[operator];

const isOperator = (key: string): key is Operator => ['+', '-', '*', '/'].includes(key);

const MoneyDecimal = Decimal.clone({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const safeAmount = (value: Decimal) => value.isFinite() && value.abs().times(100).lte(Number.MAX_SAFE_INTEGER);

const calculate = (left: string, operator: Operator, right: string) => {
  const operand = new MoneyDecimal(left);
  switch (operator) {
    case '+':
      return operand.plus(right);
    case '-':
      return operand.minus(right);
    case '*':
      return operand.times(right);
    case '/':
      return operand.div(right);
  }
};

/**
 * Creates a fresh calculator state.
 * @param initialValue - The initial amount to display.
 */
export const createCalculator = (initialValue = 0): CalculatorState => ({
  entry: String(initialValue),
  expression: '',
  replace: true,
});

/** Calculates and validates the state's amount, rounding the result to cents. */
export const calculatorResult = (state: CalculatorState): CalculatorResult => {
  if (state.error) {
    return { error: state.error };
  }

  if (state.operator && state.replace) {
    return { error: 'incomplete' };
  }

  if (state.operator === '/' && new MoneyDecimal(state.entry).isZero()) {
    return { error: 'divisionByZero' };
  }

  const result =
    state.operator && state.accumulator !== undefined
      ? calculate(state.accumulator, state.operator, state.entry)
      : new MoneyDecimal(state.entry);

  const rounded = result.toDecimalPlaces(2);

  if (!safeAmount(rounded)) {
    return { error: 'overflow' };
  }

  if (rounded.lte(0)) {
    return { error: 'invalidAmount' };
  }

  return { value: rounded.toNumber() };
};

const evaluate = (state: CalculatorState, round: boolean): CalculatorState => {
  if (!state.operator || state.accumulator === undefined) {
    return { ...state, replace: true };
  }

  if (state.replace) {
    return { ...state, error: 'incomplete' };
  }

  if (state.operator === '/' && new MoneyDecimal(state.entry).isZero()) {
    return { ...state, error: 'divisionByZero' };
  }

  const result = calculate(state.accumulator, state.operator, state.entry);

  if (!safeAmount(result)) {
    return { ...state, error: 'overflow' };
  }

  return {
    entry: (round ? result.toDecimalPlaces(2) : result).toFixed(),
    expression: `${state.accumulator} ${operatorSymbol(state.operator)} ${state.entry} =`,
    replace: true,
  };
};

const appendDigit = (state: CalculatorState, key: string): CalculatorState => {
  const previous = state.replace ? '' : state.entry;
  const entry = key === '.' ? (previous || '0') + '.' : (previous === '0' ? '' : previous) + key;

  if (!CALCULATOR_ENTRY_REGEX.test(entry)) {
    return state;
  }

  if (!safeAmount(new MoneyDecimal(entry))) {
    return { ...state, error: 'overflow' };
  }

  return {
    ...state,
    entry,
    expression: state.replace && !state.operator ? '' : state.expression,
    replace: false,
    error: undefined,
  };
};

const handleBackspace = (state: CalculatorState): CalculatorState => ({
  ...state,
  entry: state.entry.slice(0, -1).replace(NEGATIVE_SIGN_ONLY_REGEX, '') || '0',
  replace: false,
  error: undefined,
});

/** Applies a key and returns the calculator's next state. */
export const calculatorKey = (state: CalculatorState, key: string): CalculatorState => {
  if (SINGLE_DIGIT_KEY_REGEX.test(key) || key === '.') {
    return appendDigit(state, key);
  }

  if (key === 'Delete') {
    return createCalculator();
  }

  if (key === 'Backspace') {
    return handleBackspace(state);
  }

  if (key === '=') {
    return evaluate({ ...state, error: undefined }, true);
  }

  if (!isOperator(key)) {
    return state;
  }

  const evaluated = state.operator && !state.replace ? evaluate(state, false) : { ...state, error: undefined };

  if (evaluated.error) {
    return evaluated;
  }

  return {
    ...evaluated,
    accumulator: evaluated.entry,
    operator: key,
    expression: `${evaluated.entry} ${operatorSymbol(key)}`,
    replace: true,
  };
};

const escapeRegularExpression = (value: string) => value.replace(REGEX_METACHARACTER_REGEX, '\\$&');

/**
 * Parses one locale-formatted amount into a normalized decimal string.
 * Returns undefined when the input is invalid or unsafe.
 */
export const parsePastedAmount = (text: string, locale: string): string | undefined => {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((part) => part.type === 'group')?.value ?? ',';
  const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
  const localizedAmountRegex = new RegExp(
    `^(?:\\d+|\\d{1,3}(?:${escapeRegularExpression(group)}\\d{3})+)(?:${escapeRegularExpression(decimal)}\\d{1,2})?$`
  );
  const trimmed = text.trim();

  if (!localizedAmountRegex.test(trimmed)) {
    return undefined;
  }

  const normalized = trimmed.split(group).join('').replace(decimal, '.');
  return safeAmount(new MoneyDecimal(normalized)) ? normalized : undefined;
};
