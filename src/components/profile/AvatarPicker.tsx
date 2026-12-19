import { useRef, useState } from 'react';
import { ImageUp, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  useRemoveMyAvatar,
  useUploadMyAvatar,
  getGetProfileQueryKey
} from '@/api/generated/profiles/profiles';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { Button } from '@/components/ui/button';
import { shrinkAvatar } from '@/lib/avatarImage';
import { resolveAvatarUrl } from '@/lib/profileUtils';

type AvatarPickerProps = {
  userId: number;
  name: string;
  avatarUrl: string | null;
};

/** Upload or remove your profile picture; it saves right away */
const AvatarPicker = ({ userId, name, avatarUrl }: AvatarPickerProps) => {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState(avatarUrl);
  const upload = useUploadMyAvatar();
  const remove = useRemoveMyAvatar();
  const busy = upload.isPending || remove.isPending;

  const refresh = () => queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey(userId) });

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pick a PNG, JPEG or WebP picture.');
      return;
    }
    try {
      const small = await shrinkAvatar(file);
      const { avatarUrl: saved } = await upload.mutateAsync({ data: { file: small } });
      setCurrent(saved);
      await refresh();
      toast.success('Picture saved');
    } catch {
      toast.error("Couldn't save that picture. Try a PNG, JPEG or WebP file.");
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  const onRemove = async () => {
    try {
      await remove.mutateAsync();
      setCurrent(null);
      await refresh();
    } catch {
      toast.error("Couldn't remove the picture. Try again.");
    }
  };

  return (
    <div className="flex items-center gap-4">
      <InitialsAvatar
        name={name}
        index={userId}
        src={resolveAvatarUrl(current)}
        className="size-16 rounded-xl"
        textSize="text-xl"
        hideTooltip
      />
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          aria-label="Profile picture"
          onChange={(event) => onPick(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <ImageUp />{' '}
          {upload.isPending ? 'Uploading...' : current ? 'Change picture' : 'Upload picture'}
        </Button>
        {current && (
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onRemove}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
    </div>
  );
};

export default AvatarPicker;
