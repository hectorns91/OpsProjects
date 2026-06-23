import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  Input,
  PageShell,
  SearchableSelect,
  Select,
  cn,
} from '@vsbs/nocturne-ui';
import { Bug, Sparkles, SquarePlus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import {
  APP_TYPE_LABEL,
  DEPARTMENTS,
  REQUEST_KIND_LABEL,
  URGENCY_LABEL,
  type AppType,
  type RequestKind,
  type Urgency,
} from '@/domain/types';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

const schema = z
  .object({
    kind: z.enum(['new_app', 'feature', 'bug']),
    title: z.string().min(4, 'Enter a descriptive title'),
    appType: z.enum(['dashboard', 'internal_tool', 'automation', 'form', 'integration', 'other']),
    department: z.string().min(1, 'Select a department'),
    urgency: z.enum(['low', 'medium', 'high']),
    problem: z.string().min(10, 'Describe it in a little more detail'),
    targetUsers: z.string().optional(),
    expectedImpact: z.string().optional(),
    desiredDate: z.string().optional(),
    integrationsText: z.string().optional(),
    targetApplicationId: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.kind === 'new_app') {
      if (!v.targetUsers || v.targetUsers.length < 2)
        ctx.addIssue({ code: 'custom', path: ['targetUsers'], message: 'Indicate who will use it' });
      if (!v.expectedImpact || v.expectedImpact.length < 2)
        ctx.addIssue({ code: 'custom', path: ['expectedImpact'], message: 'Indicate the expected impact' });
    } else if (!v.targetApplicationId) {
      ctx.addIssue({ code: 'custom', path: ['targetApplicationId'], message: 'Select the application this affects' });
    }
  });

type FormValues = z.infer<typeof schema>;

const textareaClass =
  'min-h-[88px] w-full rounded-md border border-input bg-surface-1 px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/40 focus:border-ring focus:ring-2 focus:ring-ring/30';

const KIND_META: Record<RequestKind, { icon: ReactNode; hint: string }> = {
  new_app: { icon: <SquarePlus className="size-4" />, hint: 'Build a brand-new application' },
  feature: { icon: <Sparkles className="size-4" />, hint: 'Add to an existing application' },
  bug: { icon: <Bug className="size-4" />, hint: 'Report a problem in an existing app' },
};

const KINDS = Object.keys(REQUEST_KIND_LABEL) as RequestKind[];

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}

export default function NuevoPedido() {
  const navigate = useNavigate();
  const me = useCurrentUser();
  const submitRequest = useAppStore((s) => s.submitRequest);
  const applications = useAppStore((s) => s.applications);

  const defaultDept = (DEPARTMENTS as readonly string[]).includes(me.department)
    ? me.department
    : DEPARTMENTS[0];

  const appOptions = applications
    .map((a) => ({ value: a.id, label: `${a.code} · ${a.name}` }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: 'new_app',
      title: '',
      appType: 'internal_tool',
      department: defaultDept,
      urgency: 'medium',
      problem: '',
      targetUsers: '',
      expectedImpact: '',
      desiredDate: '',
      integrationsText: '',
      targetApplicationId: '',
    },
  });

  const kind = watch('kind');
  const targetApplicationId = watch('targetApplicationId');
  const isNewApp = kind === 'new_app';

  const onSubmit = (v: FormValues) => {
    const targetApp = applications.find((a) => a.id === v.targetApplicationId);
    submitRequest({
      kind: v.kind,
      title: v.title,
      problem: v.problem,
      targetUsers: v.targetUsers || (targetApp ? `Users of ${targetApp.name}` : ''),
      expectedImpact: v.expectedImpact || '',
      appType: isNewApp ? v.appType : targetApp?.appType ?? 'other',
      urgency: v.urgency,
      department: v.department,
      desiredDate: v.desiredDate || undefined,
      integrations: isNewApp
        ? (v.integrationsText ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      targetApplicationId: isNewApp ? undefined : v.targetApplicationId,
    });
    navigate('/pedidos');
  };

  return (
    <PageShell
      title="New request"
      description={`Tell us what you need. Creating as ${me.name}.`}
      maxWidth="6xl"
    >
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Field label="Request type">
              <div className="grid gap-3 sm:grid-cols-3">
                {KINDS.map((k) => {
                  const active = kind === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setValue('kind', k, { shouldValidate: false })}
                      className={cn(
                        'flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors',
                        active
                          ? 'border-accent bg-accent/10 text-foreground'
                          : 'border-border text-muted-foreground hover:border-muted-foreground/40 hover:bg-surface-2',
                      )}
                    >
                      <span className={cn('flex items-center gap-2 text-sm font-medium', active && 'text-accent')}>
                        {KIND_META[k].icon}
                        {REQUEST_KIND_LABEL[k]}
                      </span>
                      <span className="text-xs text-muted-foreground">{KIND_META[k].hint}</span>
                    </button>
                  );
                })}
              </div>
            </Field>

            {!isNewApp ? (
              <Field label="Target application" error={errors.targetApplicationId?.message}>
                <SearchableSelect
                  options={appOptions}
                  value={targetApplicationId ?? ''}
                  onChange={(v) => setValue('targetApplicationId', v, { shouldValidate: true })}
                  placeholder="Select the application…"
                />
              </Field>
            ) : null}

            <Field label="Title" error={errors.title?.message}>
              <Input
                placeholder={isNewApp ? 'e.g. Request tracking dashboard' : 'e.g. Add CSV export'}
                {...register('title')}
              />
            </Field>

            <div className={cn('grid gap-5', isNewApp ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
              {isNewApp ? (
                <Field label="Application type" error={errors.appType?.message}>
                  <Select {...register('appType')}>
                    {(Object.keys(APP_TYPE_LABEL) as AppType[]).map((t) => (
                      <option key={t} value={t}>
                        {APP_TYPE_LABEL[t]}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              <Field label="Department" error={errors.department?.message}>
                <Select {...register('department')}>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Urgency" error={errors.urgency?.message}>
                <Select {...register('urgency')}>
                  {(Object.keys(URGENCY_LABEL) as Urgency[]).map((u) => (
                    <option key={u} value={u}>
                      {URGENCY_LABEL[u]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field
              label={
                kind === 'bug'
                  ? 'What happens? (include the steps to reproduce)'
                  : kind === 'feature'
                    ? 'What do you want to add, and why?'
                    : 'What problem do you want to solve?'
              }
              error={errors.problem?.message}
            >
              <textarea
                className={textareaClass}
                placeholder={
                  kind === 'bug'
                    ? 'Describe the unexpected behavior and how to trigger it…'
                    : kind === 'feature'
                      ? 'Describe the new capability and the value it adds…'
                      : 'Describe the current situation and the problem…'
                }
                {...register('problem')}
              />
            </Field>

            {isNewApp ? (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Who will use it?" error={errors.targetUsers?.message}>
                    <Input placeholder="e.g. Operations team" {...register('targetUsers')} />
                  </Field>
                  <Field label="Expected impact" error={errors.expectedImpact?.message}>
                    <Input placeholder="e.g. Save 4h/week" {...register('expectedImpact')} />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Desired date (optional)" error={errors.desiredDate?.message}>
                    <Input type="date" {...register('desiredDate')} />
                  </Field>
                  <Field label="Integrations / data sources (optional)">
                    <Input placeholder="e.g. SAP, Snowflake (comma-separated)" {...register('integrationsText')} />
                  </Field>
                </div>
              </>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => navigate('/pedidos')}>
                Cancel
              </Button>
              <Button type="submit">Submit request</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageShell>
  );
}
