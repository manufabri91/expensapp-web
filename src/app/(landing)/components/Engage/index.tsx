import { getTranslations } from 'next-intl/server';
import { RegisterButton } from '@/components/RegisterButton';

export const Engage = async () => {
  const t = await getTranslations('HomePage.engage');
  return (
    <section className="container mx-auto py-6 text-center">
      <h2 className="my-6 w-full text-center text-5xl leading-tight font-bold">{t('title')}</h2>
      <div className="w-full">
        <div className="mx-auto my-0 h-1 w-1/6 rounded-t bg-white py-0 opacity-25"></div>
      </div>
      <h3 className="my-6 text-3xl leading-tight">{t('subtitle')}</h3>
      <div className="flex w-full justify-center">
        <RegisterButton />
      </div>
    </section>
  );
};
