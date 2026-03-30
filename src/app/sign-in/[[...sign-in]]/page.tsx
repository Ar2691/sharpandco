// src/app/sign-in/[[...sign-in]]/page.tsx
// Clerk handles everything — this just renders their hosted sign-in component.

import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF8F3' }}>
      <SignIn />
    </div>
  )
}