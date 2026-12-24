"use client";

import { Component, type ReactNode } from "react";

/**
 * Keeps an error inside the toy that made it. Without this, one broken toy takes
 * the whole page away, and a browser extension that moves a word is enough to
 * break one. It is a class because React offers it no other way. The ready-made
 * one of Next.js (`catchError`) would add 1.8 KB to every page, this one 0.2 KB.
 */
export class ToyGuard extends Component<
  { children: ReactNode },
  { broken: boolean }
> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="stage toy-broken">
        <p role="alert">This mini version stopped working.</p>
        <button
          type="button"
          className="toy-button"
          onClick={() => this.setState({ broken: false })}
        >
          Start it again
        </button>
      </div>
    );
  }
}
