import { FieldError, InputGroup, Label, ListBox, Select, Switch, TextField } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import type { Key } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { TransactionMode } from '@/components/TransactionModeSelector';
import { useTrySystemTranslations } from '@/hooks/useTrySystemTranslations';
import { useCategories } from '@/lib/providers/CategoriesProvider';
import { parseNumericKey } from '@/lib/utils/parseNumericKey';
import { TransactionType } from '@/types/enums/transactionType';
import { TransactionScheduleFields } from './TransactionScheduleFields';
import { TransactionFormValues } from '../types';

interface TransactionDetailsFieldsProps {
  mode: TransactionMode;
  onTotalsChange: () => void;
}

export const TransactionDetailsFields = ({ mode, onTotalsChange }: TransactionDetailsFieldsProps) => {
  const t = useTranslations();
  const { control, setValue } = useFormContext<TransactionFormValues>();
  const [watchedType, watchedCategory] = useWatch({ control, name: ['type', 'category'] });
  const { categories, subcategories } = useCategories();
  const trySystemTranslations = useTrySystemTranslations();

  const isTransfer = watchedType === TransactionType.TRANSFER;

  const filteredCategories = useMemo(
    () => categories.filter((category) => category.type === watchedType),
    [categories, watchedType]
  );

  const filteredSubcategories = useMemo(
    () => subcategories.filter((subcategory) => subcategory.parentCategoryId === watchedCategory),
    [subcategories, watchedCategory]
  );

  const handleCategoryChange = (key: Key | Key[] | null, onChange: (value?: number) => void) => {
    const categoryId = parseNumericKey(key);
    onChange(categoryId);

    const firstSubcategory = categoryId ? subcategories.find((sub) => sub.parentCategoryId === categoryId) : undefined;

    setValue('subcategory', firstSubcategory?.id, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <>
      {!isTransfer && (
        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <TextField
              isRequired
              fullWidth
              isInvalid={fieldState.invalid}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            >
              <Label>{t('Generics.description')}</Label>
              <InputGroup variant="secondary">
                <InputGroup.Input type="text" ref={field.ref} autoFocus />
              </InputGroup>
              {fieldState.error?.message && <FieldError>{t(fieldState.error.message)}</FieldError>}
            </TextField>
          )}
        />
      )}

      <TransactionScheduleFields mode={mode} focusDateOnMount={isTransfer} />

      {!isTransfer && (
        <>
          <Controller
            control={control}
            name="category"
            render={({ field, fieldState }) => (
              <Select
                isRequired
                variant="secondary"
                isInvalid={fieldState.invalid}
                value={field.value?.toString() ?? null}
                onChange={(key) => handleCategoryChange(key, field.onChange)}
                onBlur={field.onBlur}
                placeholder={t('TransactionForm.selectCategory')}
              >
                <Label>{t('Generics.category')}</Label>
                <Select.Trigger ref={field.ref}>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {filteredCategories.map((category) => (
                      <ListBox.Item key={category.id} id={category.id.toString()} textValue={category.name}>
                        {category.name}
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
                {fieldState.error?.message && <FieldError>{t(fieldState.error.message)}</FieldError>}
              </Select>
            )}
          />

          <Controller
            control={control}
            name="subcategory"
            render={({ field, fieldState }) => (
              <Select
                isRequired
                isDisabled={!watchedCategory || filteredSubcategories.length === 0}
                variant="secondary"
                isInvalid={fieldState.invalid}
                value={field.value?.toString() ?? null}
                onChange={(key) => field.onChange(parseNumericKey(key))}
                onBlur={field.onBlur}
                placeholder={t('TransactionForm.selectSubcategory')}
              >
                <Label>{t('Generics.subcategory')}</Label>
                <Select.Trigger ref={field.ref}>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {filteredSubcategories.map((subcategory) => {
                      const translatedName = trySystemTranslations(subcategory.name);
                      return (
                        <ListBox.Item key={subcategory.id} id={subcategory.id.toString()} textValue={translatedName}>
                          {translatedName}
                        </ListBox.Item>
                      );
                    })}
                  </ListBox>
                </Select.Popover>
                {fieldState.error?.message && <FieldError>{t(fieldState.error.message)}</FieldError>}
              </Select>
            )}
          />

          <div className="pt-3">
            <Controller
              control={control}
              name="excludeFromTotals"
              render={({ field }) => (
                <Switch
                  size="sm"
                  isSelected={field.value}
                  onChange={(selected: boolean) => {
                    field.onChange(selected);
                    onTotalsChange();
                  }}
                >
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <span>{t('TransactionForm.excludeFromTotals')}</span>
                  </Switch.Content>
                </Switch>
              )}
            />
          </div>
        </>
      )}
    </>
  );
};
