
import { Suspense } from "react";
import ConversationClient from "./conversation-client";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="conversation-page">
          Loading conversation...
        </div>
      }
    >
      <ConversationClient conversationId={id} />
    </Suspense>
  );
}
