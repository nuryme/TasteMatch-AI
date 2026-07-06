import { Component } from 'react'

export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error(error)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-ink text-cream px-6 text-center">
        <h1 className="font-serif text-3xl">Something went wrong</h1>
        <p className="text-cream/70">Please refresh the page. If the problem continues, come back later.</p>
        <button
          onClick={() => window.location.assign('/')}
          className="mt-2 rounded-full bg-saffron px-6 py-2 text-ink font-medium"
        >
          Back to home
        </button>
      </div>
    )
  }
}
