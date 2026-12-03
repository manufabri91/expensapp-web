import { Sheet } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/Button';

export const DiscardTransactionDialog = ({
  open,
  onKeep,
  onDiscard,
}: {
  open: boolean;
  onKeep: () => void;
  onDiscard: () => void;
}) => {
  const t = useTranslations('AmountFlow');

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      return;
    }

    onKeep();
  };

  return (
    <Sheet.NestedRoot isOpen={open} onOpenChange={handleOpenChange}>
      <Sheet.Backdrop>
        <Sheet.Content>
          <Sheet.Dialog role="alertdialog">
            <Sheet.Handle />
            <Sheet.Header>
              <Sheet.Heading>{t('discardTitle')}</Sheet.Heading>
            </Sheet.Header>
            <Sheet.Body>{t('discardBody')}</Sheet.Body>
            <Sheet.Footer>
              <Button type="button" variant="secondary" autoFocus onPress={onKeep}>
                {t('keepEditing')}
              </Button>
              <Button type="button" variant="danger" onPress={onDiscard}>
                {t('discard')}
              </Button>
            </Sheet.Footer>
          </Sheet.Dialog>
        </Sheet.Content>
      </Sheet.Backdrop>
    </Sheet.NestedRoot>
  );
};
