import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { supabase } from "@/integrations/supabase/client";
import { agentMessagesSchema, type AgentMessage } from "@/lib/career-agent";
import { interviewCareer } from "@/lib/career-agent.functions";
import type { Suggestion } from "@/lib/fixer";

export function CareerAgent({
  resumeKey,
  active,
  onClose,
  onDraft,
  className = "h-[420px]",
}: {
  resumeKey: string;
  active: Suggestion | undefined;
  onClose?: () => void;
  className?: string;
  onDraft: (suggestion: NonNullable<AgentMessage["suggestion"]>) => void;
}) {
  const interview = useServerFn(interviewCareer);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);
  const mounted = useRef(true);
  useEffect(() => {
    if (!loading && !busy) composer.current?.focus();
  }, [loading, busy]);
  useEffect(() => {
    mounted.current = true;
    const load = async () => {
      setLoading(true);
      setError("");
      const { data } = await supabase.auth.getSession();
      if (!mounted.current) return;
      setSignedIn(!!data.session);
      if (data.session) {
        const { data: row, error } = await supabase
          .from("resume_conversations")
          .select("messages")
          .eq("user_id", data.session.user.id)
          .eq("resume_key", resumeKey)
          .maybeSingle();
        if (!mounted.current) return;
        if (error)
          setError("Your conversation could not be loaded. Close and reopen to try again.");
        else {
          const parsed = agentMessagesSchema.safeParse(row?.messages ?? []);
          if (parsed.success) setMessages(parsed.data);
          else setError("Your saved conversation could not be read.");
        }
      }
      setLoading(false);
      composer.current?.focus();
    };
    void load();
    return () => {
      mounted.current = false;
    };
  }, [resumeKey]);
  const send = async (text: string) => {
    if (busy || !active || !signedIn || !text.trim()) return;
    const savedInput = text.trim();
    const optimistic: AgentMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: savedInput }],
    };
    setMessages((previous) => [...previous, optimistic]);
    setInput("");
    setBusy(true);
    setError("");
    composer.current?.focus();
    try {
      const result = await interview({
        data: {
          resumeKey,
          message: savedInput,
          recommendationId: active.id,
          title: active.title,
          reason: active.detail,
          original: active.original ?? "",
        },
      });
      if (mounted.current) setMessages(result.messages);
    } catch (e) {
      if (mounted.current) {
        setError(
          e instanceof Error ? e.message : "The agent could not reply. Your resume is unchanged.",
        );
        setInput(savedInput);
      }
    } finally {
      if (mounted.current) {
        setBusy(false);
        composer.current?.focus();
      }
    }
  };
  return (
    <div className="min-w-0 overflow-hidden rounded-md border bg-card" aria-label="Career agent">
      <div className="flex items-center justify-between gap-2 border-b p-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-sm bg-primary text-xs font-bold text-primary-foreground">
              DS
            </span>
            Career interviewer
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {active?.title ?? "No open recommendation"}
          </p>
        </div>
        {onClose && <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          title="Return to recommendations"
          aria-label="Return to recommendations"
          disabled={busy}
          onClick={onClose}
        >
          <ArrowLeft />
        </Button>}
      </div>
      {loading ? (
        <p role="status" className="p-4 text-sm text-muted-foreground">
          Opening conversation…
        </p>
      ) : !signedIn ? (
        <div className="space-y-3 p-4">
          <p className="text-sm">Sign in to keep this conversation with your resume.</p>
          <Button asChild>
            <Link to="/auth" search={{ mode: "signup", as: "candidate", redirect: "/check" }}>
              Sign in
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <Conversation className={className}>
            <ConversationContent className="gap-5 p-4">
              {!messages.length && (
                <Message from="assistant">
                  <MessageContent>
                    <MessageResponse>{`Let’s work on “${active?.title ?? "your resume evidence"}”. Tell me about a real project, what you did, and what changed. It’s fine if you don’t have a metric.`}</MessageResponse>
                  </MessageContent>
                </Message>
              )}
              {messages.map((message) => (
                <Message key={message.id} from={message.role}>
                  <MessageContent
                    className={
                      message.role === "user"
                        ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground"
                        : "bg-transparent text-foreground"
                    }
                  >
                    {message.parts.map((part, i) => (
                      <MessageResponse key={i}>{part.text}</MessageResponse>
                    ))}
                    {message.suggestion && (
                      <div className="mt-3 space-y-2 border-l-2 border-primary pl-3">
                        <p className="text-xs font-medium text-muted-foreground">
                          Proposed CV wording · not applied
                        </p>
                        <p className="text-sm">{message.suggestion.text}</p>
                        <Button
                          variant="outline"
                          className="h-10"
                          disabled={message.suggestion.recommendationId !== active?.id || busy}
                          onClick={() => {
                            if (message.suggestion) onDraft(message.suggestion);
                          }}
                        >
                          <Check />
                          Review this draft
                        </Button>
                      </div>
                    )}
                  </MessageContent>
                </Message>
              ))}
              {busy && (
                <Message from="assistant">
                  <MessageContent>
                    <Shimmer>Reviewing your evidence…</Shimmer>
                  </MessageContent>
                </Message>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
          <div className="space-y-2 border-t p-3">
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <PromptInput onSubmit={({ text }) => send(text)}>
              <PromptInputTextarea
                ref={composer}
                aria-label="Your career answer"
                placeholder="What actually happened in your project?"
                value={input}
                maxLength={1600}
                disabled={busy || !active || loading}
                onChange={(e) => setInput(e.target.value)}
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit
                  aria-label="Send answer"
                  status={busy ? "submitted" : "ready"}
                  disabled={busy || loading || !active || !input.trim()}
                  className="h-10 w-10"
                />
              </PromptInputFooter>
            </PromptInput>
            <p className="text-[11px] text-muted-foreground">
              Saved in your account. AI drafts; you approve. Your last checked score stays unchanged
              until rescoring.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
