import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  failed: boolean;
}

/** If anything goes wrong while drawing the card, show a calm message and a way to reopen it. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Invitation failed to render', error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="fallback" role="alert">
        <h1>We couldn’t open the invitation</h1>
        <p>Something went wrong while drawing the card. Nothing is lost — just open it again.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Open the invitation
        </button>
      </div>
    );
  }
}
