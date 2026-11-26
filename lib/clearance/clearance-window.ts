
const LAGOS_UTC_OFFSET_HOURS = 1;

const HOUR_IN_MS = 60 * 60 * 1000;

export type ClearanceWindow = {
  periodMonth: string;
  opensAt: string;
  closesAt: string;
  isOpen: boolean;
  status: "OPEN" | "CLOSED";
  timezone: "Africa/Lagos";
};

export function getClearanceWindow(
  now: Date = new Date()
): ClearanceWindow {
  if (Number.isNaN(now.getTime())) {
    throw new Error("INVALID_DATE");
  }

  // Convert the current instant into Lagos calendar time.
  // Lagos uses UTC+1 without daylight saving time.
  const lagosTime = new Date(
    now.getTime() +
      LAGOS_UTC_OFFSET_HOURS * HOUR_IN_MS
  );

  const year = lagosTime.getUTCFullYear();
  const month = lagosTime.getUTCMonth();

  const periodMonth = `${year}-${String(
    month + 1
  ).padStart(2, "0")}-01`;

  // Midnight WAT on the 1st.
  const opensAtDate = new Date(
    Date.UTC(
      year,
      month,
      1,
      -LAGOS_UTC_OFFSET_HOURS
    )
  );

  // Midnight WAT on the 11th.
  // This is the exclusive closing boundary.
  const closesAtDate = new Date(
    Date.UTC(
      year,
      month,
      11,
      -LAGOS_UTC_OFFSET_HOURS
    )
  );

  const isOpen =
    now.getTime() >= opensAtDate.getTime() &&
    now.getTime() < closesAtDate.getTime();

  return {
    periodMonth,
    opensAt: opensAtDate.toISOString(),
    closesAt: closesAtDate.toISOString(),
    isOpen,
    status: isOpen ? "OPEN" : "CLOSED",
    timezone: "Africa/Lagos",
  };
}
