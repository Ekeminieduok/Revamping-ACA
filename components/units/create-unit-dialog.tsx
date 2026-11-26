
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  PlusIcon,
  XIcon,
  CircleNotchIcon,
} from "@phosphor-icons/react";

export default function CreateUnitDialog() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function closeDialog() {
    if (loading) return;

    setOpen(false);
    setName("");
    setError("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const unitName = name.trim();

    if (unitName.length < 2) {
      setError("Unit name must contain at least 2 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/super-admin/units",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: unitName,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (result.error === "UNIT_ALREADY_EXISTS") {
          throw new Error(
            "A unit with this name already exists."
          );
        }

        if (result.error === "NO_ACTIVE_PPA") {
          throw new Error(
            "You do not have an active PPA assignment."
          );
        }

        if (result.error === "VALIDATION_ERROR") {
          throw new Error(
            "Please enter a valid unit name."
          );
        }

        throw new Error(
          "Unable to create unit. Please try again."
        );
      }

      setName("");
      setOpen(false);
      setSuccess("Unit created successfully.");

      // Refresh the server component to fetch updated units.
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

  return (
    <>
      <div>
        <button
          type="button"
          onClick={() => {
            setSuccess("");
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <PlusIcon size={18} weight="bold" />
          Create Unit
        </button>

        {success && (
          <p
            role="status"
            className="mt-2 text-sm text-green-700"
          >
            {success}
          </p>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-unit-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2
                  id="create-unit-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Create New Unit
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add a department to your assigned PPA.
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

            <form onSubmit={handleSubmit}>
              <label
                htmlFor="unit-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Unit Name
              </label>

              <input
                id="unit-name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="e.g. ICT Department"
                maxLength={100}
                required
                autoFocus
                disabled={loading}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-500">
                Use a descriptive department or unit name.
              </p>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading || name.trim().length < 2}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading && (
                    <CircleNotchIcon
                      size={18}
                      className="animate-spin"
                    />
                  )}

                  {loading ? "Creating..." : "Create Unit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
