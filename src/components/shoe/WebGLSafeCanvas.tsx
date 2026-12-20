import React, { Component, ReactNode, useEffect, useState } from 'react';

export function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const WebGLSafeContainer: React.FC<{
  fallback: ReactNode;
  children: ReactNode;
  className?: string;
}> = ({ fallback, children, className }) => {
  const [supported, setSupported] = useState<boolean>(true);

  useEffect(() => {
    setSupported(checkWebGLSupport());
  }, []);

  if (!supported) {
    return <div className={className}>{fallback}</div>;
  }

  return (
    <WebGLErrorBoundary fallback={<div className={className}>{fallback}</div>}>
      <div className={className}>{children}</div>
    </WebGLErrorBoundary>
  );
};
