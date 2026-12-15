export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  admin: "/admin",
} as const;

export const AUTH_ROUTES: readonly string[] = [ROUTES.login, ROUTES.register];

export const PROTECTED_ROUTE_PREFIXES: readonly string[] = [
  ROUTES.dashboard,
  ROUTES.admin,
];

export const DEFAULT_LOGIN_REDIRECT = ROUTES.dashboard;
