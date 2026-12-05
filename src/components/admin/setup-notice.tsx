/** Shown in the admin area until Supabase environment variables are set. */
export function SetupNotice() {
  return (
    <div className="flex flex-col gap-4 text-sm leading-6 text-fg-2">
      <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-fg-3">
        <li>Create a Supabase project and run the SQL files in <code className="font-mono text-fg">supabase/migrations</code>.</li>
        <li>
          Copy <code className="font-mono text-fg">.env.example</code> to <code className="font-mono text-fg">.env.local</code> and fill in{" "}
          <code className="font-mono text-fg">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono text-fg">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
        </li>
        <li>
          Create your administrator with <code className="font-mono text-fg">npm run admin:create</code>, then restart the dev server.
        </li>
      </ol>
      <p className="text-label text-fg-3">The full walkthrough is in the README.</p>
    </div>
  );
}
