import InitialsAvatar from '@/components/general/InitialsAvatar';

type BylineProps = {
  person: { id: number; name: string } | null;
  date: string;
  extra?: string;
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });

/** Author, date and an optional note such as reading time */
const Byline = ({ person, date, extra }: BylineProps) => (
  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
    {person && (
      <a href={`/users/${person.id}`} className="flex items-center gap-2 hover:underline">
        <InitialsAvatar
          name={person.name}
          index={person.id}
          className="size-6"
          textSize="text-[10px]"
          hideTooltip
        />
        <span className="font-medium text-foreground">{person.name}</span>
      </a>
    )}
    <time dateTime={date}>{formatDate(date)}</time>
    {extra && <span>{extra}</span>}
  </p>
);

export default Byline;
