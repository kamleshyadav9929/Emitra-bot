import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { ClerkProvider } from '@clerk/react'
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import App from './App.jsx'
import './index.css'

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!clerkPubKey) {
  throw new Error('Missing Clerk publishable key. Add VITE_CLERK_PUBLISHABLE_KEY to frontend/.env')
}

// Organic Tonal Clerk Appearance
const clerkAppearance = {
  variables: {
    colorPrimary:          '#15803D',
    colorText:             '#0F172A',
    colorTextSecondary:    '#526058',
    colorBackground:       '#FFFFFF',
    colorInputBackground:  '#EDF1EA',
    borderRadius:          '18px',
    fontFamily:            "'Bricolage Grotesque', sans-serif",
    fontSize:              '15px',
  },
  elements: {
    card:                    'shadow-none rounded-[24px] border-0 overflow-hidden bg-[var(--bg-surface)]',
    headerTitle:             'font-extrabold text-[var(--text-primary)] text-[22px] tracking-tight',
    headerSubtitle:          'text-[var(--text-muted)] text-[14px]',
    socialButtonsBlockButton:
      'border-0 bg-[var(--bg-recessed)] rounded-[18px] font-bold text-[14px] text-[var(--text-primary)] hover:opacity-90 transition-all h-12 shadow-none',
    socialButtonsBlockButtonText: 'font-bold text-[14px]',
    dividerLine:             'bg-transparent',
    dividerText:             'text-[var(--text-muted)] text-[11px] font-bold tracking-widest uppercase',
    formFieldLabel:          'text-[12px] font-bold text-[var(--text-muted)] tracking-wide mb-1.5',
    formFieldInput:
      'bg-[var(--bg-recessed)] border-0 rounded-[18px] px-4 py-3.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:ring-0 focus:shadow-[0_0_0_3px_rgba(21,128,61,0.14)] transition-all shadow-none outline-none',
    formButtonPrimary:
      'bg-[var(--accent-primary)] text-white font-bold text-[15px] min-h-[52px] rounded-[18px] border-0 hover:opacity-95 transition-all normal-case w-full shadow-none',
    footerActionLink:        'text-[var(--accent-primary)] font-bold hover:underline',
    footerActionText:        'text-[var(--text-muted)] text-[13px]',
    formFieldErrorText:      'text-[var(--danger)] text-[12px] font-bold mt-1',
    alert:                   'rounded-[18px] border-0 bg-[var(--danger-soft)] text-[var(--danger)] text-[13px]',
    alertText:               'text-[13px]',
    identityPreviewText:     'text-[14px] text-[var(--text-primary)]',
    identityPreviewEditButton: 'text-[var(--accent-primary)]',
    cardBox:                 'shadow-none border-0',
  },
  layout: {
    socialButtonsPlacement: 'top',
    logoPlacement:          'none',
  },
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <ClerkProvider
          publishableKey={clerkPubKey}
          afterSignOutUrl="/"
          appearance={clerkAppearance}
        >
          <HelmetProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </HelmetProvider>
        </ClerkProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
