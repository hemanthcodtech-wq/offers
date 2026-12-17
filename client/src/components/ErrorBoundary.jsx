import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px 20px',
            textAlign: 'center',
            color: '#fff'
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '18px',
              padding: '28px 22px'
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#ffd700', marginBottom: '10px' }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: '13px', color: '#a0a0a0', marginBottom: '20px', lineHeight: 1.5 }}>
              This page ran into a temporary display error. Reload or go back home to continue.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  background: '#ffd700',
                  color: '#000',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 18px',
                  fontWeight: '800',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  window.location.href = '/';
                }}
                style={{
                  background: '#27272a',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  padding: '10px 18px',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
