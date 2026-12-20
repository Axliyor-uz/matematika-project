/** Who a person signs up as. Each role has its own area at `/{locale}/{role}`. */
export const roles = ["teacher", "student", "parent"] as const;

export type Role = (typeof roles)[number];

/** Roles whose area has its own frame (sidebar, materials, prep). */
export type AreaRole = Extract<Role, "teacher" | "student">;
