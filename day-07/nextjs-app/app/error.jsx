"use client";
export default function ErrorPage({ reset }) {
  return (
    <main>
      <p role="alert">
        Cannot load the roster. Check the Express server on port 4100.
      </p>
      <button onClick={() => reset()}>Retry</button>
    </main>
  );
}
