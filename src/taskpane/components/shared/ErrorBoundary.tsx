import React, { Component, type ReactNode } from "react";
import { Text, Button } from "@fluentui/react-components";

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
          <Text weight="semibold" style={{ color: "#c50f1f" }}>
            {this.props.label ?? "Something went wrong"}
          </Text>
          <Text size={200} style={{ color: "#444", fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
            {this.state.error.message}
          </Text>
          <Button size="small" onClick={this.reset}>Try again</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
