
"use client";

import { useState } from "react";

type PPA = {
  id: string;
  name: string;
};

type Props = {
  ppas: PPA[];
};

export default function InviteSuperAdmin({ ppas }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [ppaId, setPpaId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setInvitationUrl("");

    try {
      const response = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          ppaId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Unable to generate invitation"
        );
      }

      setInvitationUrl(result.invitationUrl);
      setFullName("");
      setEmail("");
      setPpaId("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Invite Super Admin
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Create an administrator account and assign it to a PPA.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block text-sm font-medium"
          >
            Full Name
          </label>

          <input
            id="fullName"
            required
            minLength={2}
            value={fullName}
            onChange={(event) =>
              setFullName(event.target.value)
            }
            placeholder="Enter full name"
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium"
          >
            Email Address
          </label>

          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            placeholder="admin@example.com"
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
          />
        </div>

        <div>
          <label
            htmlFor="ppaId"
            className="mb-2 block text-sm font-medium"
          >
            Assign PPA
          </label>

          <select
            id="ppaId"
            required
            value={ppaId}
            onChange={(event) =>
              setPpaId(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-3"
          >
            <option value="">Select a PPA</option>

            {ppas.map((ppa) => (
              <option key={ppa.id} value={ppa.id}>
                {ppa.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || ppas.length === 0}
          className="w-full rounded-lg bg-blue-700 px-4 py-3 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Generating invitation..." : "Invite Super Admin"}
        </button>
      </form>

      {invitationUrl && (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-medium text-amber-900">
            Development invitation generated
          </p>

          <p className="mt-2 text-sm text-amber-800">
            This link is sensitive. Open it in a private browser
            window to complete account setup.
          </p>

          <button
            type="button"
            onClick={() =>
              navigator.clipboard.writeText(invitationUrl)
            }
            className="mt-3 rounded-lg bg-amber-900 px-4 py-2 text-sm text-white"
          >
            Copy Invitation Link
          </button>
        </div>
      )}
    </section>
  );
}
