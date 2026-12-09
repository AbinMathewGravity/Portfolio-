import { Component, type ReactNode } from "react";

// Graceful degradation: one broken section hides itself, rest of site lives.
export class SafeSection extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err: unknown) {
    if (import.meta.env.DEV) console.error("[SafeSection]", err);
  }
  render() { return this.state.failed ? null : this.props.children; }
}
