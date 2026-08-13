export const isAdmin = (user) => user?.role === "admin";
export const isLawyer = (user) => user?.role === "lawyer";
export const isStaff = (user) => user?.role === "staff";

export const canDelete = (user) => isAdmin(user);
export const canManageLawyers = (user) => isAdmin(user);
export const canManageUsers = (user) => isAdmin(user);

export const canManageClients = (user) => !!user;
export const canManageCases = (user) => !!user;
export const canManageHearings = (user) => !!user;
export const canManageDocuments = (user) => !!user;