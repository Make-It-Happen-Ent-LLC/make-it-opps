"use client";
import { Component, type ErrorInfo, type ReactNode } from "react";
export class CanvasErrorBoundary extends Component<{children: ReactNode; onError?: () => void}, {failed: boolean}> {
  state = { failed: false };
  static getDerivedStateFromError(){ return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo){ this.props.onError?.(); console.error("DJ YS visual unavailable", error, info); }
  render(){
    if(this.state.failed) return <div className="visual-fallback" role="status">Interactive visual unavailable. The full experience remains below.</div>;
    return this.props.children;
  }
}
