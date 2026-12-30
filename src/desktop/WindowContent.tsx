import { Component, Suspense, type ReactNode } from "react";
export class WindowContent extends Component<{
  name: string;
  children: ReactNode;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    const { name, children } = this.props;
    if (this.state.failed)
      return (
        <div role="alert" lang="en" className="game">
          Couldn’t load {name}.{" "}
          <button onClick={() => location.reload()}>Reload page</button>
        </div>
      );
    return (
      <Suspense
        fallback={
          <div role="status" className="game">
            {name}…
          </div>
        }
      >
        {children}
      </Suspense>
    );
  }
}
