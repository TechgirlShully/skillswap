
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  XCircle,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Agreement = {
  id: string;
  proposal_id: string;
  conversation_id: string;
  initiator_id: string;
  recipient_id: string;
  exchange_method: string;
  offered_description: string;
  requested_description: string;
  offered_value: number | null;
  requested_value: number | null;
  cash_amount: number | null;
  credit_amount: number | null;
  currency: string;
  agreed_terms: string | null;
  deadline: string | null;
  status: string;
  created_at: string;
  completed_at: string | null;
};

export default function ExchangeClient({
  exchangeId,
}: {
  exchangeId: string;
}) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [userId, setUserId] = useState("");
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [confirmations, setConfirmations] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [cancellations, setCancellations] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [deliverableTitle, setDeliverableTitle] = useState("");
  const [deliverableDescription, setDeliverableDescription] = useState("");
  const [activityNote, setActivityNote] = useState("");
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [evidenceDescription, setEvidenceDescription] = useState("");

  const [reviewFeedback, setReviewFeedback] = useState<Record<string, string>>({});
  const [responseNotes, setResponseNotes] = useState<Record<string, string>>({});

  const loadExchange = useCallback(async () => {
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    setUserId(user.id);

    const { data: exchange, error: exchangeError } = await supabase
      .from("exchange_agreements")
      .select("*")
      .eq("id", exchangeId)
      .maybeSingle();

    if (exchangeError) {
      setError(exchangeError.message);
      setLoading(false);
      return;
    }

    if (
      !exchange ||
      ![exchange.initiator_id, exchange.recipient_id].includes(user.id)
    ) {
      setAgreement(null);
      setError("This exchange could not be found or you do not have access.");
      setLoading(false);
      return;
    }

    setAgreement(exchange as Agreement);

    const [
      activityResult,
      deliverableResult,
      confirmationResult,
      disputeResult,
      cancellationResult,
    ] = await Promise.all([
      supabase
        .from("exchange_activity")
        .select("*")
        .eq("exchange_id", exchangeId)
        .order("created_at", { ascending: false }),

      supabase
        .from("exchange_deliverables")
        .select("*")
        .eq("exchange_id", exchangeId)
        .order("created_at", { ascending: false }),

      supabase
        .from("exchange_completion_confirmations")
        .select("*")
        .eq("exchange_id", exchangeId),

      supabase
        .from("exchange_disputes")
        .select("*")
        .eq("exchange_id", exchangeId)
        .order("opened_at", { ascending: false }),

      supabase
        .from("exchange_cancellation_requests")
        .select("*")
        .eq("exchange_id", exchangeId)
        .order("created_at", { ascending: false }),
    ]);

    const results = [
      activityResult,
      deliverableResult,
      confirmationResult,
      disputeResult,
      cancellationResult,
    ];

    const failed = results.find((result) => result.error);

    if (failed?.error) {
      setError(failed.error.message);
    }

    setActivity(activityResult.data ?? []);
    setDeliverables(deliverableResult.data ?? []);
    setConfirmations(confirmationResult.data ?? []);
    setDisputes(disputeResult.data ?? []);
    setCancellations(cancellationResult.data ?? []);

    setLoading(false);
  }, [exchangeId, router, supabase]);

  useEffect(() => {
    loadExchange();
  }, [loadExchange]);

  async function finishAction(message: string) {
    setBusy(false);
    setNotice(message);
    await loadExchange();
  }

  async function submitDeliverable(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!deliverableTitle.trim() || !deliverableDescription.trim()) {
      setError("Enter a title and description for your deliverable.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.from("exchange_deliverables").insert({
      exchange_id: exchangeId,
      submitted_by: userId,
      title: deliverableTitle.trim(),
      description: deliverableDescription.trim(),
      status: "submitted",
    });

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    setDeliverableTitle("");
    setDeliverableDescription("");
    await finishAction("Your deliverable has been submitted.");
  }

  async function reviewDeliverable(
    deliverableId: string,
    decision: "accepted" | "revision_requested"
  ) {
    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.rpc("review_exchange_deliverable", {
      p_deliverable_id: deliverableId,
      p_decision: decision,
      p_feedback: reviewFeedback[deliverableId] || null,
    });

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    await finishAction(
      decision === "accepted"
        ? "Deliverable accepted."
        : "Revision requested."
    );
  }

  async function confirmCompletion() {
    if (!window.confirm("Confirm that your part of this exchange is complete?")) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    const { data, error } = await supabase.rpc(
      "confirm_exchange_completion",
      { p_exchange_id: exchangeId }
    );

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    await finishAction(
      data === "completed"
        ? "Both participants have confirmed. The exchange is completed."
        : "Your confirmation has been recorded. Waiting for the other participant."
    );
  }

  async function openDispute(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!disputeReason.trim() || !disputeDescription.trim()) {
      setError("Enter a dispute reason and description.");
      return;
    }

    if (!window.confirm("Open a dispute for this exchange?")) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.rpc("open_exchange_dispute", {
      p_exchange_id: exchangeId,
      p_reason: disputeReason.trim(),
      p_description: disputeDescription.trim(),
    });

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    setDisputeReason("");
    setDisputeDescription("");
    await finishAction("Your dispute has been opened. Exchange actions are now paused.");
  }

  async function requestCancellation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!cancellationReason.trim()) {
      setError("Please explain why you want to cancel.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.rpc(
      "request_exchange_cancellation",
      {
        p_exchange_id: exchangeId,
        p_reason: cancellationReason.trim(),
      }
    );

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    setCancellationReason("");
    await finishAction("Cancellation request sent to the other participant.");
  }

  async function respondToCancellation(
    requestId: string,
    approve: boolean
  ) {
    const message = approve
      ? "Approve this cancellation? The exchange will be cancelled."
      : "Reject this cancellation request?";

    if (!window.confirm(message)) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.rpc(
      "respond_to_exchange_cancellation",
      {
        p_request_id: requestId,
        p_approve: approve,
        p_response_note: responseNotes[requestId] || null,
      }
    );

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    await finishAction(
      approve ? "Exchange cancelled." : "Cancellation request rejected."
    );
  }

  async function submitActivity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!activityNote.trim()) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.from("exchange_activity").insert({
      exchange_id: exchangeId,
      posted_by: userId,
      activity_type: "progress_update",
      description: activityNote.trim(),
    });

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    setActivityNote("");
    await finishAction("Progress update added.");
  }

  async function submitEvidence(e: React.FormEvent<HTMLFormElement>, disputeId: string) {
    e.preventDefault();

    if (!evidenceDescription.trim()) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { error } = await supabase.from("exchange_dispute_evidence").insert({
      dispute_id: disputeId,
      submitted_by: userId,
      description: evidenceDescription.trim(),
    });

    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }

    setEvidenceDescription("");
    await finishAction("Your dispute evidence description has been submitted.");
  }

  if (loading) {
    return <div className="exchange-loading">Loading your exchange...</div>;
  }

  if (!agreement) {
    return (
      <main className="exchange-page">
        <div className="exchange-container">
          <p className="exchange-error">
            {error || "Exchange not found."}
          </p>
          <Link href="/dashboard/messages" className="exchange-back">
            <ArrowLeft size={17} /> Back to messages
          </Link>
        </div>
      </main>
    );
  }

  const isParticipant = userId === agreement.initiator_id ||
    userId === agreement.recipient_id;

  const otherParticipant = userId === agreement.initiator_id
    ? "Recipient"
    : "Initiator";

  const myConfirmation = confirmations.some(
    (item) => item.user_id === userId
  );

  const otherConfirmation = confirmations.some(
    (item) => item.user_id !== userId
  );

  const pendingCancellation = cancellations.find(
    (item) => item.status === "pending"
  );

  const iCanRespondToCancellation =
    pendingCancellation &&
    pendingCancellation.requested_by !== userId;

  const unresolvedDispute = disputes.some(
    (item) => ["open", "under_review"].includes(item.status)
  );

  const isActive = agreement.status === "active" &&
    !unresolvedDispute;

  const money = (value: number | null) =>
    value === null
      ? "Not specified"
      : `${agreement.currency} ${Number(value).toLocaleString()}`;

  return (
    <main className="exchange-page">
      <div className="exchange-container">

        <Link href="/dashboard/messages" className="exchange-back">
          <ArrowLeft size={17} /> Back to messages
        </Link>

        <header className="exchange-header">
          <div>
            <span className="exchange-eyebrow">SWAPGUARD WORKSPACE</span>
            <h1>Exchange details</h1>
            <p>Manage your agreement, track progress and complete your exchange.</p>
          </div>

          <button
            type="button"
            className="exchange-refresh"
            onClick={loadExchange}
            disabled={busy}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </header>

        {error && <div className="exchange-alert error">{error}</div>}
        {notice && <div className="exchange-alert success">{notice}</div>}

        <section className="exchange-status-card">
          <div>
            <span className="exchange-label">EXCHANGE STATUS</span>
            <h2>{agreement.status.replaceAll("_", " ")}</h2>
            <p>
              Created {new Date(agreement.created_at).toLocaleDateString()}
            </p>
          </div>

          <span className={`exchange-status status-${agreement.status}`}>
            {agreement.status.replaceAll("_", " ")}
          </span>
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <ShieldCheck size={21} />
            <h2>Agreed exchange</h2>
          </div>

          <div className="exchange-grid">
            <article className="exchange-detail-card">
              <span className="exchange-label">INITIATOR OFFERS</span>
              <h3>{agreement.offered_description}</h3>
              <p>Agreed value: {money(agreement.offered_value)}</p>
            </article>

            <article className="exchange-detail-card">
              <span className="exchange-label">RECIPIENT OFFERS</span>
              <h3>{agreement.requested_description}</h3>
              <p>Agreed value: {money(agreement.requested_value)}</p>
            </article>
          </div>

          <div className="exchange-info-grid">
            <div>
              <span>Exchange method</span>
              <strong>{agreement.exchange_method.replaceAll("_", " ")}</strong>
            </div>
            <div>
              <span>Cash amount</span>
              <strong>{money(agreement.cash_amount)}</strong>
            </div>
            <div>
              <span>Skill Credits</span>
              <strong>
                {agreement.credit_amount === null
                  ? "Not specified"
                  : `${agreement.credit_amount} SKC`}
              </strong>
            </div>
            <div>
              <span>Deadline</span>
              <strong>
                {agreement.deadline
                  ? new Date(agreement.deadline).toLocaleDateString()
                  : "Not specified"}
              </strong>
            </div>
          </div>

          {agreement.agreed_terms && (
            <div className="exchange-terms">
              <strong>Additional agreed terms</strong>
              <p>{agreement.agreed_terms}</p>
            </div>
          )}
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <FileText size={21} />
            <h2>Deliverables</h2>
          </div>

          {deliverables.length === 0 ? (
            <p className="exchange-muted">No deliverables submitted yet.</p>
          ) : (
            <div className="exchange-record-list">
              {deliverables.map((item) => (
                <article className="exchange-record" key={item.id}>
                  <div className="exchange-record-top">
                    <h3>{item.title}</h3>
                    <span className={`exchange-status status-${item.status}`}>
                      {item.status?.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p>{item.description}</p>
                  <small>
                    Submitted by {item.submitted_by === userId ? "you" : otherParticipant}
                    {" · "}
                    {new Date(item.created_at).toLocaleDateString()}
                  </small>

                  {item.review_feedback && (
                    <p className="exchange-feedback">
                      Feedback: {item.review_feedback}
                    </p>
                  )}

                  {isActive &&
                    item.submitted_by !== userId &&
                    item.status === "submitted" && (
                      <div className="exchange-review">
                        <textarea
                          placeholder="Optional feedback"
                          value={reviewFeedback[item.id] || ""}
                          onChange={(e) =>
                            setReviewFeedback((old) => ({
                              ...old,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <div className="exchange-actions">
                          <button
                            disabled={busy}
                            onClick={() => reviewDeliverable(item.id, "accepted")}
                          >
                            Accept
                          </button>
                          <button
                            className="secondary"
                            disabled={busy}
                            onClick={() => reviewDeliverable(item.id, "revision_requested")}
                          >
                            Request revision
                          </button>
                        </div>
                      </div>
                    )}
                </article>
              ))}
            </div>
          )}

          {isActive && (
            <form className="exchange-form" onSubmit={submitDeliverable}>
              <h3>Submit a deliverable</h3>
              <input
                value={deliverableTitle}
                onChange={(e) => setDeliverableTitle(e.target.value)}
                placeholder="Deliverable title"
                required
              />
              <textarea
                value={deliverableDescription}
                onChange={(e) => setDeliverableDescription(e.target.value)}
                placeholder="Describe the work you have completed..."
                required
              />
              <button disabled={busy}>
                <Send size={16} /> Submit deliverable
              </button>
            </form>
          )}
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <Clock size={21} />
            <h2>Progress activity</h2>
          </div>

          {activity.length === 0 ? (
            <p className="exchange-muted">No activity recorded yet.</p>
          ) : (
            <div className="exchange-timeline">
              {activity.map((item) => (
                <article key={item.id}>
                  <span className="timeline-dot" />
                  <div>
                    <strong>
                      {item.posted_by === userId ? "You" : otherParticipant}
                    </strong>
                    <p>{item.description}</p>
                    <small>
                      {new Date(item.created_at).toLocaleString()}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}

          {isActive && (
            <form className="exchange-form" onSubmit={submitActivity}>
              <h3>Post a progress update</h3>
              <textarea
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder="Share an update with the other participant..."
                required
              />
              <button disabled={busy}>Post update</button>
            </form>
          )}
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <CheckCircle2 size={21} />
            <h2>Completion confirmation</h2>
          </div>

          <div className="exchange-confirmations">
            <div>
              <span>{myConfirmation ? "Confirmed" : "Awaiting confirmation"}</span>
              <strong>You</strong>
            </div>
            <div>
              <span>{otherConfirmation ? "Confirmed" : "Awaiting confirmation"}</span>
              <strong>{otherParticipant}</strong>
            </div>
          </div>

          {isActive && (
            <button
              className="exchange-primary-button"
              onClick={confirmCompletion}
              disabled={busy || myConfirmation}
            >
              <CheckCircle2 size={17} />
              {myConfirmation ? "Your completion is confirmed" : "Confirm my completion"}
            </button>
          )}

          {agreement.status === "completed" && (
            <p className="exchange-success-note">
              Both participants have confirmed this exchange as complete.
            </p>
          )}
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <AlertTriangle size={21} />
            <h2>Disputes and evidence</h2>
          </div>

          {disputes.map((dispute) => (
            <article className="exchange-record" key={dispute.id}>
              <div className="exchange-record-top">
                <h3>{dispute.reason}</h3>
                <span className={`exchange-status status-${dispute.status}`}>
                  {dispute.status?.replaceAll("_", " ")}
                </span>
              </div>
              <p>{dispute.description}</p>
              {dispute.resolution_summary && (
                <p>Resolution: {dispute.resolution_summary}</p>
              )}

              <form
                className="exchange-form"
                onSubmit={(e) => submitEvidence(e, dispute.id)}
              >
                <h3>Submit evidence or additional information</h3>
                <textarea
                  value={evidenceDescription}
                  onChange={(e) => setEvidenceDescription(e.target.value)}
                  placeholder="Describe the evidence you want to submit..."
                  required
                />
                <button disabled={busy || !["open", "under_review"].includes(dispute.status)}>
                  Submit evidence
                </button>
              </form>
            </article>
          ))}

          {isActive && (
            <form className="exchange-form" onSubmit={openDispute}>
              <h3>Open a dispute</h3>
              <input
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="Reason for dispute"
                required
              />
              <textarea
                value={disputeDescription}
                onChange={(e) => setDisputeDescription(e.target.value)}
                placeholder="Explain what happened..."
                required
              />
              <button className="exchange-danger-button" disabled={busy}>
                Open dispute
              </button>
            </form>
          )}
        </section>

        <section className="exchange-section">
          <div className="exchange-section-title">
            <XCircle size={21} />
            <h2>Cancellation requests</h2>
          </div>

          {cancellations.length === 0 ? (
            <p className="exchange-muted">No cancellation requests.</p>
          ) : (
            <div className="exchange-record-list">
              {cancellations.map((item) => (
                <article className="exchange-record" key={item.id}>
                  <div className="exchange-record-top">
                    <h3>
                      {item.requested_by === userId
                        ? "Your cancellation request"
                        : "Cancellation requested by the other participant"}
                    </h3>
                    <span className={`exchange-status status-${item.status}`}>
                      {item.status}
                    </span>
                  </div>
                  <p>{item.reason}</p>

                  {item.response_note && (
                    <p>Response: {item.response_note}</p>
                  )}

                  {item.status === "pending" &&
                    item.requested_by !== userId && (
                      <div className="exchange-review">
                        <textarea
                          placeholder="Optional response note"
                          value={responseNotes[item.id] || ""}
                          onChange={(e) =>
                            setResponseNotes((old) => ({
                              ...old,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <div className="exchange-actions">
                          <button
                            disabled={busy}
                            onClick={() => respondToCancellation(item.id, true)}
                          >
                            Approve cancellation
                          </button>
                          <button
                            className="secondary"
                            disabled={busy}
                            onClick={() => respondToCancellation(item.id, false)}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                </article>
              ))}
            </div>
          )}

          {isActive && !pendingCancellation && (
            <form className="exchange-form" onSubmit={requestCancellation}>
              <h3>Request cancellation</h3>
              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Explain why you want to cancel this exchange..."
                required
              />
              <button className="exchange-danger-button" disabled={busy}>
                Request cancellation
              </button>
            </form>
          )}
        </section>

        <footer className="exchange-footer">
          <ShieldCheck size={19} />
          <span>
            SwapGuard records your agreement and exchange activity.
            Both participants must confirm completion.
          </span>
        </footer>

      </div>
    </main>
  );
}
