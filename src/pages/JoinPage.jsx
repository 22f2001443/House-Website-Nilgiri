import React, { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Compass,
    ExternalLink,
    HelpCircle,
    Mail,
    Phone,
    User,
} from 'lucide-react';

import client from '../api/client';
import { getCommunityFormUrl } from '../data/communityForms';
import { cn } from '@/lib/utils';
import { fetchCommunity } from '@/api/public';
import { useAsync } from '@/hooks/use-async';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Page, Section } from '@/components/site/layout';
import { CardSkeleton, EmptyState } from '@/components/site/bits';
import { CommunityMark } from '@/components/site/community';

/*
 * /join?community=<id> — a community's Google Form, rebuilt here in glass.
 * Answers are posted to /api/google-forms/submit, which records them in the
 * original form. The community's Join button also passes it in router state,
 * so the header shows before the fetch returns.
 */

const TARGET_STEPS = 3;

/* Split the fields into at most TARGET_STEPS sections of similar size. */
const chunkFields = (fields) => {
    if (!fields.length) return [[]];
    const perStep = Math.max(1, Math.ceil(fields.length / TARGET_STEPS));
    const chunks = [];
    for (let i = 0; i < fields.length; i += perStep) chunks.push(fields.slice(i, i + perStep));
    if (chunks.length > TARGET_STEPS) {
        const last = chunks.pop();
        chunks[chunks.length - 1] = [...chunks[chunks.length - 1], ...last];
    }
    return chunks;
};

const emptyValue = (field) => (field.type === 'checkboxes' ? [] : '');

const isBlank = (value) => (Array.isArray(value) ? value.length === 0 : !String(value ?? '').trim());

const iconFor = (field) => {
    const t = field.title.toLowerCase();
    if (t.includes('email') || t.includes('mail')) return Mail;
    if (t.includes('name')) return User;
    if (['phone', 'mobile', 'contact', 'whatsapp'].some((w) => t.includes(w))) return Phone;
    if (t.includes('date') || field.type === 'date') return Calendar;
    if (t.includes('time') || field.type === 'time') return Clock;
    return HelpCircle;
};

/* The form's confirmation message may carry HTML: keep its text and line
   breaks only. DOMParser builds an inert document, so nothing in it runs. */
const plainText = (html) => {
    if (!html) return '';
    const withBreaks = String(html).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
    return (new DOMParser().parseFromString(withBreaks, 'text/html').body.textContent || '').trim();
};

/* State from the Join button: either the new community shape or the old one. */
const fromRouterState = (c) =>
    c
        ? {
              id: c.id,
              name: c.name || 'Community',
              description: c.description || '',
              image: c.image || '',
              category: c.category || '',
              joiningForm: c.joiningForm || c.joining_form || '',
          }
        : null;

const Required = () => (
    <span aria-hidden="true" className="text-[#C9381C]">
        *
    </span>
);

const optionCard =
    'glass-panel flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm text-ink-2 transition-shadow [--panel-fill:rgba(255,255,255,.66)] has-[[data-state=checked]]:text-ink has-[[data-state=checked]]:shadow-[0_0_0_2px_#1DB86B,0_8px_16px_-10px_rgba(27,184,107,.6)]';

