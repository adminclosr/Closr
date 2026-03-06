import React from 'react';
import { SignUp } from '@clerk/react';
import AuthLayout from './AuthLayout';
import { clerkAppearance } from './SignInPage';

export default function SignUpPage() {
    return (
        <AuthLayout>
            <SignUp
                signInUrl="/sign-in"
                fallbackRedirectUrl="/dashboard"
                appearance={clerkAppearance}
            />
        </AuthLayout>
    );
}
