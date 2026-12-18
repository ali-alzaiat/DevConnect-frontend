import type { ComponentProps } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AiActionButtonProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  label: string;
};

/** The button that starts an AI helper. The sparkle marks it as AI. */
const AiActionButton = ({
  label,
  variant = 'outline',
  size = 'sm',
  ...props
}: AiActionButtonProps) => (
  <Button variant={variant} size={size} {...props}>
    <Sparkles className={variant === 'default' ? undefined : 'text-primary'} /> {label}
  </Button>
);

export default AiActionButton;
