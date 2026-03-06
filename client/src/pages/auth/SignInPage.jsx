import React from 'react';
import { SignIn } from '@clerk/react';
import AuthLayout from './AuthLayout';

export const clerkAppearance = {
    layout: {
        socialButtonsPlacement: 'bottom',
        logoImageUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', // Transparent pixel to hide Clerk logo
        showOptionalFields: false
    },
    variables: {
        colorPrimary: '#0066FF',
        colorBackground: 'transparent',
        colorText: 'white',
        colorTextSecondary: '#94A3B8',
        colorInputBackground: '#0B0F19',
        colorInputText: 'white',
        colorDanger: '#EF4444',
        colorSuccess: '#22c55e',
        borderRadius: '0.75rem',
        fontFamily: 'Sora, sans-serif'
    },
    elements: {
        rootBox: "w-full mx-auto shadow-none",
        cardBox: "w-full shadow-none bg-transparent rounded-none",
        card: "bg-transparent shadow-none p-0 w-full",
        headerTitle: "text-3xl font-sora font-extrabold text-white mb-2",
        headerSubtitle: "text-[#94A3B8] text-[15px]",
        formButtonPrimary: "bg-[#0066FF] hover:bg-[#0052CC] text-white border-0 shadow-[0_0_20px_rgba(0,102,255,0.3)] transition-all font-semibold py-3 mt-2",
        formFieldInput: "bg-[#111827] border-[#1E293B] hover:border-[#334155] focus:bg-[#111827] focus:border-[#0066FF] text-white focus:ring-4 focus:ring-[#0066FF]/10 py-3.5 px-4 rounded-xl transition-all shadow-none",
        formFieldLabel: "text-[#CBD5E1] font-medium mb-1.5",
        socialButtonsBlockButton: "bg-[#111827] border border-[#1E293B] hover:bg-[#1E293B] hover:border-[#334155] text-white transition-all py-3.5 rounded-xl shadow-none",
        socialButtonsBlockButtonText: "text-white font-semibold flex-1",
        dividerRow: "mb-6 mt-2",
        dividerLine: "bg-[#1E293B]",
        dividerText: "text-[#64748B] font-medium px-4",
        footerActionText: "text-[#94A3B8]",
        footerActionLink: "text-[#0066FF] hover:text-[#3B82F6] font-semibold transition-colors",
        identityPreviewText: "text-white font-medium",
        identityPreviewEditButtonIcon: "text-[#0066FF] hover:text-[#3B82F6]",
        formFieldInputShowPasswordButton: "text-[#64748B] hover:text-white transition-colors",
        footer: "bg-transparent border-0 p-0 mt-8",
        footerAction: "justify-start text-[15px]",
        formFieldRow: "mb-5",
        logoBox: "hidden", // Attempts to completely hide the logo container
        headerContent: "ml-0 text-left",
    }
};

export default function SignInPage() {
    return (
        <AuthLayout>
            <SignIn
                signUpUrl="/sign-up"
                fallbackRedirectUrl="/dashboard"
                appearance={clerkAppearance}
            />
        </AuthLayout>
    );
}
