import CodeBlock from '@/components/general/CodeBlock';
import { getMcpUrl } from '@/lib/developer';
import SectionHeader from '../SectionHeader';
import { MCP_TOOLS } from '../constants';

/** How to connect an AI assistant to the DevConnect MCP server. */
const ConnectAssistantSection = () => {
  const mcpUrl = getMcpUrl(import.meta.env.VITE_BACKEND_URL, window.location.origin);
  const command = `claude mcp add --transport http devconnect ${mcpUrl} \\\n  --header "Authorization: Bearer dc_pat_..."`;

  return (
    <section aria-labelledby="dev-mcp" className="space-y-4">
      <SectionHeader
        id="dev-mcp"
        title="Connect an AI assistant"
        description="DevConnect has an MCP server, so assistants like Claude, Cursor or VS Code can search, read and publish for you."
      />
      <ol className="list-decimal space-y-4 pl-5 text-sm marker:text-muted-foreground">
        <li>Create an API token above with the access the assistant should have.</li>
        <li className="space-y-2">
          <p>
            Add the server to your assistant. The address is{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{mcpUrl}</code>. In
            Claude Code:
          </p>
          <CodeBlock code={command} title="Terminal" showLineNumbers={false} />
        </li>
        <li>Ask it things like &quot;find my snippets about debounce&quot;.</li>
      </ol>
      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Tools the assistant gets</caption>
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Tool</th>
              <th className="px-4 py-2 font-medium">What it does</th>
              <th className="hidden px-4 py-2 font-medium sm:table-cell">Needs</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {MCP_TOOLS.map((tool) => (
              <tr key={tool.name}>
                <td className="px-4 py-2 font-mono text-xs">{tool.name}</td>
                <td className="px-4 py-2">{tool.does}</td>
                <td className="hidden px-4 py-2 font-mono text-xs text-muted-foreground sm:table-cell">
                  {tool.scope}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        The assistant only sees the tools your token allows, and acts as you.
      </p>
    </section>
  );
};

export default ConnectAssistantSection;
