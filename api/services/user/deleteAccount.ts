/**
 * Permanently deletes the signed-in user's account.
 */

import {
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
} from '@react-native-firebase/auth';
import { deleteDoc, doc } from '@react-native-firebase/firestore';
import { authService, db } from '../../client/firebase';
import { cache } from '../../client/storage';
import { createLogger } from '../../../services/logging/logger';

const logger = createLogger('Delete Account');

/**
 * Checks the password, then deletes the profile and the login, in that order:
 *
 * - Password first. Firebase only deletes a login after a recent sign-in, and
 *   this must fail before anything has been removed.
 * - Login last. Deleting the profile needs the user to be signed in, and if
 *   the last step fails they still are, so running it again finishes the job.
 */
export async function deleteAccount(password: string): Promise<void> {
  // Not the user in useAuthStore, which is a plain copy with no delete().
  const user = authService.currentUser;
  if (!user?.email) throw new Error('No signed-in user to delete');

  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  await deleteDoc(doc(db, 'users', user.uid));
  await deleteUser(user);
  cache.clear(`user-profile-${user.uid}`);

  logger.success('Account deleted');
}

/** Emails a reset link to the signed-in user. Returns the address used. */
export async function sendOwnPasswordReset(): Promise<string> {
  const email = authService.currentUser?.email;
  if (!email) throw new Error('No signed-in user');

  await sendPasswordResetEmail(authService, email);
  return email;
}

export function getDeleteAccountMessage(error: unknown): string {
  switch ((error as { code?: string } | null)?.code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'That password is not right. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Please try again when you are online.';
    default:
      return 'Your account could not be fully deleted. Please try again.';
  }
}
