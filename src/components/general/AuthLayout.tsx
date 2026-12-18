import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CalendarIcon } from 'lucide-react';
import Logo from './Logo';
import CodeBlock from './CodeBlock';
import KindIcon from './KindIcon';
import TaskPriorityTag from '../projects/TaskPriorityTag/TaskPriorityTag';
import { TaskPriority } from '../projects/TaskPriorityTag/constants';

const sampleCode = `export function useDebouncedValue<T>(value: T, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}`;

/**
 * The right half of the sign-in pages: one of each thing DevConnect holds,
 * a snippet, a task and an article, drawn with the app's own components.
 */
const ProductPreview = () => (
  <div aria-hidden="true" className="relative mx-auto mt-10 mb-12 w-full max-w-[32rem] select-none">
    <CodeBlock
      code={sampleCode}
      language="ts"
      title="useDebouncedValue.ts"
      showCopy={false}
      className="bg-card shadow-xl shadow-foreground/5"
    />
    <div className="absolute -top-12 -right-6 w-72 rounded-xl border bg-card p-4 shadow-lg shadow-foreground/5">
      <div className="flex items-center gap-3">
        <KindIcon kind="article" size="sm" />
        <span className="text-sm font-semibold">How we moved chat to Socket.IO</span>
      </div>
      <p className="mt-2 pl-9 text-xs text-muted-foreground">Lina Haddad, 6 min read</p>
    </div>
    <div className="absolute -bottom-14 -left-6 w-72 rounded-lg border bg-card p-3 shadow-lg shadow-foreground/5">
      <p className="text-sm font-medium">Save kanban moves to the API</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-doing" /> In progress
        </span>
        <TaskPriorityTag priority={TaskPriority.HIGH} />
        <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarIcon className="size-3" /> 22 Dec
        </span>
      </div>
    </div>
  </div>
);

type AuthLayoutProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Links under the form, such as "Create an account". */
  footer?: ReactNode;
};

/** Sign in, sign up and password pages: the form on the left, the product on the right. */
const AuthLayout = ({ title, description, children, footer }: AuthLayoutProps) => (
  <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <div className="flex flex-col px-6 py-8 sm:px-12">
      <Link to="/login" aria-label="DevConnect" className="w-fit">
        <Logo />
      </Link>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <h1 className="title-display text-4xl">{title}</h1>
        {description && <p className="mt-3 text-muted-foreground text-pretty">{description}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 text-sm text-muted-foreground">{footer}</div>}
      </main>
    </div>
    <aside className="relative hidden flex-col justify-center gap-12 overflow-hidden border-l bg-canvas px-12 py-16 lg:flex">
      <div className="max-w-md">
        <p className="title-display text-3xl text-balance">
          Your projects, write-ups and code, next to the people you build with.
        </p>
        <p className="mt-3 text-muted-foreground">
          Plan work on boards, publish articles, keep snippets and talk it through in chat.
        </p>
      </div>
      <ProductPreview />
    </aside>
  </div>
);

export default AuthLayout;
