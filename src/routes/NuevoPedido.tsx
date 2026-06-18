import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  Input,
  PageShell,
  Select,
  cn,
} from '@vsbs/portal-ui';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { APP_TYPE_LABEL, DEPARTMENTS, URGENCY_LABEL, type AppType, type Urgency } from '@/domain/types';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

const schema = z.object({
  title: z.string().min(4, 'Enter a descriptive title'),
  appType: z.enum(['dashboard', 'internal_tool', 'automation', 'form', 'integration', 'other']),
  department: z.string().min(1, 'Select a department'),
  urgency: z.enum(['low', 'medium', 'high']),
  problem: z.string().min(10, 'Describe the problem to solve'),
  targetUsers: z.string().min(2, 'Indicate who will use it'),
  expectedImpact: z.string().min(2, 'Indicate the expected impact'),
  desiredDate: z.string().optional(),
  integrationsText: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const textareaClass =
  'min-h-[88px] w-full rounded-md border border-input bg-surface-1 px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/40 focus:border-ring focus:ring-2 focus:ring-ring/30';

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

  const defaultDept = (DEPARTMENTS as readonly string[]).includes(me.department)
    ? me.department
    : DEPARTMENTS[0];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      appType: 'internal_tool',
      department: defaultDept,
      urgency: 'medium',
      problem: '',
      targetUsers: '',
      expectedImpact: '',
      desiredDate: '',
      integrationsText: '',
    },
  });

  const onSubmit = (v: FormValues) => {
    submitRequest({
      title: v.title,
      problem: v.problem,
      targetUsers: v.targetUsers,
      expectedImpact: v.expectedImpact,
      appType: v.appType,
      urgency: v.urgency,
      department: v.department,
      desiredDate: v.desiredDate || undefined,
      integrations: (v.integrationsText ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    navigate('/pedidos');
  };

  return (
    <PageShell
      title="New request"
      description={`Tell us what application you need. Creating as ${me.name}.`}
      maxWidth="6xl"
    >
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Field label="Title" error={errors.title?.message}>
              <Input placeholder="e.g. Request tracking dashboard" {...register('title')} />
            </Field>

            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Application type" error={errors.appType?.message}>
                <Select {...register('appType')}>
                  {(Object.keys(APP_TYPE_LABEL) as AppType[]).map((t) => (
                    <option key={t} value={t}>
                      {APP_TYPE_LABEL[t]}
                    </option>
                  ))}
                </Select>
              </Field>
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

            <Field label="What problem do you want to solve?" error={errors.problem?.message}>
              <textarea
                className={textareaClass}
                placeholder="Describe the current situation and the problem…"
                {...register('problem')}
              />
            </Field>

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
