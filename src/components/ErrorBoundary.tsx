import { Component, type CSSProperties, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onRecover: () => void;
}

interface State {
  hasError: boolean;
}

// Catches errors thrown during React rendering. Games also run their own
// loop outside React (see App's window 'error' listener), so this is one
// half of the crash safety net, not the whole thing.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Nova crashed, returning to home screen:', error);
  }

  private handleReturnHome = () => {
    this.props.onRecover();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={crashScreenStyle}>
          <button style={homeButtonStyle} onClick={this.handleReturnHome} aria-label="Go home">
            {'\u{1F3E0}'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const crashScreenStyle: CSSProperties = {
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#1b1033',
};

const homeButtonStyle: CSSProperties = {
  fontSize: '4rem',
  padding: '2rem',
  borderRadius: '50%',
  border: 'none',
  background: '#ffffff',
};
