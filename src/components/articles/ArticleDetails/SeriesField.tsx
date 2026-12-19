import { Library } from 'lucide-react';
import { useGetMySeries } from '@/api/generated/series/series';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import type { SeriesChoice } from '../types';

type SeriesFieldProps = {
  value: SeriesChoice;
  onChange: (value: SeriesChoice) => void;
};

const NONE = 'none';
const NEW = 'new';

const toSelectValue = (choice: SeriesChoice) =>
  choice.kind === 'existing' ? String(choice.id) : choice.kind === 'new' ? NEW : NONE;

/** Lets the author put an article in one of their series, or start a new one. */
const SeriesField = ({ value, onChange }: SeriesFieldProps) => {
  const { data: series = [], isLoading } = useGetMySeries();

  const onSelect = (next: string) => {
    if (next === NONE) onChange({ kind: 'none' });
    else if (next === NEW) onChange({ kind: 'new', title: '' });
    else onChange({ kind: 'existing', id: Number(next) });
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="article-series">
        Series <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <Select value={toSelectValue(value)} onValueChange={onSelect} disabled={isLoading}>
        <SelectTrigger id="article-series" className="w-full">
          <SelectValue placeholder="Not part of a series" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={NONE}>Not part of a series</SelectItem>
          {series.length > 0 && <SelectSeparator />}
          {series.map((s) => (
            <SelectItem key={s.id} value={String(s.id)}>
              <Library className="text-article" />
              {s.title}
              <span className="text-muted-foreground">
                · {s.articleCount} {s.articleCount === 1 ? 'part' : 'parts'}
              </span>
            </SelectItem>
          ))}
          <SelectSeparator />
          <SelectItem value={NEW}>Start a new series…</SelectItem>
        </SelectContent>
      </Select>
      {value.kind === 'new' && (
        <Input
          aria-label="New series name"
          placeholder="Series name, e.g. Building a NestJS API"
          maxLength={120}
          value={value.title}
          onChange={(e) => onChange({ kind: 'new', title: e.target.value })}
          autoFocus
        />
      )}
      <p className="text-xs text-muted-foreground">
        New parts go to the end of the series. You can reorder them from the article page.
      </p>
    </div>
  );
};

export default SeriesField;
