import React from "react";

// ============================================================================
// AP Care — Pre-Pilot Foundations: Reusable React Error Boundary
// Prevents a runtime error inside any single tab or component from turning
// the entire nursery tablet into a blank grey screen.
// ============================================================================

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    // Log cleanly for debugging without exposing raw internals to parents/staff
    console.error(
      `[ErrorBoundary${this.props.sectionName ? `: ${this.props.sectionName}` : ""}]`,
      error,
      info?.componentStack
    );
    if (typeof this.props.onError === "function") this.props.onError(error);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      const section = this.props.sectionName || "this section";
      return (
        <div
          role="alert"
          className="rounded-2xl border-2 border-red-200 bg-white p-6 max-w-xl mx-auto my-6 space-y-3 shadow-sm"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#B42318]">
              Something went wrong in {section}
            </h2>
            <p className="text-sm text-stone-600">
              The rest of AP Care is still safe to use. Tap <strong>Reload section</strong> below,
              or switch to another tab and come back.
            </p>
          </div>

          {this.props.showDetails && this.state.errorMessage && (
            <pre className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs text-stone-700 overflow-x-auto whitespace-pre-wrap">
              {this.state.errorMessage}
            </pre>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36]"
            >
              Reload section
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50"
            >
              Refresh app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
