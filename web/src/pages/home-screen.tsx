import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Copy01, Cube01, HelpCircle, BookOpen01 } from "@untitledui/icons";
import { addCollection, Icon } from "@iconify/react";
import * as logos from "@iconify-json/logos";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { FadeIn, FadeInGroup } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useClipboard } from "@/hooks/use-clipboard";
import { useCreateRegistrationMutation, useHelloQuery, useHealthQuery } from "@/api/hooks";

type RegistrationSubmission = {
    fullName: string;
    email: string;
    eventId?: string;
    amount?: number | null;
};

type DemoFormState = {
    fullName: string;
    email: string;
    eventId: string;
    amount: string;
    notes: string;
};

type SubmissionLogItem = {
    key: string;
    status: string;
    provider: string;
    fullName: string;
    email: string;
    eventId: string | null;
    amount: number | null;
    createdAt: string;
};

type StackItem = {
    icon: string;
    label: string;
    docs: string;
};

type FeatureCard = {
    title: string;
    description: string;
    code: string;
    docs: string;
};

const stackIcons: StackItem[] = [
    { icon: "logos:bun", label: "Bun", docs: "https://bun.sh/docs" },
    {
        icon: "logos:cloudflare",
        label: "Cloudflare",
        docs: "https://developers.cloudflare.com/workers/",
    },
    { icon: "logos:hono", label: "Hono", docs: "https://hono.dev/" },
    { icon: "logos:openapi", label: "OpenAPI", docs: "https://spec.openapis.org/oas/latest.html" },
    { icon: "logos:react", label: "React", docs: "https://react.dev/learn" },
    { icon: "logos:vite", label: "Vite", docs: "https://vite.dev/guide/" },
];

addCollection((logos as { default?: Parameters<typeof addCollection>[0] }).default ?? logos);

const formatJson = (value: unknown) => JSON.stringify(value, null, 2);

const featureCards: FeatureCard[] = [
    {
        title: "Schema-first contracts",
        description:
            "API contracts are generated from your Chanfana routes and then used by an OpenAPI TypeScript client.",
        code: "bun run api:generate",
        docs: "https://www.npmjs.com/package/chanfana",
    },
    {
        title: "Runtime validation + sanitization",
        description: "Request payloads are validated with Zod and sanitized before processing in a class-based route structure.",
        code: "Zod schema in backend routes",
        docs: "https://zod.dev/",
    },
    {
        title: "Doc first workflow",
        description: "The interactive OpenAPI docs are generated from the same schema and always stay in sync with the backend.",
        code: "/docs",
        docs: "backend-docs",
    },
];

