"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <main>
      <h2>Unable to open this workspace</h2>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
