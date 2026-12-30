
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./conversation.css";
import {
  ArrowLeft,
  Send,
  RefreshCw,
  UserRound,
  MessageCircle,
  Handshake,
  CalendarDays,
  Coins,
  Banknote,
  Clock3,
  Check,
  X,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  sender_id: string;
  body: string;
  message_type: string;
  created_at: string;
};

type Participant = {
  user_id: string;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
};

type ExchangeProposal = {
  id: string;
  sender_id: string;
  recipient_id: string;
  offered_service_id: string | null;
  requested_service_id: string | null;
  offered_description: string | null;
  requested_description: string | null;
  exchange_method: "direct_swap" | "cash" | "skill_credits" | "hybrid";
  offered_value: number | null;
  requested_value: number | null;
  cash_amount: number | null;
  credit_amount: number | null;
  currency: string;
  terms: string | null;
  proposed_deadline: string | null;
  expires_at: string | null;
  status: "pending" | "accepted" | "rejected" | "withdrawn" | "expired";
  created_at: string;
};

const methodLabels: Record<string, string> = {
  direct_swap: "Direct skill swap",
  cash: "Cash exchange",
  skill_credits: "Skill Credits",
  hybrid: "Hybrid exchange",
};

export default function ConversationClient({
  conversationId,
}: {
  conversationId: string;
}) {
  const supabase = createClient();
  const router = useRouter();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState("");
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [exchangeIds, setExchangeIds] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [proposals, setProposals] = useState<ExchangeProposal[]>([]);
  const [proposalLoading, setProposalLoading] = useState(false);
  const [showProposalForm, setShowProposalForm] = useState(false);

  const [proposalMethod, setProposalMethod] = useState<
    "direct_swap" | "cash" | "skill_credits" | "hybrid"
  >("direct_swap");

  const [offeredDescription, setOfferedDescription] = useState("");
  const [requestedDescription, setRequestedDescription] = useState("");
  const [cashAmount, setCashAmount] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [proposalTerms, setProposalTerms] = useState("");
  const [proposalDeadline, setProposalDeadline] = useState("");
  const [submittingProposal, setSubmittingProposal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadConversation = useCallback(async () => {
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    setUserId(user.id);

    const { data: membership, error: membershipError } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (membershipError || !membership) {
      setError("Conversation not found or you don't have access.");
      setLoading(false);
      return;
    }

    const { data: members, error: membersError } = await supabase
      .from("conversation_members")
      .select("user_id")
      .eq("conversation_id", conversationId);

    if (membersError) {
      setError(membersError.message);
      setLoading(false);
      return;
    }

    const otherUserId = (members ?? []).find(
      (member) => member.user_id !== user.id
    )?.user_id;

    if (otherUserId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url")
        .eq("id", otherUserId)
        .maybeSingle();

      setParticipant({
        user_id: otherUserId,
        full_name: profile?.full_name || "SkillSwap member",
        username: profile?.username || null,
        avatar_url: profile?.avatar_url || null,
      });
    }

    const { data: conversationMessages, error: messagesError } =
      await supabase
        .from("messages")
        .select("id, sender_id, body, message_type, created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

    if (messagesError) {
      setError(messagesError.message);
    } else {
      setMessages(conversationMessages ?? []);
    }

    const { data: conversationProposals, error: proposalsError } =
      await supabase
        .from("exchange_proposals")
        .select(`
          id,
          sender_id,
          recipient_id,
          offered_service_id,
          requested_service_id,
          offered_description,
          requested_description,
          exchange_method,
          offered_value,
          requested_value,
          cash_amount,
          credit_amount,
          currency,
          terms,
          proposed_deadline,
          expires_at,
          status,
          created_at
        `)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false });

    if (proposalsError) {
      setError(proposalsError.message);
    } else {
      setProposals(conversationProposals ?? []);
    }

    setLoading(false);
  }, [conversationId, router, supabase]);

  useEffect(() => {
    loadConversation();

    const channel = supabase
      .channel(`conversation-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;

          setMessages((current) => {
            if (current.some((message) => message.id === newMessage.id)) {
              return current;
            }

            return [...current, newMessage];
          });
        }
      )
      .subscribe();

    const proposalChannel = supabase
      .channel(`exchange-proposals-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "exchange_proposals",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          loadConversation();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(proposalChannel);
    };
  }, [conversationId, loadConversation, supabase]);

  useEffect(() => {
    async function loadExchangeIds() {
      const acceptedIds = proposals
        .filter((proposal) => proposal.status === "accepted")
        .map((proposal) => proposal.id);

      if (acceptedIds.length === 0) {
        setExchangeIds({});
        return;
      }

      const { data, error } = await supabase
        .from("exchange_agreements")
        .select("id, proposal_id")
        .in("proposal_id", acceptedIds);

      if (error) {
        console.error("Could not load exchange agreements:", error.message);
        return;
      }

      const ids: Record<string, string> = {};

      for (const agreement of data || []) {
        ids[agreement.proposal_id] = agreement.id;
      }

      setExchangeIds(ids);
    }

    loadExchangeIds();
  }, [proposals, supabase]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, proposals]);

  async function sendMessage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body = text.trim();

    if (!body || !userId || sending) return;

    setSending(true);
    setError("");

    const { error: sendError } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: userId,
      message_type: "text",
      body,
    });

    setSending(false);

    if (sendError) {
      setError(sendError.message);
      return;
    }

    setText("");
    await loadConversation();
  }

  async function submitProposal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId || !participant || submittingProposal) return;

    if (!offeredDescription.trim() || !requestedDescription.trim()) {
      setError("Please describe what you are offering and requesting.");
      return;
    }

    const cash = Number(cashAmount);
    const credits = Number(creditAmount);

    if (
      (proposalMethod === "cash" || proposalMethod === "hybrid") &&
      (!cashAmount || !Number.isFinite(cash) || cash <= 0)
    ) {
      setError("Enter a valid cash amount.");
      return;
    }

    if (
      (proposalMethod === "skill_credits" || proposalMethod === "hybrid") &&
      (!creditAmount || !Number.isFinite(credits) || credits <= 0)
    ) {
      setError("Enter a valid Skill Credits amount.");
      return;
    }

    setSubmittingProposal(true);
    setError("");

    const { error: proposalError } = await supabase
      .from("exchange_proposals")
      .insert({
        conversation_id: conversationId,
        sender_id: userId,
        recipient_id: participant.user_id,
        exchange_method: proposalMethod,
        offered_description: offeredDescription.trim(),
        requested_description: requestedDescription.trim(),
        cash_amount:
          proposalMethod === "cash" || proposalMethod === "hybrid"
            ? cash
            : null,
        credit_amount:
          proposalMethod === "skill_credits" || proposalMethod === "hybrid"
            ? credits
            : null,
        currency: "NGN",
        terms: proposalTerms.trim() || null,
        proposed_deadline: proposalDeadline
          ? new Date(`${proposalDeadline}T23:59:59`).toISOString()
          : null,
        status: "pending",
      });

    setSubmittingProposal(false);

    if (proposalError) {
      setError(proposalError.message);
      return;
    }

    setOfferedDescription("");
    setRequestedDescription("");
    setCashAmount("");
    setCreditAmount("");
    setProposalTerms("");
    setProposalDeadline("");
    setProposalMethod("direct_swap");
    setShowProposalForm(false);

    await loadConversation();
  }

  async function respondToProposal(
    proposalId: string,
    decision: "accept" | "reject"
  ) {
    setProposalLoading(true);
    setError("");

    const response = decision === "accept" ? "accepted" : "rejected";

    const { error: responseError } = await supabase.rpc(
      "respond_to_exchange_proposal",
      {
        p_proposal_id: proposalId,
        p_response: response,
      }
    );

    if (responseError) {
      setProposalLoading(false);
      setError(responseError.message);
      return;
    }

    if (decision === "accept") {
      const { data: exchangeId, error: agreementError } = await supabase.rpc(
        "create_exchange_agreement",
        {
          p_proposal_id: proposalId,
        }
      );

      if (agreementError || !exchangeId) {
        setProposalLoading(false);
        setError(
          "Proposal accepted, but agreement creation needs attention: " +
            (agreementError?.message || "No exchange ID was returned.")
        );
        await loadConversation();
        return;
      }

      window.location.href = `/dashboard/exchanges/${exchangeId}`;
      return;
    }

    setProposalLoading(false);
    await loadConversation();
  }

  async function withdrawProposal(proposalId: string) {
    setProposalLoading(true);
    setError("");

    const { error: withdrawError } = await supabase.rpc(
      "withdraw_exchange_proposal",
      {
        p_proposal_id: proposalId,
      }
    );

    setProposalLoading(false);

    if (withdrawError) {
      setError(withdrawError.message);
      return;
    }

    await loadConversation();
  }

  if (loading) {
    return (
      <main className="ss-chat-page">
        <div className="ss-chat-loading">
          <div className="ss-chat-loader" />
          <p>Preparing your conversation...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="ss-chat-page">
      <div className="ss-chat-layout">
        <header className="ss-chat-header">
          <Link
            href="/dashboard/messages"
            className="ss-chat-back"
            aria-label="Back to messages"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="ss-chat-person-avatar">
            {participant?.avatar_url ? (
              <img src={participant.avatar_url} alt="" />
            ) : (
              <UserRound size={23} />
            )}
          </div>

          <div className="ss-chat-person">
            <strong>{participant?.full_name || "SkillSwap member"}</strong>
            <span>
              {participant?.username
                ? `@${participant.username}`
                : "SkillSwap conversation"}
            </span>
          </div>

          <div className="ss-chat-header-actions">
            <span className="ss-chat-secure">
              <ShieldCheck size={15} />
              SkillSwap chat
            </span>
            <button
              type="button"
              className="ss-chat-refresh"
              onClick={loadConversation}
              aria-label="Refresh conversation"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        {error && (
          <div className="ss-chat-error">
            <X size={17} />
            <span>{error}</span>
          </div>
        )}

        <section className="ss-chat-messages">
          <div className="ss-chat-intro">
            <div className="ss-chat-intro-icon">
              <MessageCircle size={22} />
            </div>
            <h2>Your SkillSwap conversation</h2>
            <p>
              Connect, discuss the details, and build an agreement before
              starting an exchange.
            </p>
          </div>

          {proposals.length > 0 && (
            <div className="ss-chat-proposals">
              <div className="ss-chat-section-heading">
                <div>
                  <span className="ss-chat-eyebrow">WORK TOGETHER</span>
                  <h3>Exchange proposals</h3>
                </div>
                <span className="ss-chat-count">{proposals.length}</span>
              </div>

              {proposals.map((proposal) => {
                const sentByMe = proposal.sender_id === userId;
                const canRespond =
                  proposal.recipient_id === userId &&
                  proposal.status === "pending";

                return (
                  <article className="ss-proposal-card" key={proposal.id}>
                    <div className="ss-proposal-top">
                      <div className="ss-proposal-icon">
                        <Handshake size={20} />
                      </div>
                      <div className="ss-proposal-title">
                        <strong>
                          {sentByMe ? "Your proposal" : "Proposal received"}
                        </strong>
                        <span>
                          {new Date(proposal.created_at).toLocaleDateString(
                            "en-NG",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>
                      <span
                        className={`ss-proposal-status ss-status-${proposal.status}`}
                      >
                        {proposal.status.replace("_", " ")}
                      </span>
                    </div>

                    <div className="ss-proposal-method">
                      <Handshake size={15} />
                      {methodLabels[proposal.exchange_method] ||
                        proposal.exchange_method.replace("_", " ")}
                    </div>

                    <div className="ss-proposal-exchange">
                      <div>
                        <span>OFFERING</span>
                        <p>{proposal.offered_description || "Not specified"}</p>
                      </div>
                      <div className="ss-proposal-arrow">↔</div>
                      <div>
                        <span>REQUESTING</span>
                        <p>{proposal.requested_description || "Not specified"}</p>
                      </div>
                    </div>

                    {(proposal.cash_amount !== null ||
                      proposal.credit_amount !== null) && (
                      <div className="ss-proposal-values">
                        {proposal.cash_amount !== null && (
                          <div>
                            <Banknote size={16} />
                            <span>
                              {proposal.currency}{" "}
                              {Number(proposal.cash_amount).toLocaleString()}
                            </span>
                          </div>
                        )}
                        {proposal.credit_amount !== null && (
                          <div>
                            <Coins size={16} />
                            <span>
                              {Number(proposal.credit_amount).toLocaleString()}{" "}
                              Credits
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {proposal.proposed_deadline && (
                      <div className="ss-proposal-detail">
                        <CalendarDays size={16} />
                        <span>
                          Proposed completion:{" "}
                          {new Date(
                            proposal.proposed_deadline
                          ).toLocaleDateString("en-NG")}
                        </span>
                      </div>
                    )}

                    {proposal.terms && (
                      <div className="ss-proposal-terms">
                        <FileText size={16} />
                        <div>
                          <strong>Additional terms</strong>
                          <p>{proposal.terms}</p>
                        </div>
                      </div>
                    )}

                    {canRespond && (
                      <div className="ss-proposal-actions">
                        <button
                          type="button"
                          className="ss-proposal-accept"
                          disabled={proposalLoading}
                          onClick={() =>
                            respondToProposal(proposal.id, "accept")
                          }
                        >
                          <Check size={17} />
                          Accept proposal
                        </button>
                        <button
                          type="button"
                          className="ss-proposal-reject"
                          disabled={proposalLoading}
                          onClick={() =>
                            respondToProposal(proposal.id, "reject")
                          }
                        >
                          <X size={17} />
                          Reject
                        </button>
                      </div>
                    )}

                    {sentByMe && proposal.status === "pending" && (
                      <button
                        type="button"
                        className="ss-proposal-withdraw"
                        disabled={proposalLoading}
                        onClick={() => withdrawProposal(proposal.id)}
                      >
                        Withdraw proposal
                      </button>
                    )}

                    {proposal.status === "accepted" &&
                      exchangeIds[proposal.id] && (
                        <Link
                          href={`/dashboard/exchanges/${exchangeIds[proposal.id]}`}
                          className="ss-proposal-open"
                        >
                          <Handshake size={17} />
                          Open exchange workspace
                        </Link>
                      )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="ss-chat-date-divider">
            <span>MESSAGES</span>
          </div>

          {messages.length === 0 ? (
            <div className="ss-chat-empty">
              <div className="ss-chat-empty-icon">
                <MessageCircle size={28} />
              </div>
              <h3>Start the conversation</h3>
              <p>
                Say hello, discuss the service, and explore how you can work
                together.
              </p>
            </div>
          ) : (
            <div className="ss-chat-message-list">
              {messages.map((message) => {
                const ownMessage = message.sender_id === userId;

                return (
                  <div
                    key={message.id}
                    className={`ss-chat-message ${
                      ownMessage ? "ss-chat-own" : "ss-chat-other"
                    }`}
                  >
                    {!ownMessage && (
                      <div className="ss-chat-message-avatar">
                        {participant?.avatar_url ? (
                          <img src={participant.avatar_url} alt="" />
                        ) : (
                          <UserRound size={16} />
                        )}
                      </div>
                    )}

                    <div className="ss-chat-message-content">
                      <div className="ss-chat-bubble">{message.body}</div>
                      <small>
                        {new Date(message.created_at).toLocaleTimeString(
                          "en-NG",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div ref={bottomRef} />
        </section>

        <div className="ss-chat-proposal-toolbar">
          <div>
            <Handshake size={19} />
            <div>
              <strong>Ready to make an offer?</strong>
              <span>Send a structured exchange proposal.</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProposalForm(!showProposalForm)}
          >
            {showProposalForm ? (
              <>
                <X size={17} /> Close
              </>
            ) : (
              <>
                <span>+</span> Make proposal
              </>
            )}
          </button>
        </div>

        {showProposalForm && (
          <form className="ss-chat-proposal-form" onSubmit={submitProposal}>
            <div className="ss-chat-form-heading">
              <div className="ss-chat-form-icon">
                <Handshake size={22} />
              </div>
              <div>
                <h3>Create an exchange proposal</h3>
                <p>Clearly outline your offer and what you expect in return.</p>
              </div>
            </div>

            <label htmlFor="proposal-method">Exchange method</label>
            <select
              id="proposal-method"
              value={proposalMethod}
              onChange={(e) =>
                setProposalMethod(e.target.value as typeof proposalMethod)
              }
            >
              <option value="direct_swap">Direct service swap</option>
              <option value="skill_credits">Skill Credits</option>
              <option value="cash">Cash payment</option>
              <option value="hybrid">Hybrid exchange</option>
            </select>

            <div className="ss-chat-form-grid">
              <div className="ss-chat-form-field">
                <label htmlFor="offered-description">What are you offering?</label>
                <textarea
                  id="offered-description"
                  value={offeredDescription}
                  onChange={(e) => setOfferedDescription(e.target.value)}
                  placeholder="Describe the service or value you are offering..."
                  required
                />
              </div>

              <div className="ss-chat-form-field">
                <label htmlFor="requested-description">
                  What are you requesting?
                </label>
                <textarea
                  id="requested-description"
                  value={requestedDescription}
                  onChange={(e) => setRequestedDescription(e.target.value)}
                  placeholder="Describe what you expect in return..."
                  required
                />
              </div>
            </div>

            {(proposalMethod === "cash" || proposalMethod === "hybrid") && (
              <div className="ss-chat-form-field">
                <label htmlFor="cash-amount">Cash amount (NGN)</label>
                <input
                  id="cash-amount"
                  type="number"
                  min="1"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>
            )}

            {(proposalMethod === "skill_credits" ||
              proposalMethod === "hybrid") && (
              <div className="ss-chat-form-field">
                <label htmlFor="credit-amount">Skill Credits amount</label>
                <input
                  id="credit-amount"
                  type="number"
                  min="1"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  placeholder="Enter credits"
                  required
                />
              </div>
            )}

            <div className="ss-chat-form-field">
              <label htmlFor="proposal-deadline">
                <Clock3 size={15} /> Proposed completion date (optional)
              </label>
              <input
                id="proposal-deadline"
                type="date"
                value={proposalDeadline}
                onChange={(e) => setProposalDeadline(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="ss-chat-form-field">
              <label htmlFor="proposal-terms">Additional terms (optional)</label>
              <textarea
                id="proposal-terms"
                value={proposalTerms}
                onChange={(e) => setProposalTerms(e.target.value)}
                placeholder="Mention deadlines, revisions, deliverables or other conditions..."
              />
            </div>

            <div className="ss-chat-form-bottom">
              <p>
                <ShieldCheck size={16} />
                Review the terms carefully before accepting an offer.
              </p>
              <button type="submit" disabled={submittingProposal}>
                {submittingProposal ? (
                  "Submitting..."
                ) : (
                  <>
                    <Send size={17} />
                    Send proposal
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <form className="ss-chat-composer" onSubmit={sendMessage}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message ${participant?.full_name || "your SkillSwap partner"}...`}
            rows={2}
            maxLength={5000}
          />
          <button type="submit" disabled={sending || !text.trim()}>
            {sending ? (
              <RefreshCw size={18} className="ss-chat-spin" />
            ) : (
              <Send size={18} />
            )}
            <span>{sending ? "Sending..." : "Send message"}</span>
          </button>
        </form>

        <footer className="ss-chat-footer">
          <ShieldCheck size={15} />
          Keep your exchange discussions and agreements on SkillSwap.
        </footer>
      </div>
    </main>
  );
}
