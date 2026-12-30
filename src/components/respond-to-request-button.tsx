
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RespondToRequestButton({
  requesterId,
  requestId,
}: {
  requesterId: string;
  requestId: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRespond() {
    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      if (user.id === requesterId) {
        alert("You cannot respond to your own request.");
        return;
      }

      const { data, error } = await supabase.rpc(
        "start_conversation",
        {
          p_other_user_id: requesterId,
          p_service_id: null,
          p_request_id: requestId,
        }
      );

      if (error) throw error;

      if (!data) {
        throw new Error("We couldn't open this conversation. Please try again.");
      }

      router.push(`/dashboard/messages/${data}`);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-primary request-contact-button"
      onClick={handleRespond}
      disabled={loading}
    >
      <MessageCircle size={18} />
      {loading ? "Opening conversation..." : "Respond to Request"}
    </button>
  );
}
