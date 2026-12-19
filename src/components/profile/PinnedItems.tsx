import { Link } from 'react-router';
import { Pin } from 'lucide-react';
import type { PinKind, PinnedItemDto } from '@/api/model';
import KindIcon, { type ContentKind } from '@/components/general/KindIcon';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import { Button } from '@/components/ui/button';
import { pinHref } from '@/lib/profileUtils';

const KIND: Record<PinKind, ContentKind> = {
  ARTICLE: 'article',
  SNIPPET: 'snippet',
  PROJECT: 'project'
};

type PinnedItemsProps = {
  pins: PinnedItemDto[];
  isMe: boolean;
  onEdit?: () => void;
};

/** Up to six items the person chose to show first */
const PinnedItems = ({ pins, isMe, onEdit }: PinnedItemsProps) => {
  if (pins.length === 0 && !isMe) return null;
  return (
    <section aria-labelledby="profile-pins">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="profile-pins" className="text-lg font-semibold">
          Pinned
        </h2>
        {isMe && (
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Pin /> {pins.length ? 'Change pins' : 'Pin items'}
          </Button>
        )}
      </div>
      {pins.length === 0 ? (
        <button
          type="button"
          onClick={onEdit}
          className="w-full rounded-xl border border-dashed p-6 text-sm text-muted-foreground outline-none transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Pin up to six of your projects, articles or snippets so people see them first.
        </button>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pins.map((pin) => (
            <li key={`${pin.kind}-${pin.id}`}>
              <Link
                to={pinHref(pin.kind, pin.id)}
                className="flex h-full gap-3 rounded-xl border bg-card p-4 outline-none transition-colors hover:border-foreground/25 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <KindIcon kind={KIND[pin.kind]} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium">{pin.title}</span>
                    {isMe && pin.visibility !== 'PUBLIC' && (
                      <VisibilityBadge visibility={pin.visibility} />
                    )}
                  </span>
                  {pin.description && (
                    <span className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {pin.description}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {isMe && pins.some((pin) => pin.visibility !== 'PUBLIC') && (
        <p className="mt-2 text-xs text-muted-foreground">
          Only public pins show on your profile for other people.
        </p>
      )}
    </section>
  );
};

export default PinnedItems;
