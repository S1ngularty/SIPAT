
/**
 * Shared Clerk appearance for SIPAT.
 * Flat, minimal, border-driven visual language.
 */
export const clerkAppearance = {
  variables: {
    colorPrimary: '#075c32',
    colorText: '#171717',
    colorTextSecondary: '#737373',
    colorBackground: '#ffffff',
    colorInputBackground: '#ffffff',
    colorInputText: '#171717',
    colorDanger: '#b42318',
    colorSuccess: '#067647',

    borderRadius: '0.5rem',
    fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    fontSize: '0.9375rem',
  },

  elements: {
    // Container
    rootBox: {
      width: '100%',
    },

    cardBox: {
      width: '100%',
      boxShadow: 'none',
    },

    card: {
      padding: '0',
      boxShadow: 'none',
      border: 'none',
      backgroundColor: 'transparent',
    },

    // Header
    headerTitle: {
      fontFamily: "'Inter Tight', 'Helvetica Neue', Arial, sans-serif",
      fontWeight: '500',
      letterSpacing: '-0.035em',
    },

    headerSubtitle: {
      color: '#737373',
      fontSize: '0.875rem',
      lineHeight: '1.6',
    },

    // Form fields
    formFieldLabel: {
      color: '#404040',
      fontSize: '0.8125rem',
      fontWeight: '500',
      marginBottom: '0.4rem',
    },

    formFieldInput: {
      height: '2.875rem',
      border: '1px solid #e5e5e5',
      borderRadius: '0.5rem',
      backgroundColor: '#ffffff',
      boxShadow: 'none',
      fontSize: '0.875rem',
      transition: 'border-color 150ms ease',
    },

    formFieldInputShowPasswordButton: {
      color: '#737373',
    },

    formFieldHintText: {
      color: '#737373',
      fontSize: '0.75rem',
    },

    formFieldErrorText: {
      fontSize: '0.75rem',
    },

    // Primary action
    formButtonPrimary: {
      height: '2.875rem',
      backgroundColor: '#075c32',
      border: '1px solid #075c32',
      borderRadius: '0.5rem',
      boxShadow: 'none',
      fontSize: '0.875rem',
      fontWeight: '500',
      textTransform: 'none',
      transition: 'background-color 150ms ease',

      '&:hover': {
        backgroundColor: '#064b2a',
        boxShadow: 'none',
      },
    },

    // Links
    footerActionLink: {
      color: '#075c32',
      fontWeight: '500',
      textDecoration: 'none',
    },

    // Footer
    footer: {
      backgroundColor: 'transparent',
    },

    footerActionText: {
      color: '#737373',
      fontSize: '0.8125rem',
    },

    // Dividers
    dividerLine: {
      backgroundColor: '#e5e5e5',
    },

    dividerText: {
      color: '#a3a3a3',
      fontSize: '0.75rem',
    },

    // Social authentication
    socialButtonsBlockButton: {
      height: '2.875rem',
      border: '1px solid #e5e5e5',
      borderRadius: '0.5rem',
      backgroundColor: '#ffffff',
      boxShadow: 'none',
      fontSize: '0.875rem',
      fontWeight: '500',

      '&:hover': {
        backgroundColor: '#fafafa',
        boxShadow: 'none',
      },
    },

    // Remove visual elevation
    alert: {
      boxShadow: 'none',
    },
  },
}
