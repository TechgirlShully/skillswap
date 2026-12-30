import { Suspense } from "react";
import ExchangesClient from "./exchanges-client";

export const instant = false;

export default function ExchangesPage() {
  return (
    <Suspense
      fallback={
        <main className="exchanges-page">
          <p>Loading your exchanges...</p>
        </main>
      }
    >
      <ExchangesClient />
    </Suspense>
  );
}

