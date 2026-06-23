import { Avatar, Button, Input } from '@vsbs/nocturne-ui';
import { useState } from 'react';
import type { Comment } from '@/domain/types';
import { relativeTime } from '@/lib/format';
import { useAppStore, userById } from '@/store/useAppStore';

interface CommentsProps {
  comments: Comment[];
  onAdd: (body: string) => void;
}

/** Reusable comment thread (requests and applications). */
export function Comments({ comments, onAdd }: CommentsProps) {
  const users = useAppStore((s) => s.users);
  const [text, setText] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    onAdd(body);
    setText('');
  };

  return (
    <div className="space-y-3">
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      ) : (
        comments.map((c) => {
          const u = userById(users, c.authorId);
          return (
            <div key={c.id} className="flex gap-3">
              <Avatar size="sm" initials={u?.initials} alt={u?.name} />
              <div className="min-w-0">
                <div className="text-sm">
                  <span className="font-medium">{u?.name ?? 'User'}</span>{' '}
                  <span className="text-xs text-muted-foreground">{relativeTime(c.createdAt)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{c.body}</p>
              </div>
            </div>
          );
        })
      )}
      <form onSubmit={submit} className="flex gap-2 pt-1">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" />
        <Button type="submit" size="sm" disabled={!text.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
