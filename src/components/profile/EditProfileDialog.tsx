import { useState, type KeyboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUpdateProfile } from '@/api/generated/users/users';
import { getCheckLoginStatusQueryKey } from '@/api/generated/auth/auth';
import { getGetProfileQueryKey, useUpdateMyProfile } from '@/api/generated/profiles/profiles';
import type { ProfileResponseDto } from '@/api/model';
import { mergeSkills } from '@/lib/profileUtils';
import AvatarPicker from './AvatarPicker';

type EditProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileResponseDto;
};

const optionalUrl = (pattern: RegExp, message: string) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((value) => value === '' || pattern.test(value), message);

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be less than 50 characters'),
  email: z.string().email('Invalid email address'),
  bio: z.string().max(500, 'Keep it under 500 characters'),
  location: z.string().max(100),
  websiteUrl: optionalUrl(/^https?:\/\/\S+\.\S+$/i, 'Start with https://'),
  githubUrl: optionalUrl(
    /^https?:\/\/(www\.)?github\.com\/[^/?#\s]+\/?$/i,
    'Use your github.com profile address'
  ),
  linkedinUrl: optionalUrl(
    /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/(in|company)\/[^?#\s]+$/i,
    'Use your linkedin.com/in/… address'
  )
});

type FormValues = z.infer<typeof formSchema>;

const EditProfileDialog = ({ open, onOpenChange, profile }: EditProfileDialogProps) => {
  const queryClient = useQueryClient();
  const account = useUpdateProfile();
  const details = useUpdateMyProfile();
  const [skills, setSkills] = useState(profile.skills);
  const [skillDraft, setSkillDraft] = useState('');
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email ?? '',
      bio: profile.bio ?? '',
      location: profile.location ?? '',
      websiteUrl: profile.websiteUrl ?? '',
      githubUrl: profile.githubUrl ?? '',
      linkedinUrl: profile.linkedinUrl ?? ''
    }
  });

  const addSkills = () => {
    setSkills((current) => mergeSkills(current, skillDraft));
    setSkillDraft('');
  };

  const onSkillKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addSkills();
    } else if (event.key === 'Backspace' && !skillDraft && skills.length) {
      setSkills((current) => current.slice(0, -1));
    }
  };

  const onSubmit = async ({ name, email, ...rest }: FormValues) => {
    try {
      if (name !== profile.name || email !== profile.email) {
        await account.mutateAsync({ data: { name, email } });
        queryClient.invalidateQueries({ queryKey: getCheckLoginStatusQueryKey() });
      }
      const allSkills = mergeSkills(skills, skillDraft);
      await details.mutateAsync({ data: { ...rest, skills: allSkills } });
      setSkillDraft('');
      await queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey(profile.id) });
      toast.success('Profile saved');
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save your profile. Check the fields and try again.");
    }
  };

  const saving = account.isPending || details.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>This is how other people see you on DevConnect.</DialogDescription>
        </DialogHeader>
        <AvatarPicker userId={profile.id} name={profile.name} avatarUrl={profile.avatarUrl} />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" type="email" {...field} />
                    </FormControl>
                    <FormDescription>Only you can see it.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="What you work on and what you like building"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="City, country" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <label htmlFor="profile-skills" className="text-sm font-medium">
                Skills
              </label>
              <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input px-2 py-1.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 hover:bg-foreground/10"
                      onClick={() => setSkills((current) => current.filter((s) => s !== skill))}
                    >
                      <X />
                    </button>
                  </Badge>
                ))}
                <input
                  id="profile-skills"
                  value={skillDraft}
                  onChange={(event) => setSkillDraft(event.target.value)}
                  onKeyDown={onSkillKey}
                  onBlur={addSkills}
                  placeholder={skills.length ? '' : 'TypeScript, React, PostgreSQL'}
                  disabled={skills.length >= 20}
                  className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Press Enter or a comma after each one. Up to 20.
              </p>
            </div>
            <fieldset className="space-y-3">
              <legend className="mb-2 text-sm font-medium">Links</legend>
              {(
                [
                  ['githubUrl', 'GitHub', 'https://github.com/you'],
                  ['linkedinUrl', 'LinkedIn', 'https://www.linkedin.com/in/you'],
                  ['websiteUrl', 'Website', 'https://you.dev']
                ] as const
              ).map(([name, label, placeholder]) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-1">
                      <FormLabel className="text-muted-foreground">{label}</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder={placeholder} {...field} />
                      </FormControl>
                      <FormMessage className="col-start-2" />
                    </FormItem>
                  )}
                />
              ))}
            </fieldset>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileDialog;
