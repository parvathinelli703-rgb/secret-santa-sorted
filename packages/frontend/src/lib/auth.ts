/**
 * Lightweight Amazon Cognito organiser authentication client.
 * - Production: calls Cognito User Pools public JSON API directly (no heavy SDK).
 * - Local dev (when VITE_COGNITO_CLIENT_ID is unset): provides a clean local
 *   organiser session backed by `packages/backend/src/local-server.ts`.
 */

const SESSION_KEY = 'sss_organiser_session_v1';

export const COGNITO_REGION = import.meta.env.VITE_COGNITO_REGION as string | undefined;
export const COGNITO_CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID as string | undefined;
export const IS_COGNITO_CONFIGURED = Boolean(COGNITO_REGION && COGNITO_CLIENT_ID);

export interface OrganiserSession {
  idToken: string;
  email: string;
  name?: string;
  mode: 'cognito' | 'local';
  expiresAt: number;
}

function cognitoEndpoint(): string {
  return `https://cognito-idp.${COGNITO_REGION}.amazonaws.com/`;
}

async function cognitoCall<T>(target: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(cognitoEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': `AWSCognitoIdentityProviderService.${target}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { message?: string; __type?: string } & T;
  if (!res.ok) {
    throw new Error(data.message ?? 'Authentication failed. Please check your details.');
  }
  return data;
}

export function getStoredSession(): OrganiserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as OrganiserSession;
    if (!session.idToken || session.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session: OrganiserSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export async function signUpOrganiser(
  email: string,
  password: string,
  name: string
): Promise<void> {
  if (!IS_COGNITO_CONFIGURED) {
    return;
  }
  await cognitoCall('SignUp', {
    ClientId: COGNITO_CLIENT_ID,
    Username: email.trim().toLowerCase(),
    Password: password,
    UserAttributes: [
      { Name: 'email', Value: email.trim().toLowerCase() },
      ...(name.trim() ? [{ Name: 'name', Value: name.trim() }] : []),
    ],
  });
}

export async function confirmOrganiserSignUp(email: string, code: string): Promise<void> {
  if (!IS_COGNITO_CONFIGURED) return;
  await cognitoCall('ConfirmSignUp', {
    ClientId: COGNITO_CLIENT_ID,
    Username: email.trim().toLowerCase(),
    ConfirmationCode: code.trim(),
  });
}

export async function signInOrganiser(
  email: string,
  password: string
): Promise<OrganiserSession> {
  if (!IS_COGNITO_CONFIGURED) {
    const cleanEmail = email.trim().toLowerCase() || 'organiser@local.dev';
    const session: OrganiserSession = {
      idToken: 'local:local-demo-organiser',
      email: cleanEmail,
      name: cleanEmail.split('@')[0],
      mode: 'local',
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    };
    saveSession(session);
    return session;
  }

  const data = await cognitoCall<{
    AuthenticationResult?: {
      IdToken: string;
      ExpiresIn: number;
    };
  }>('InitiateAuth', {
    AuthFlow: 'USER_PASSWORD_AUTH',
    ClientId: COGNITO_CLIENT_ID,
    AuthParameters: {
      USERNAME: email.trim().toLowerCase(),
      PASSWORD: password,
    },
  });

  const auth = data.AuthenticationResult;
  if (!auth?.IdToken) {
    throw new Error('Could not complete sign-in. Please verify your email first.');
  }

  const session: OrganiserSession = {
    idToken: auth.IdToken,
    email: email.trim().toLowerCase(),
    mode: 'cognito',
    expiresAt: Date.now() + (auth.ExpiresIn - 60) * 1000,
  };
  saveSession(session);
  return session;
}

export function startLocalDemoSession(): OrganiserSession {
  const session: OrganiserSession = {
    idToken: 'local:local-demo-organiser',
    email: 'host@winter.local',
    name: 'Winter Host',
    mode: 'local',
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  saveSession(session);
  return session;
}
