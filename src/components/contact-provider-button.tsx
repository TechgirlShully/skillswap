
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  providerId: string;
  serviceId: string;
};

export default function ContactProviderButton({
  providerId,
  serviceId,
}: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleContact() {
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

      if (user.id === providerId) {
        alert("You cannot start a conversation with yourself.");
        return;
      }

      const { data, error } = await supabase.rpc(
        "start_conversation",
        {
          p_other_user_id: providerId,
          p_service_id: serviceId,
          p_request_id: null,
        }
      );

      if (error) throw error;

      if (!data) {
        throw new Error("We couldn't create the conversation. Please try again.");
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
    <button type="button" onClick={handleContact} disabled={loading}>
      <MessageCircle size={18} />
      {loading ? "Opening conversation..." : "Contact provider"}
    </button>
  );
}
