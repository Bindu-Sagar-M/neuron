'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  FirebaseError,
  User,
} from 'firebase/auth';
import type { UseFormSetError } from 'react-hook-form';
import type { LoginFormFields } from '@/app/login/page';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance).catch((error: FirebaseError) => {
    // Although less common, handle potential errors for anonymous sign-in
    console.error(`Anonymous Sign-In Error: ${error.code} - ${error.message}`);
    // You might want to show a generic error to the user via a toast
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(
  authInstance: Auth,
  email: string,
  password: string,
  setError: UseFormSetError<any>,
  onSuccess?: (user: User) => void
): void {
  createUserWithEmailAndPassword(authInstance, email, password)
  .then((userCredential) => {
    if (onSuccess) {
        onSuccess(userCredential.user);
    }
  })
  .catch(
    (error: FirebaseError) => {
      if (error.code === 'auth/email-already-in-use') {
        setError('email', {
          type: 'manual',
          message: 'This email is already in use. Please log in instead.',
        });
      } else {
        // Handle other potential signup errors, e.g., 'auth/weak-password'
        setError('root.serverError', {
          type: error.code,
          message: error.message,
        });
        console.error(`Sign-Up Error: ${error.code} - ${error.message}`);
      }
    }
  );
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(
  authInstance: Auth,
  email: string,
  password: string,
  setError: UseFormSetError<LoginFormFields>
): void {
  signInWithEmailAndPassword(authInstance, email, password).catch(
    (error: FirebaseError) => {
      // Handle specific sign-in errors and provide user-friendly messages
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          setError('root.serverError', {
            type: 'manual',
            message: 'Invalid email or password. Please try again.',
          });
          break;
        default:
          setError('root.serverError', {
            type: error.code,
            message: 'An unexpected error occurred. Please try again later.',
          });
          console.error(`Sign-In Error: ${error.code} - ${error.message}`);
          break;
      }
    }
  );
}
