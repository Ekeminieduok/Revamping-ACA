
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PlusIcon,
  XIcon,
  CircleNotchIcon,
  CopyIcon,
  CheckIcon,
} from "@phosphor-icons/react";

type Unit = {
  id: string;
  name: string;
};

type Props = {
  units: Unit[];
};

export default function InviteUnitHeadDialog({
  units,
}: Props) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [unitId, setUnitId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const [status, setStatus] = useState("");

  const occupiedUnitIds = new Set<string>();

  // Available units are supplied by the server.
  const availableUnits = units.filter(
    (unit) => !occupiedUnitIds.has(unit.id)
  );

  useEffect(() => {
    if (!open) return;

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onEscape);

    return () => {
      window.removeEventListener("keydown", onEscape);
    };
  }, [open, loading]);

  function closeDialog() {
    if (loading) return;

    setOpen(false);
    setError("");
    setInvitationUrl("");
    setCopied(false);
    setFullName("");
    setEmail("");
    setUnitId("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setStatus("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/super-admin/unit-heads/invitations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            unitId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const messages: Record<string, string> = {
          UNIT_ALREADY_ASSIGNED:
            "This unit already has an assigned Unit Head.",
          USER_ALREADY_REGISTERED:
            "This user is already registered.",
          INVALID_UNIT:
            "The selected unit is not available.",
          NO_ACTIVE_PPA:
            "You do not have an active PPA assignment.",
          VALIDATION_ERROR:
            "Please check the information entered.",
          INVITATIONS_NOT_CONFIGURED:
            "Manual invitations are only enabled in development.",
        };

        throw new Error(
          messages[result.error] ??
            "Unable to generate invitation."
        );
      }

      setInvitationUrl(result.invitationUrl ?? "");
      setStatus("Unit Head invitation created successfully.");

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyInvitation() {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
    } catch {
      setError("Unable to copy the invitation link.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setStatus("");
          setOpen(true);
        }}
        disabled={units.length === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusIcon size={18} weight="bold" />
        Invite Unit Head
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-unit-head-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="invite-unit-head-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Invite Unit Head
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create an account and assign a department.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDialog}
                disabled={loading}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <XIcon size={20} />
              </button>
            </div>

            {invitationUrl || status ? (
              <div className="space-y-4">
                <div
                  role="status"
                  className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800"
                >
                  {status}
                </div>

                {invitationUrl ? (
                  <>
                    <label
                      htmlFor="invitation-link"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Development Invitation Link
                    </label>

                    <input
                      id="invitation-link"
                      readOnly
                      type="text"
                      value={invitationUrl}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700"
                    />

                    <button
                      type="button"
                      onClick={copyInvitation}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      {copied ? (
                        <CheckIcon size={18} />
                      ) : (
                        <CopyIcon size={18} />
                      )}
                      {copied ? "Copied" : "Copy Invitation Link"}
                    </button>
                  </>
                ) : (
                  <p className="text-sm text-amber-700">
                    No invitation link was returned. Check the
                    invitation service before proceeding.
                  </p>
                )}

                <p className="text-xs text-slate-500">
                  Treat this link as a password setup credential.
                  Share it privately with the intended recipient.
                </p>

                <button
                  type="button"
                  onClick={closeDialog}
                  className="block text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="unit-head-name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="unit-head-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="unit-head-email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email Address
                  </label>

                  <input
                    id="unit-head-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="unit-head-unit"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Assigned Unit
                  </label>

                  <select
                    id="unit-head-unit"
                    required
                    value={unitId}
                    onChange={(e) => setUnitId(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select a unit</option>

                    {availableUnits.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closeDialog}
                    disabled={loading}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading || !unitId}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {loading && (
                      <CircleNotchIcon
                        size={18}
                        className="animate-spin"
                      />
                    )}
                    {loading ? "Generating..." : "Generate Invitation"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
