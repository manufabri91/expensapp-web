import { Label, ListBox, Select } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { AccountResponse } from '@/types/dto';

interface AccountSelectProps {
  label: string;
  accounts: AccountResponse[];
  selection: { value?: number; onChange: (value?: number) => void };
}

export const AccountSelect = ({ label, accounts, selection }: AccountSelectProps) => {
  const t = useTranslations('AmountFlow');

  return (
    <Select
      isRequired
      variant="secondary"
      selectedKey={selection.value?.toString() ?? null}
      onSelectionChange={(key) => selection.onChange(key ? Number(key) : undefined)}
      placeholder={t('chooseAccount')}
    >
      <Label>{label}</Label>
      <Select.Trigger
        className="min-h-11"
        style={{ background: 'var(--field-background)', color: 'var(--field-foreground)' }}
      >
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {accounts.map((account) => (
            <ListBox.Item key={account.id} id={String(account.id)} textValue={`${account.name} · ${account.currency}`}>
              {account.name} · {account.currency}
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
};
