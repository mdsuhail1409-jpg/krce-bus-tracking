import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('KRCE 3D UI Error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', background: '#07090e', color: '#fbf0d9', padding: 32, fontFamily: 'Inter, sans-serif' }}>
          <h2 style={{ color: '#e5c287', fontSize: 20, fontWeight: 700 }}>KRCE TransitAdmin 3D — Runtime Notice</h2>
          <pre style={{ marginTop: 12, padding: 16, background: '#111622', borderRadius: 12, color: '#fca5a5', overflow: 'auto', fontSize: 12 }}>
            {this.state.error.message}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
)

