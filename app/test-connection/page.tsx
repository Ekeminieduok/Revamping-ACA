import { createClient } from "@/lib/supabase/server";

export default async function TestConnectionPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">
        Supabase Connection Test
      </h1>

      <div className="mt-4">
        {error ? (
          <p className="text-amber-600">
            Auth status: {error.message}
          </p>
        ) : (
          <p className="text-green-600">
            Authenticated as: {data.user?.email}
          </p>
        )}
      </div>
    </main>
  );
}