/* One question, in the control that fits its Google Forms type. */
const Field = ({ field, value, onChange }) => {
    const id = `field-${field.entryId}`;
    const title = (
        <>
            {field.title}
            {field.required ? <Required /> : null}
        </>
    );

    const choices = field.options || [];

    if (field.type === 'multiple_choice' || (field.type === 'linear_scale' && choices.length)) {
        const scale = field.type === 'linear_scale';
        return (
            <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-2 flex items-center gap-1 p-0 text-sm font-semibold text-ink-2">{title}</legend>
                <RadioGroup
                    value={value}
                    onValueChange={onChange}
                    aria-required={field.required}
                    className={cn('gap-2', scale ? 'grid-cols-[repeat(auto-fit,minmax(48px,1fr))]' : 'sm:grid-cols-2')}
                >
                    {choices.map((option) => (
                        <label key={option} className={cn(optionCard, scale && 'flex-col justify-center gap-1.5 px-2 text-center')}>
                            <RadioGroupItem value={option} className="size-5 border-2" />
                            <span>{option}</span>
                        </label>
                    ))}
                </RadioGroup>
            </fieldset>
        );
    }

    if (field.type === 'checkboxes') {
        const list = Array.isArray(value) ? value : [];
        return (
            <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-2 flex items-center gap-1 p-0 text-sm font-semibold text-ink-2">{title}</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                    {choices.map((option) => (
                        <label key={option} className={optionCard}>
                            <Checkbox
                                checked={list.includes(option)}
                                onCheckedChange={(on) => onChange(on ? [...list, option] : list.filter((v) => v !== option))}
                            />
                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
        );
    }

    if (field.type === 'dropdown') {
        return (
            <div className="flex flex-col gap-2">
                <Label htmlFor={id}>{title}</Label>
                <Select value={value || undefined} onValueChange={onChange}>
                    <SelectTrigger id={id} aria-required={field.required} className="w-full">
                        <SelectValue placeholder="Choose an option" />
                    </SelectTrigger>
                    <SelectContent>
                        {choices.map((option) => (
                            <SelectItem key={option} value={option}>
                                {option}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        );
    }

    if (field.type === 'paragraph') {
        return (
            <div className="flex flex-col gap-2">
                <Label htmlFor={id}>{title}</Label>
                <Textarea id={id} required={field.required} value={value} onChange={(e) => onChange(e.target.value)} />
            </div>
        );
    }

    const type = field.type === 'date' ? 'date' : field.type === 'time' ? 'time' : 'text';
    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={id}>{title}</Label>
            <Input
                id={id}
                size="sm"
                type={type}
                required={field.required}
                autoComplete="off"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                leading={React.createElement(iconFor(field), {
                    'aria-hidden': true,
                    size: 16,
                    className: 'shrink-0 text-ink-3',
                })}
                className="pr-4"
            />
        </div>
    );
};

/* Segmented progress, one segment per section. */
const StepProgress = ({ total, current }) =>
    total > 1 ? (
        <div className="flex items-center gap-3">
            <div
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={total}
                aria-valuenow={current + 1}
                aria-label="Form progress"
                className="flex flex-1 gap-1.5"
            >
                {Array.from({ length: total }).map((_, i) => (
                    <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= current ? 'gloss-on' : 'glass-track')} />
                ))}
            </div>
            <span className="shrink-0 text-xs font-medium text-ink-3">
                Section {current + 1} of {total}
            </span>
        </div>
    ) : null;

