import { cn } from '@/lib/utils';

/** Shows a drink's PNG icon if it has one, otherwise its emoji. Size it with className (e.g. "h-6 w-6 text-xl"). */
export function DrinkIcon({
  drink,
  className,
}: {
  drink: { emoji: string; iconUrl?: string | null; name?: string };
  className?: string;
}) {
  if (drink.iconUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={drink.iconUrl}
        alt={drink.name ?? ''}
        className={cn('inline-block shrink-0 object-contain align-middle', className)}
      />
    );
  }
  return <span className={cn('inline-flex shrink-0 items-center justify-center leading-none', className)}>{drink.emoji}</span>;
}
