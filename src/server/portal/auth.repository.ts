import { db } from "@/lib/db";

export async function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email } });
}

/** Session resolution projection — used by portal-auth orchestration. */
export async function findPortalSessionUser(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      blocked: true,
      createdAt: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
    },
  });
}

export async function createPortalUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  emailVerificationTokenHash: string;
  emailVerificationExpiresAt: Date;
}) {
  return db.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      emailVerificationTokenHash: data.emailVerificationTokenHash,
      emailVerificationExpiresAt: data.emailVerificationExpiresAt,
    },
  });
}

export async function updateUserLastLoginAt(userId: string) {
  return db.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });
}

export async function setPasswordResetToken(
  userId: string,
  data: { passwordResetTokenHash: string; passwordResetExpiresAt: Date },
) {
  return db.user.update({
    where: { id: userId },
    data: {
      passwordResetTokenHash: data.passwordResetTokenHash,
      passwordResetExpiresAt: data.passwordResetExpiresAt,
    },
  });
}

export async function findUserByPasswordResetTokenHash(tokenHash: string) {
  return db.user.findFirst({
    where: { passwordResetTokenHash: tokenHash },
  });
}

export async function resetUserPassword(userId: string, passwordHash: string) {
  return db.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    },
  });
}

export async function findUserByEmailVerificationTokenHash(tokenHash: string) {
  return db.user.findFirst({
    where: { emailVerificationTokenHash: tokenHash },
  });
}

export async function clearEmailVerificationTokens(userId: string) {
  return db.user.update({
    where: { id: userId },
    data: {
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
    },
  });
}

export async function markEmailVerified(userId: string) {
  return db.user.update({
    where: { id: userId },
    data: {
      emailVerifiedAt: new Date(),
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
    },
  });
}
