import { Component, type ReactNode, type ErrorInfo } from 'react';
import { AlertCircle } from 'lucide-react';

interface ProviderSignupBoundaryProps { children: ReactNode }
interface ProviderSignupBoundaryState { failed: boolean }
export default class ProviderSignupBoundary extends Component<ProviderSignupBoundaryProps, ProviderSignupBoundaryState> {
  state: ProviderSignupBoundaryState = { failed: false };
  static getDerivedStateFromError(): ProviderSignupBoundaryState { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Provider registration interface failed', error.name, info.componentStack);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section id="provider-register" className="provider-registration border-b border-border bg-background px-6 py-16" role="alert">
        <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-8">
          <AlertCircle className="mb-4 h-8 w-8 text-foreground" />
          <h2 className="text-2xl font-bold">Unable to display provider registration</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">Please retry. If the form remains unavailable, contact support@rydex.ng for registration assistance.</p>
          <button type="button" onClick={() => this.setState({ failed: false })} className="signup-secondary mt-6">Retry registration</button>
        </div>
      </section>
    );
  }
}
