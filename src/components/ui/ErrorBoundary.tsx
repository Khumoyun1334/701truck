import { Component, type ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** Keeps the app usable if a 3D scene (or a lazy chunk) fails — renders the fallback instead. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[701 TRUCK] component failed, showing fallback', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
