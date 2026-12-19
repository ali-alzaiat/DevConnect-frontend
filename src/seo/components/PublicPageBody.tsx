import type { PublicPageData } from '../types';
import PublicArticle from './PublicArticle';
import PublicSnippet from './PublicSnippet';
import PublicProject from './PublicProject';
import PublicProfile from './PublicProfile';

/** The main content of a public page, by kind */
const PublicPageBody = ({ page }: { page: PublicPageData }) => {
  switch (page.kind) {
    case 'article':
      return <PublicArticle article={page.data} />;
    case 'snippet':
      return <PublicSnippet snippet={page.data} />;
    case 'project':
      return <PublicProject project={page.data} />;
    case 'profile':
      return <PublicProfile profile={page.data} />;
  }
};

export default PublicPageBody;
