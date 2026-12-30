"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageCircle,
  ArrowLeftRight,
  Search,
  RefreshCw,
  UserRound,
  ArrowUpRight,
  MessagesSquare,
  ShieldCheck,
  Circle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./messages-inbox.css";

type Conversation = {
  id: string;
  service_id: string | null;
  request_id: string | null;
  last_message_at: string | null;
  created_at: string;
};

type InboxItem = {
  conversation: Conversation;
  otherName: string;
  otherUsername: string | null;
  otherAvatar: string | null;
  lastMessage: string;
  lastMessageAt: string;
};

export default function MessagesInboxPage() {
  const supabase = createClient();
  const router = useRouter();

  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadInbox();
  }, []);

  async function loadInbox() {
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    const { data: memberships, error: membershipError } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (membershipError) {
      setError(membershipError.message);
      setLoading(false);
      return;
    }

    const conversationIds = [
      ...new Set((memberships ?? []).map((item) => item.conversation_id)),
    ];

    if (conversationIds.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    const { data: conversations, error: conversationError } = await supabase
      .from("conversations")
      .select("id, service_id, request_id, last_message_at, created_at")
      .in("id", conversationIds)
      .order("last_message_at", { ascending: false });

    if (conversationError) {
      setError(conversationError.message);
      setLoading(false);
      return;
    }

    const { data: participants, error: participantError } = await supabase
      .from("conversation_members")
      .select("conversation_id, user_id")
      .in("conversation_id", conversationIds);

    if (participantError) {
      setError(participantError.message);
      setLoading(false);
      return;
    }

    const otherUserIds = [
      ...new Set(
        (participants ?? [])
          .filter((participant) => participant.user_id !== user.id)
          .map((participant) => participant.user_id)
      ),
    ];

    const { data: profiles } =
      otherUserIds.length > 0
        ? await supabase
            .from("profiles")
            .select("id, full_name, username, avatar_url")
            .in("id", otherUserIds)
        : { data: [] };

    const { data: messages, error: messageError } = await supabase
      .from("messages")
      .select("conversation_id, body, message_type, created_at")
      .in("conversation_id", conversationIds)
      .order("created_at", { ascending: false });

    if (messageError) {
      setError(messageError.message);
      setLoading(false);
      return;
    }

    const profileMap = new Map(
      (profiles ?? []).map((profile) => [profile.id, profile])
    );

    const lastMessageMap = new Map<string, any>();

    (messages ?? []).forEach((message) => {
      if (!lastMessageMap.has(message.conversation_id)) {
        lastMessageMap.set(message.conversation_id, message);
      }
    });

    const inboxItems: InboxItem[] = (conversations ?? []).map(
      (conversation) => {
        const otherParticipant = (participants ?? []).find(
          (participant) =>
            participant.conversation_id === conversation.id &&
            participant.user_id !== user.id
        );

        const profile = otherParticipant
          ? profileMap.get(otherParticipant.user_id)
          : null;

        const lastMessage = lastMessageMap.get(conversation.id);

        return {
          conversation,
          otherName: profile?.full_name || "SkillSwap member",
          otherUsername: profile?.username || null,
          otherAvatar: profile?.avatar_url || null,
          lastMessage: lastMessage?.body || "Start the conversation",
          lastMessageAt:
            lastMessage?.created_at ||
            conversation.last_message_at ||
            conversation.created_at,
        };
      }
    );

    setItems(inboxItems);
    setLoading(false);
  }

  const filteredItems = items.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.otherName.toLowerCase().includes(query) ||
      (item.otherUsername || "").toLowerCase().includes(query) ||
      item.lastMessage.toLowerCase().includes(query)
    );
  });

  return (
    <main className="ss-inbox-page">
      <section className="ss-inbox-hero">
        <div className="ss-inbox-hero-inner">
          <div className="ss-inbox-hero-copy">
            <span className="ss-inbox-eyebrow">
              <MessagesSquare size={15} />
              YOUR SKILLSWAP CONNECTIONS
            </span>

            <h1>
              Conversations
              <br />
              <span>create opportunities.</span>
            </h1>

            <p>
              Connect with members, discuss opportunities, negotiate exchanges
              and turn conversations into meaningful collaborations.
            </p>

            <div className="ss-inbox-hero-stats">
              <div>
                <strong>{items.length}</strong>
                <span>Conversations</span>
              </div>
              <div>
                <strong>SkillSwap</strong>
                <span>One place to connect</span>
              </div>
            </div>
          </div>

          <div className="ss-inbox-hero-visual">
            <div className="ss-inbox-visual-ring">
              <MessageCircle size={66} strokeWidth={1.4} />
            </div>
            <div className="ss-inbox-visual-chip">
              <Circle size={9} fill="currentColor" />
              Build something valuable
            </div>
          </div>
        </div>
      </section>

      <section className="ss-inbox-main">
        <div className="ss-inbox-heading">
          <div>
            <span className="ss-inbox-section-label">YOUR MESSAGES</span>
            <h2>Your inbox</h2>
            <p>Keep every opportunity and exchange discussion connected.</p>
          </div>

          <button
            type="button"
            className="ss-inbox-refresh"
            onClick={loadInbox}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "ss-inbox-spin" : ""}
            />
            Refresh inbox
          </button>
        </div>

        <div className="ss-inbox-searchbar">
          <Search size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by member name, username or message..."
          />
          <span className="ss-inbox-search-count">
            {filteredItems.length}
          </span>
        </div>

        {error && (
          <div className="ss-inbox-error">
            <span>{error}</span>
            <button type="button" onClick={loadInbox}>
              Try again
            </button>
          </div>
        )}

        <div className="ss-inbox-list-panel">
          <div className="ss-inbox-list-header">
            <div>
              <MessageCircle size={17} />
              <strong>All conversations</strong>
            </div>
            <span>{items.length} total</span>
          </div>

          {loading ? (
            <div className="ss-inbox-empty">
              <RefreshCw size={30} className="ss-inbox-spin" />
              <h3>Loading your inbox</h3>
              <p>Fetching your conversations...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="ss-inbox-empty">
              <div className="ss-inbox-empty-icon">
                <MessageCircle size={31} />
              </div>

              <h3>
                {items.length === 0
                  ? "Your inbox is waiting"
                  : "No conversations found"}
              </h3>

              <p>
                {items.length === 0
                  ? "When you contact a member or start an exchange discussion, your conversations will appear here."
                  : "Try searching with another name or message."}
              </p>

              <Link href="/marketplace" className="ss-inbox-explore">
                Explore services
                <ArrowUpRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="ss-inbox-list">
              {filteredItems.map((item) => (
                <Link
                  href={`/dashboard/messages/${item.conversation.id}`}
                  key={item.conversation.id}
                  className="ss-inbox-item"
                >
                  <div className="ss-inbox-avatar">
                    {item.otherAvatar ? (
                      <img src={item.otherAvatar} alt={item.otherName} />
                    ) : (
                      <UserRound size={25} />
                    )}
                    <span className="ss-inbox-avatar-indicator" />
                  </div>

                  <div className="ss-inbox-item-content">
                    <div className="ss-inbox-item-person">
                      <strong>{item.otherName}</strong>
                      {item.otherUsername && (
                        <span>@{item.otherUsername}</span>
                      )}
                    </div>

                    <p>{item.lastMessage}</p>

                    <small>
                      {new Date(item.lastMessageAt).toLocaleString("en-NG", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>

                  <div className="ss-inbox-item-action">
                    <ArrowUpRight size={18} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="ss-inbox-footer">
          <div className="ss-inbox-footer-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <strong>Keep your exchanges connected.</strong>
            <p>
              Discuss terms, negotiate proposals and manage your SkillSwap
              agreements through your conversations.
            </p>
          </div>
          <ArrowLeftRight size={23} className="ss-inbox-footer-arrows" />
        </div>
      </section>
    </main>
  );
}