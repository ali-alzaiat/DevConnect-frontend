import { Separator } from '@/components/ui/separator';
import Page from '../general/Page';
import PageHeader from '../general/PageHeader';
import ApiTokensSection from './ApiTokens/ApiTokensSection';
import WebhooksSection from './Webhooks/WebhooksSection';
import ConnectAssistantSection from './ConnectAssistant/ConnectAssistantSection';

/** Settings > Developer: API tokens, webhooks and the MCP server for AI assistants. */
const DeveloperSettings = () => (
  <Page width="reading">
    <PageHeader
      title="Developer"
      description="Use DevConnect from your own scripts, tools and AI assistants."
      crumbs={[{ label: 'Settings', href: '/settings' }, { label: 'Developer' }]}
    />
    <div className="space-y-10">
      <ApiTokensSection />
      <Separator />
      <WebhooksSection />
      <Separator />
      <ConnectAssistantSection />
    </div>
  </Page>
);

export default DeveloperSettings;
