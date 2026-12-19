import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CalendarDays, Globe, MapPin, Pencil, Share2, UserRound } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { useGetProfile, useGetProfileActivity } from '@/api/generated/profiles/profiles';
import type { ProfileResponseDto } from '@/api/model';
import type { Crumb } from '@/components/general/PageHeader';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import KindIcon, { type ContentKind } from '@/components/general/KindIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { displayUrl, resolveAvatarUrl } from '@/lib/profileUtils';
import ActivityHeatmap from './ActivityHeatmap';
import PinnedItems from './PinnedItems';
import EditProfileDialog from './EditProfileDialog';
import PinItemsDialog from './PinItemsDialog';
import ShareCardDialog from './ShareCardDialog';

const formatMonth = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

type ProfileViewProps = {
  userId: number;
  crumbs: (profile?: ProfileResponseDto) => Crumb[];
  /** Extra sections under the profile, such as account settings */
  children?: ReactNode;
};

const LINKS = [
  { key: 'githubUrl', label: 'GitHub', icon: GithubIcon },
  { key: 'linkedinUrl', label: 'LinkedIn', icon: LinkedinIcon },
  { key: 'websiteUrl', label: 'Website', icon: Globe }
] as const;

/**
 * A person's profile: who they are, their links and skills, pinned work and
 * a year of activity. On your own profile it also lets you edit, pin and share.
 */
const ProfileView = ({ userId, crumbs, children }: ProfileViewProps) => {
  const {
    data: profile,
    isLoading,
    isError
  } = useGetProfile(userId, {
    query: { enabled: Number.isFinite(userId) && userId > 0 }
  });
  const activity = useGetProfileActivity(userId, {
    query: { enabled: !!profile }
  });
  const [dialog, setDialog] = useState<'edit' | 'pins' | 'share' | null>(null);
  const close = (open: boolean) => !open && setDialog(null);

  if (isLoading || isError || !profile) {
    return (
      <Page width="reading">
        <PageHeader crumbs={crumbs()} title="Profile" />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<UserRound />}
            title={isError ? "This profile didn't load" : 'No one here'}
            description={
              isError
                ? 'It may have been deleted, or check your connection and reload.'
                : 'This account may have been deleted.'
            }
          />
        )}
      </Page>
    );
  }

  const { isMe } = profile;
  const links = LINKS.filter(({ key }) => profile[key]);
  const work: { kind: ContentKind; label: string; total: number; href: string }[] = [
    { kind: 'project', label: 'Projects', total: profile.stats.projects, href: '/projects' },
    { kind: 'article', label: 'Articles', total: profile.stats.articles, href: '/articles' },
    { kind: 'snippet', label: 'Snippets', total: profile.stats.snippets, href: '/snippets' }
  ];

  return (
    <Page width="reading">
      <PageHeader
        crumbs={crumbs(profile)}
        title={
          <span className="flex items-center gap-5">
            <InitialsAvatar
              name={profile.name}
              index={profile.id}
              src={resolveAvatarUrl(profile.avatarUrl)}
              className="size-16 rounded-xl sm:size-20"
              textSize="text-2xl"
              hideTooltip
            />
            <span className="min-w-0">{profile.name}</span>
          </span>
        }
        description={
          profile.bio ?? (isMe ? 'Add a short bio so people know what you work on.' : undefined)
        }
        meta={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden="true" /> {profile.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" /> Joined{' '}
              {formatMonth(profile.createdAt)}
            </span>
            {isMe && profile.email && <span>{profile.email}</span>}
          </span>
        }
        actions={
          isMe && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDialog('share')}>
                <Share2 /> Share
              </Button>
              <Button variant="outline" onClick={() => setDialog('edit')}>
                <Pencil /> Edit profile
              </Button>
            </div>
          )
        }
      />

      {(links.length > 0 || profile.skills.length > 0) && (
        <div className="flex flex-col gap-4 border-y py-5">
          {links.length > 0 && (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {links.map(({ key, label, icon: Icon }) => (
                <li key={key}>
                  <a
                    href={profile[key]!}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                    aria-label={`${label}: ${displayUrl(profile[key]!)}`}
                  >
                    <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    {displayUrl(profile[key]!)}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {profile.skills.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
              {profile.skills.map((skill) => (
                <li key={skill}>
                  <Badge variant="secondary" className="font-normal">
                    {skill}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className="mt-8" aria-label={isMe ? 'Your work' : 'Public work'}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {work.map((item) => {
            const body = (
              <>
                <KindIcon kind={item.kind} />
                <span>
                  <span className="block text-2xl font-semibold tabular-nums leading-none">
                    {item.total}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {isMe ? item.label : `Public ${item.label.toLowerCase()}`}
                  </span>
                </span>
              </>
            );
            return (
              <li key={item.kind}>
                {isMe ? (
                  <Link
                    to={`${item.href}?scope=mine`}
                    className="flex items-center gap-3 rounded-xl border bg-card p-4 outline-none transition-colors hover:border-foreground/25 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10 space-y-10">
        <PinnedItems pins={profile.pins} isMe={isMe} onEdit={() => setDialog('pins')} />
        <ActivityHeatmap activity={activity.data} isLoading={activity.isLoading} isMe={isMe} />
      </div>

      {children}

      {isMe && (
        <>
          {dialog === 'edit' && <EditProfileDialog open onOpenChange={close} profile={profile} />}
          {dialog === 'pins' && (
            <PinItemsDialog open onOpenChange={close} userId={profile.id} pins={profile.pins} />
          )}
          {dialog === 'share' && <ShareCardDialog open onOpenChange={close} profile={profile} />}
        </>
      )}
    </Page>
  );
};

export default ProfileView;
