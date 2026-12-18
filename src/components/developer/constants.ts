import { CreateApiTokenDtoScopesItem, CreateWebhookDtoEventsItem } from '@/api/model';

export const SCOPE_GROUPS = [
  {
    label: 'Articles',
    scopes: [
      {
        value: CreateApiTokenDtoScopesItem['articles:read'],
        label: 'Read',
        hint: 'Search and read articles'
      },
      {
        value: CreateApiTokenDtoScopesItem['articles:write'],
        label: 'Write',
        hint: 'Publish, edit and delete'
      }
    ]
  },
  {
    label: 'Snippets',
    scopes: [
      {
        value: CreateApiTokenDtoScopesItem['snippets:read'],
        label: 'Read',
        hint: 'Search and read snippets'
      },
      {
        value: CreateApiTokenDtoScopesItem['snippets:write'],
        label: 'Write',
        hint: 'Save, edit and delete'
      }
    ]
  }
] as const;

export const EXPIRY_OPTIONS = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
  { value: 'never', label: 'Never' }
] as const;

export const WEBHOOK_EVENT_GROUPS = [
  {
    label: 'Articles',
    events: [
      { value: CreateWebhookDtoEventsItem.articlepublished, label: 'Published' },
      { value: CreateWebhookDtoEventsItem.articleupdated, label: 'Updated' },
      { value: CreateWebhookDtoEventsItem.articledeleted, label: 'Deleted' }
    ]
  },
  {
    label: 'Snippets',
    events: [
      { value: CreateWebhookDtoEventsItem.snippetpublished, label: 'Published' },
      { value: CreateWebhookDtoEventsItem.snippetupdated, label: 'Updated' },
      { value: CreateWebhookDtoEventsItem.snippetdeleted, label: 'Deleted' }
    ]
  }
] as const;

export const MCP_TOOLS = [
  { name: 'search_articles', scope: 'articles:read', does: 'Search your articles' },
  { name: 'get_article', scope: 'articles:read', does: 'Read one article in full' },
  { name: 'create_article', scope: 'articles:write', does: 'Publish an article' },
  { name: 'search_snippets', scope: 'snippets:read', does: 'Search your snippets' },
  { name: 'get_snippet', scope: 'snippets:read', does: 'Read one snippet' },
  { name: 'create_snippet', scope: 'snippets:write', does: 'Save a snippet' }
] as const;
