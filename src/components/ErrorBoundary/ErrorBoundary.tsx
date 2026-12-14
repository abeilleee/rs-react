import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/Button';
import { StateMessage } from '@/components/StateMessage';
import s from './ErrorBoundary.module.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={s.container}>
          <StateMessage message="Something went wrong" variant="error">
            <p className={s.message}>{this.state.error?.message ?? 'Unknown error'}</p>
            <Button onClick={this.handleReset}>Try again</Button>
          </StateMessage>
        </div>
      );
    }

    return this.props.children;
  }
}
