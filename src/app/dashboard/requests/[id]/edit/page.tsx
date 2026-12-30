
import { Suspense } from "react";
import EditRequestClient from "./edit-request-client";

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
        <div className="request-form-loading">
          Loading request editor...
        </div>
      }
    >
      <EditRequestClient requestId={id} />
    </Suspense>
  );
}
