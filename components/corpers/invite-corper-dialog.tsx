
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  PlusIcon,
  XIcon,
  UserPlusIcon,
  CopyIcon,
  CheckIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";

type Unit = {
  id: string;
  name: string;
};

type Props = {
  units: Unit[];
  stateCode: string;
};

type FormValues = {
  fullName: string;
  email: string;
  nyscCallupNumber: string;
  stateCode: string;
  unitId: string;
};

const initialForm = (stateCode: string): FormValues => ({
  fullName: "",
  email: "",
  nyscCallupNumber: "",
  stateCode,
  unitId: "",
});

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const errorMessages: Record<string, string> = {
  CALLUP_NUMBER_ALREADY_EXISTS:
    "This NYSC call-up number is already registered.",
  PROFILE_ALREADY_EXISTS:
    "An account already exists for this email.",
  MEMBERSHIP_ALREADY_EXISTS:
    "This Corps Member already has an active assignment.",
  INVALID_UNIT:
    "The selected department is invalid.",
  STATE_CODE_MISMATCH:
    "The state code does not match this PPA.",
  NO_ACTIVE_PPA:
    "You do not have an active PPA assignment.",
  INVITATION_FAILED:
    "Unable to create the invitation. Please try again.",
};

export function InviteCorperDialog({
  units,
  stateCode,
}: Props) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormValues>(
    initialForm(stateCode)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");
  const [copied, setCopied] = useState(false);

  function updateField(
    field: keyof FormValues,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function closeDialog() {
    if (loading) return;

    setOpen(false);
    setError("");
    setInvitationUrl("");
    setCopied(false);
    setForm(initialForm(stateCode));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/super-admin/corpers/invitations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (result.error === "VALIDATION_ERROR") {
          const errors = result.issues?.fieldErrors ?? {};
          const firstError = Object.values(errors)
            .flat()
            .find((message) => typeof message === "string");

          throw new Error(
            typeof firstError === "string"
              ? firstError
              : "Please check the information provided."
          );
        }

        throw new Error(
          errorMessages[result.error] ??
            "Something went wrong. Please try again."
        );
      }

      setInvitationUrl(result.invitationUrl ?? "");
      setForm(initialForm(stateCode));

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send invitation."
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
      setError("Could not copy the link. Please copy it manually.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={units.length === 0}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusIcon size={18} weight="bold" />
        Invite Corps Member
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-corper-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <UserPlusIcon size={24} />
                </div>

                <div>
                  <h2
                    id="invite-corper-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    Invite Corps Member
                  </h2>

                  <p className="text-sm text-slate-500">
                    Register a new member under your PPA.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDialog}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <XIcon size={20} />
              </button>
            </div>

            {invitationUrl ? (
              <div className="space-y-5">
                <div
                  role="status"
                  className="rounded-xl border border-blue-200 bg-blue-50 p-4"
                >
                  <div className="mb-2 flex items-center gap-2 text-blue-700">
                    <CheckIcon size={20} weight="bold" />
                    <span className="font-semibold">
                      Invitation created
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">
                    Share this development invitation link
                    privately with the Corps Member.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Invitation Link
                  </label>

                  <textarea
                    readOnly
                    value={invitationUrl}
                    rows={4}
                    className={`${inputClass} resize-none break-all`}
                  />

                  <button
                    type="button"
                    onClick={copyInvitation}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    {copied ? (
                      <CheckIcon size={18} />
                    ) : (
                      <CopyIcon size={18} />
                    )}
                    {copied ? "Copied!" : "Copy Invitation Link"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={closeDialog}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label
                    htmlFor="corper-full-name"
                    className="text-sm font-medium text-slate-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="corper-full-name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.fullName}
                    onChange={(e) =>
                      updateField("fullName", e.target.value)
                    }
                    placeholder="Enter full name"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="corper-email"
                    className="text-sm font-medium text-slate-700"
                  >
                    Email Address
                  </label>

                  <input
                    id="corper-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                    placeholder="member@example.com"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="corper-callup"
                    className="text-sm font-medium text-slate-700"
                  >
                    NYSC Call-Up Number
                  </label>

                  <input
                    id="corper-callup"
                    required
                    minLength={5}
                    maxLength={50}
                    value={form.nyscCallupNumber}
                    onChange={(e) =>
                      updateField(
                        "nyscCallupNumber",
                        e.target.value
                      )
                    }
                    placeholder="NYSC/2026/123456"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="corper-state"
                      className="text-sm font-medium text-slate-700"
                    >
                      State Code
                    </label>

                    <input
                      id="corper-state"
                      value={form.stateCode}
                      readOnly
                      className={`${inputClass} bg-slate-50`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="corper-unit"
                      className="text-sm font-medium text-slate-700"
                    >
                      Department
                    </label>

                    <select
                      id="corper-unit"
                      required
                      value={form.unitId}
                      onChange={(e) =>
                        updateField("unitId", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">
                        Select department
                      </option>

                      {units.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </p>
                )}

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closeDialog}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {loading && (
                      <SpinnerGapIcon
                        size={18}
                        className="animate-spin"
                      />
                    )}

                    {loading ? "Creating..." : "Create Invitation"}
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
