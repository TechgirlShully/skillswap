
import { Suspense } from "react";
import ExchangeClient from "./exchange-client";

export const instant = false;

export default async function ExchangePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="exchange-loading">Loading your exchange...</div>}>
      <ExchangeClient exchangeId={id} />
    </Suspense>
  );
}
