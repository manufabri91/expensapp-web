import { Label, ListBox, Select } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { parseNumericKey } from '@/lib/utils/parseNumericKey';
import { AccountResponse } from '@/types/dto';

interface AccountSelectProps {
  label: string;
  accounts: AccountResponse[];
  selection: {
    value?: number;
    onChange: (value?: number) => void;
  };
  isDisabled?: boolean;
}

export const AccountSelect = ({ label, accounts, selection, isDisabled }: AccountSelectProps) => {
  const t = useTranslations('AmountFlow');

  return (
    <Select
      isRequired
      isDisabled={isDisabled ?? accounts.length === 0}
      variant="secondary"
      value={selection.value?.toString() ?? null}
      onChange={(key) => selection.onChange(parseNumericKey(key))}
      placeholder={t('chooseAccount')}
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {accounts.map((account) => {
            const displayLabel = `${account.name} · ${account.currency}`;
            return (
              <ListBox.Item key={account.id} id={account.id.toString()} textValue={displayLabel}>
                {displayLabel}
              </ListBox.Item>
            );
          })}
        </ListBox>
      </Select.Popover>
    </Select>
  );
};
