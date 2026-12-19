import type { PublicItemLinkDto, PublicProfileDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';

type SectionProps = {
  title: string;
  items: PublicItemLinkDto[];
  basePath: string;
};

const Section = ({ title, items, basePath }: SectionProps) =>
  items.length === 0 ? null : (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-3 divide-y rounded-lg border">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`${basePath}/${item.id}`}
              className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-accent"
            >
              <span className="font-medium">{item.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );

const PublicProfile = ({ profile }: { profile: PublicProfileDto }) => (
  <div>
    <header className="flex items-center gap-4">
      <InitialsAvatar
        name={profile.name}
        index={profile.id}
        className="size-14"
        textSize="text-lg"
        hideTooltip
      />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{profile.name}</h1>
        <p className="text-sm text-muted-foreground">
          On DevConnect since{' '}
          {new Date(profile.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
          })}
        </p>
      </div>
    </header>
    <Section title="Articles" items={profile.articles} basePath="/articles" />
    <Section title="Snippets" items={profile.snippets} basePath="/snippets" />
    <Section title="Projects" items={profile.projects} basePath="/projects" />
  </div>
);

export default PublicProfile;
