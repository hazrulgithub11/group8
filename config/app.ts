export const appConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "Group8",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  description:
    "Production-ready Next.js full-stack foundation with PostgreSQL, Prisma, Better Auth, and Tailwind CSS.",
} as const;