/* The form itself. Keyed by form URL, so its state starts fresh per form. */
const JoinForm = ({ schema, formUrl, communityName }) => {
    const fields = useMemo(() => schema?.fields || [], [schema]);
    const steps = useMemo(() => chunkFields(fields), [fields]);
    const [answers, setAnswers] = useState({});
    const [step, setStep] = useState(0);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(null);

    const valueOf = (field) => answers[field.entryId] ?? emptyValue(field);
    const active = steps[step] || [];
    const last = step >= steps.length - 1;

    const check = (list) => {
        const missing = list.find((f) => f.required && isBlank(valueOf(f)));
        setError(missing ? `Please answer: ${missing.title}` : '');
        return !missing;
    };

    const next = () => check(active) && setStep((s) => Math.min(s + 1, steps.length - 1));
    const back = () => {
        setError('');
        setStep((s) => Math.max(s - 1, 0));
    };

    const submit = async (event) => {
        event.preventDefault();
        if (!last) return next();
        if (!check(active)) return;
        try {
            setSubmitting(true);
            setError('');
            const all = Object.fromEntries(fields.map((f) => [f.entryId, valueOf(f)]));
            const res = await client.post('/google-forms/submit', { formUrl, answers: all });
            setDone({ message: plainText(res.data?.confirmationMessage) });
        } catch (err) {
            console.error('Submit failed:', err);
            setError('Submission failed. Please check your answers and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (done) {
        return (
            <div role="status" className="flex flex-col items-center py-6 text-center">
                <span className="gloss-on grid size-12 place-items-center rounded-full text-white">
                    <CheckCircle2 aria-hidden="true" size={24} />
                </span>
                <h2 className="mt-4 font-display text-xl font-semibold text-ink">Application sent</h2>
                <p className="mt-1.5 max-w-[420px] whitespace-pre-line text-[15px] text-ink-3">
                    {done.message || `Your answers have been recorded in ${communityName}'s Google Form.`}
                </p>
                <Button asChild variant="glass" className="mt-5">
                    <Link to="/community">Back to communities</Link>
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <StepProgress total={steps.length} current={step} />

            {active.length ? (
                <div key={step} className="flex flex-col gap-5">
                    {active.map((field) => (
                        <Field
                            key={field.entryId}
                            field={field}
                            value={valueOf(field)}
                            onChange={(v) => setAnswers((a) => ({ ...a, [field.entryId]: v }))}
                        />
                    ))}
                </div>
            ) : (
                <p className="text-sm text-ink-3">This form has no questions yet. Use the Google Form link above.</p>
            )}

            {error ? (
                <p role="alert" className="glass-panel rounded-2xl px-4 py-2.5 text-sm font-medium text-[#B42318] [--panel-fill:rgba(255,236,232,.85)]">
                    {error}
                </p>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2.5">
                {step > 0 ? (
                    <Button variant="glass" onClick={back}>
                        Back
                    </Button>
                ) : null}
                <Button type="submit" variant="blue" disabled={submitting || !active.length}>
                    {last ? (submitting ? 'Sending…' : 'Submit') : 'Next'}
                </Button>
            </div>
        </form>
    );
};

const NotFound = () => (
    <Page>
        <Section className="pt-10">
            <EmptyState
                icon={Compass}
                title="Pick a community first"
                headingLevel="h1"
                action={
                    <Button asChild variant="blue">
                        <Link to="/community">Browse communities</Link>
                    </Button>
                }
            >
                Community applications open from a community's Join button.
            </EmptyState>
        </Section>
    </Page>
);

const JoinPage = () => {
    const location = useLocation();
    const [params] = useSearchParams();

    const stateCommunity = location.state?.fromJoinButton ? fromRouterState(location.state.community) : null;
    const id = params.get('community') || (stateCommunity?.id != null ? String(stateCommunity.id) : null);

    const fetched = useAsync(() => (id ? fetchCommunity(id) : Promise.resolve(null)), [id], null);
    const community = fetched.data || stateCommunity;
    const formUrl = community ? community.joiningForm || getCommunityFormUrl(community.name) || '' : '';

    const schemaState = useAsync(
        () => (formUrl ? client.get('/google-forms/schema', { params: { formUrl } }).then((r) => r.data) : Promise.resolve(null)),
        [formUrl],
        null
    );

    if (!id && !stateCommunity) return <NotFound />;

    const loadingCommunity = fetched.loading && !community;
    const loadingForm = Boolean(formUrl) && schemaState.loading;

    let body;
    if (loadingCommunity || loadingForm) {
        body = <p className="text-sm text-ink-3">Loading the application form…</p>;
    } else if (!community) {
        body = <p role="alert" className="text-sm text-ink-3">This community couldn't be found. Pick it again from the communities page.</p>;
    } else if (!formUrl) {
        body = <p className="text-sm text-ink-3">This community isn't taking applications right now.</p>;
    } else if (schemaState.error || !schemaState.data) {
        body = (
            <p role="alert" className="text-sm text-ink-3">
                The form couldn't be loaded here. You can still apply on Google Forms.
            </p>
        );
    } else {
        body = <JoinForm key={formUrl} schema={schemaState.data} formUrl={formUrl} communityName={community.name} />;
    }

    return (
        <Page>
            <Section className="pb-4 pt-6 sm:pt-10">
                <Button asChild variant="glass" size="sm">
                    <Link to="/community">
                        <ArrowLeft aria-hidden="true" size={14} /> Communities
                    </Link>
                </Button>

                {loadingCommunity ? (
                    <CardSkeleton className="mt-6 min-h-[96px] max-w-[560px] rounded-[22px]" />
                ) : community ? (
                    <div className="mt-6 flex items-start gap-4">
                        <CommunityMark community={community} size="lg" />
                        <div className="min-w-0">
                            <p className="m-0 text-xs font-semibold uppercase tracking-[.12em] text-leaf">Join a community</p>
                            <h1 className="mt-1.5 font-display text-[clamp(28px,3.6vw,40px)] font-bold leading-[1.1] tracking-[-.02em] text-ink">
                                {community.name}
                            </h1>
                            {community.description ? (
                                <p className="mt-2 max-w-[560px] text-[15px] leading-relaxed text-ink-3">{community.description}</p>
                            ) : null}
                        </div>
                    </div>
                ) : null}
            </Section>

            <Section className="pt-2">
                <Card radius="lg" padding="none" className="max-w-[720px] gap-5 p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                            <Badge dot="live">Application</Badge>
                            <Badge>Answers go to the community's Google Form</Badge>
                        </div>
                        {formUrl ? (
                            <a
                                href={formUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-link no-underline hover:text-link-hover"
                            >
                                Open in Google Forms <ExternalLink aria-hidden="true" size={12} />
                            </a>
                        ) : null}
                    </div>
                    {body}
                </Card>
            </Section>
        </Page>
    );
};

export default JoinPage;
