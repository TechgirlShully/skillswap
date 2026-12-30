
import { Suspense } from "react";
import EditServicePage from "./edit-service-client";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="edit-service-loading">Loading service editor...</div>}>
      <EditServicePage serviceId={id} />
    </Suspense>
  );
}