export const HomeScreen = () => {
    const clipboard = useClipboard();
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8787";

    const health = useHealthQuery();
    const hello = useHelloQuery();
    const registration = useCreateRegistrationMutation();

    const [formState, setFormState] = useState<DemoFormState>({
        fullName: "Ada Lovelace",
        email: "ada@example.com",
        eventId: "summer-2026",
        amount: "120.50",
        notes: "Example registration for template demo",
    });

    const [formError, setFormError] = useState("");
    const [statusMessage, setStatusMessage] = useState("Connecting to backend services...");
    const [submissionHistory, setSubmissionHistory] = useState<SubmissionLogItem[]>([]);

    const isReady = useMemo(() => health.data && hello.data, [health.data, hello.data]);
    const isBusy = registration.isPending;

    const currentStatus = useMemo(() => {
        if (health.isError || hello.isError) {
            return "API is not reachable right now. Re-run `bun dev:api` and refresh.";
        }

        if (isReady) {
            return "Backend, docs, and validation are all connected.";
        }

        return "Connecting to API services...";
    }, [health.isError, hello.isError, isReady]);

    useEffect(() => {
        setStatusMessage(currentStatus);
    }, [currentStatus]);

    useEffect(() => {
        if (registration.isSuccess && registration.data) {
            const payload = registration.data.registration;
            setSubmissionHistory((prev) => [
                ...prev,
                {
                    key: `${payload.id}-${payload.createdAt}`,
                    status: registration.data.status,
                    provider: registration.data.provider,
                    fullName: payload.fullName,
                    email: payload.email,
                    eventId: payload.eventId,
                    amount: payload.amount,
                    createdAt: payload.createdAt,
                },
            ]);
        }
    }, [registration.isSuccess, registration.data]);

    const submitRegistration = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");

        const amountValue = formState.amount.trim();
        const parsedAmount = amountValue === "" ? null : Number.parseFloat(amountValue);

        if (!formState.fullName.trim() || !formState.email.trim()) {
            setFormError("Full name and email are both required.");
            return;
        }

        if (amountValue !== "" && (Number.isNaN(parsedAmount) || !Number.isFinite(parsedAmount))) {
            setFormError("Amount must be a valid number or left blank.");
            return;
        }

        const requestBody: RegistrationSubmission = {
            fullName: formState.fullName.trim(),
            email: formState.email.toLowerCase().trim(),
            eventId: formState.eventId.trim() || "summer-2026",
            amount: parsedAmount,
        };

        try {
            await registration.mutateAsync(requestBody);
        } catch {
            setFormError(registration.error?.message ? `Submit failed: ${registration.error.message}` : "Could not submit the request.");
        }
    };

    const refreshHealth = () => {
        void health.refetch();
        void hello.refetch();
    };

    return (
        <div className="min-h-screen px-4 py-8">
            <FadeIn className="mx-auto flex w-full max-w-7xl flex-col gap-6 md:gap-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <FadeIn className="space-y-2">
                        <p className="text-sm font-semibold uppercase tracking-wider text-fg-quaternary">Untiflare + Cloudflare Template</p>
                        <h1 className="text-display-sm font-semibold text-primary">Form + API + Docs, all in one local template</h1>
                        <p className="max-w-3xl text-tertiary">
                            A clean starter page that demonstrates a complete app flow: validation, typed API contracts, generated docs, health checks, and
                            reusable Untitled UI components.
                        </p>
                    </FadeIn>

                    <ThemeToggle />
                </div>

                <FadeIn className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {stackIcons.map((item) => (
                        <a
                            key={item.icon}
                            href={item.docs}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-xl bg-bg-tertiary px-3 py-2 text-left text-fg-quaternary transition dark:bg-bg-secondary dark:text-fg-tertiary"
                            title={`Open ${item.label} docs`}
                            aria-label={`Open ${item.label} docs`}
                        >
                            <div className="w-full">
                                <span className="mx-auto mb-1 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                                    <Icon icon={item.icon} width={22} height={22} />
                                </span>
                                <span className="block truncate text-center text-xs font-medium text-secondary">{item.label}</span>
                            </div>
                        </a>
                    ))}
                </FadeIn>

                <section className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
                    <FadeIn direction="up" className="rounded-2xl border border-border-secondary bg-primary p-4 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                            <h2 className="text-lg font-semibold text-primary">Example flow: registration form</h2>
                            <span className="rounded-full border border-border-tertiary px-3 py-1 text-xs font-medium uppercase text-secondary">
                                example template
                            </span>
                        </div>

                        <form className="grid gap-3" onSubmit={submitRegistration}>
                            <div className="grid gap-3 md:grid-cols-2">
                                <Input
                                    label="Full name"
                                    name="fullName"
                                    value={formState.fullName}
                                    onChange={(event) => setFormState((prev) => ({ ...prev, fullName: event.target.value }))}
                                    isRequired
                                    autoComplete="name"
                                />
                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formState.email}
                                    onChange={(event) => setFormState((prev) => ({ ...prev, email: event.target.value }))}
                                    isRequired
                                    autoComplete="email"
                                />
                            </div>

                            <div className="grid gap-3 md:grid-cols-2">
                                <Input
                                    label="Event ID"
                                    name="eventId"
                                    value={formState.eventId}
                                    onChange={(event) => setFormState((prev) => ({ ...prev, eventId: event.target.value }))}
                                    autoComplete="off"
                                />
                                <Input
                                    label="Amount (optional)"
                                    name="amount"
                                    value={formState.amount}
                                    onChange={(event) => setFormState((prev) => ({ ...prev, amount: event.target.value }))}
                                    autoComplete="off"
                                />
                            </div>

                            <TextArea
                                label="Notes"
                                value={formState.notes}
                                rows={3}
                                onChange={(event) => setFormState((prev) => ({ ...prev, notes: event.target.value }))}
                                hint="This helps preview request payloads before submit."
                            />

                            <div className="flex flex-wrap items-center gap-2">
                                <Button type="submit" isDisabled={isBusy} iconLeading={isBusy ? undefined : Check}>
                                    {isBusy ? "Submitting registration..." : "Run example submission"}
                                </Button>
                                <Button type="button" color="secondary" onClick={refreshHealth}>
                                    Refresh backend status
                                </Button>
                                <ButtonUtility
                                    color="secondary"
                                    tooltip="Copy event payload"
                                    icon={clipboard.copied ? Check : Copy01}
                                    onClick={() =>
                                        clipboard.copy(
                                            JSON.stringify(
                                                {
                                                    fullName: formState.fullName,
                                                    email: formState.email.toLowerCase(),
                                                    eventId: formState.eventId || "summer-2026",
                                                    amount: formState.amount || null,
                                                    notes: formState.notes,
                                                },
                                                null,
                                                2,
                                            ),
                                        )
                                    }
                                />
                            </div>

                            <p className="text-sm text-secondary">{statusMessage}</p>
                            {formError && <p className="text-sm text-error-primary">Error: {formError}</p>}
                            {registration.error && !formError && (
                                <p className="text-sm text-error-primary">API Error: {registration.error.message || "Request failed."}</p>
                            )}
                        </form>
                    </FadeIn>

                    <FadeIn delay={0.05} className="rounded-2xl border border-border-secondary bg-primary p-4 sm:p-6">
                        <h2 className="mb-4 text-lg font-semibold text-primary">Backend checkpoints</h2>

                        <FadeInGroup stagger={0.05} className="space-y-2">
                            <p className="text-sm font-medium text-secondary">Health</p>
                            {health.isLoading ? (
                                <div className="h-20 animate-pulse rounded-xl bg-secondary" />
                            ) : (
                                <pre className="max-h-40 overflow-auto rounded-xl bg-secondary p-3 text-xs text-primary">
                                    {health.data ? formatJson(health.data) : "No health payload"}
                                </pre>
                            )}

                            <p className="text-sm font-medium text-secondary">Hello route</p>
                            {hello.isLoading ? (
                                <div className="h-20 animate-pulse rounded-xl bg-secondary" />
                            ) : (
                                <pre className="max-h-40 overflow-auto rounded-xl bg-secondary p-3 text-xs text-primary">
                                    {hello.data ? formatJson(hello.data) : "No hello payload"}
                                </pre>
                            )}
                        </FadeInGroup>

                        <p className="mt-4 text-sm font-medium text-secondary">Last submission</p>
                        {registration.isPending ? (
                            <div className="mt-2 h-14 animate-pulse rounded-xl bg-secondary" />
                        ) : submissionHistory[0] ? (
                            <div className="mt-2 space-y-2 rounded-xl border border-border-tertiary bg-secondary p-3 text-sm text-secondary">
                                <div className="flex flex-wrap gap-2">
                                    <span className="rounded-full border border-border-tertiary px-2 py-0.5 text-xs">{submissionHistory[0].status}</span>
                                    <span className="rounded-full border border-border-tertiary px-2 py-0.5 text-xs">
                                        {submissionHistory[0].provider}
                                    </span>
                                </div>
                                <p className="text-primary">
                                    {submissionHistory[0].fullName} · {submissionHistory[0].email}
                                </p>
                                <p>
                                    Event: {submissionHistory[0].eventId ?? "N/A"} · Amount: {submissionHistory[0].amount ?? "N/A"}
                                </p>
                                <p className="text-xs text-tertiary">at {submissionHistory[0].createdAt}</p>
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-tertiary">No submission yet. Use the form to create your first typed API call.</p>
                        )}
                    </FadeIn>
                </section>

                <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {featureCards.map((item) => (
                        <FadeIn
                            key={item.title}
                            className="flex flex-col justify-between rounded-2xl border border-border-secondary bg-primary p-4"
                        >
                            <p className="text-sm font-semibold text-primary">{item.title}</p>
                            <p className="mt-2 text-sm text-tertiary">{item.description}</p>
                            <p className="mt-3 rounded-lg border border-border-tertiary bg-secondary px-2 py-1.5 text-xs text-fg-secondary break-all">{item.code}</p>
                            <div className="mt-3">
                                <Button
                                    color="link-color"
                                    href={item.docs === "backend-docs" ? `${apiBase}/docs` : item.docs}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Read docs
                                </Button>
                            </div>
                        </FadeIn>
                    ))}
                </section>

                <FadeIn className="rounded-2xl border border-border-secondary bg-primary p-4 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Button href="https://www.untitledui.com/react/docs/introduction" target="_blank" rel="noopener noreferrer" color="link-color" iconLeading={BookOpen01}>
                            Untitled UI docs
                        </Button>
                        <div className="h-px w-full bg-border-secondary sm:h-6 sm:w-px" />
                        <Button href={`${apiBase}/docs`} target="_blank" rel="noopener noreferrer" color="link-color" iconLeading={Cube01}>
                            Backend OpenAPI docs
                        </Button>
                        <div className="h-px w-full bg-border-secondary sm:h-6 sm:w-px" />
                        <Button href="https://github.com/untitleduico/react/issues/" target="_blank" rel="noopener noreferrer" color="link-color" iconLeading={HelpCircle}>
                            Need help
                        </Button>
                    </div>
                    <p className="mt-3 text-xs text-tertiary">Template route: this page is your app shell. Replace sections with your actual workflow as needed.</p>
                </FadeIn>
            </FadeIn>
        </div>
    );
};
