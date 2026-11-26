
export type AppRole =
  | "GLOBAL_ADMIN"
  | "SUPER_ADMIN"
  | "UNIT_HEAD"
  | "CORPER";

export function canInviteUser(
  currentRole: AppRole,
  targetRole: AppRole
): boolean {
  if (currentRole === "GLOBAL_ADMIN") {
    return targetRole === "SUPER_ADMIN";
  }

  if (currentRole === "SUPER_ADMIN") {
    return (
      targetRole === "UNIT_HEAD" ||
      targetRole === "CORPER"
    );
  }

  return false;
}
