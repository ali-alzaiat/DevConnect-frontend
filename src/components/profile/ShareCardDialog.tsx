import { useEffect, useRef, useState } from 'react';
import { Download, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ProfileResponseDto } from '@/api/model';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { CARD_HEIGHT, CARD_WIDTH, drawProfileCard, readCardColors } from '@/lib/profileCard';
import { resolveAvatarUrl } from '@/lib/profileUtils';

type ShareCardDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileResponseDto;
};

const fileName = (name: string) =>
  `${
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'profile'
  }-devconnect.png`;

/**
 * Shows a 1200×630 image of the profile, drawn in the browser, to download
 * and post anywhere, plus the profile link to copy.
 */
const ShareCardDialog = ({ open, onOpenChange, profile }: ShareCardDialogProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const profileLink = `${window.location.origin}/users/${profile.id}`;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    // The canvas mounts with the dialog content, one frame after `open`
    const frame = requestAnimationFrame(async () => {
      if (!canvas.current) return;
      await drawProfileCard(canvas.current, profile, {
        avatarSrc: resolveAvatarUrl(profile.avatarUrl),
        colors: readCardColors(),
        siteLabel: `${window.location.host}/users/${profile.id}`
      });
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [open, profile]);

  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName(profile.name);
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileLink);
      toast.success('Profile link copied');
    } catch {
      toast.error("Couldn't copy. Select the link and copy it yourself.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Share your profile</DialogTitle>
          <DialogDescription>
            Download this card to post with your profile link. It uses your current theme.
          </DialogDescription>
        </DialogHeader>
        <canvas
          ref={canvas}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          role="img"
          aria-label={`Profile card for ${profile.name}`}
          className="aspect-[1200/630] w-full rounded-lg border"
        />
        <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm">
          <span className="min-w-0 flex-1 truncate font-mono text-xs">{profileLink}</span>
          <Button variant="ghost" size="sm" onClick={copyLink}>
            <Link2 /> Copy link
          </Button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={download} disabled={!ready}>
            <Download /> Download PNG
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareCardDialog;
