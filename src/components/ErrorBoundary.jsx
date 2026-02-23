import React from 'react'

/**
 * Catches React render errors and shows a fallback UI instead of a blank crash.
 * Wrap app or route trees in production to avoid full-page white screen on errors.
 */
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="min-h-screen bg-[#050510] flex flex-col items-center justify-center p-6 text-center">
          <p className="text-red-400 font-mono text-sm mb-2">เกิดข้อผิดพลาด</p>
          <p className="text-white/60 text-xs max-w-md mb-4">
            {this.state.error?.message || 'Unknown error'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm"
          >
            ลองอีกครั้ง
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
