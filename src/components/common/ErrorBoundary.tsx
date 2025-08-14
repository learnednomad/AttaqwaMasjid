import { Ionicons } from '@expo/vector-icons';
import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showRetry?: boolean;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View className="flex-1 items-center justify-center bg-white px-6">
          <View className="w-full max-w-md rounded-xl bg-red-50 p-6">
            <View className="mb-4 items-center">
              <View className="mb-3 rounded-full bg-red-100 p-3">
                <Ionicons name="alert-circle" size={32} color="#DC2626" />
              </View>
              <Text className="text-center text-lg font-bold text-charcoal-900">
                Connection Issue
              </Text>
              <Text className="mt-2 text-center text-sm text-charcoal-600">
                We'll keep trying to connect, In Sha Allah. Please check your
                network and try again.
              </Text>
            </View>

            {__DEV__ && this.state.error && (
              <View className="mb-4 rounded-lg bg-red-100 p-3">
                <Text className="font-mono text-xs text-red-700">
                  {this.state.error.message}
                </Text>
              </View>
            )}

            {this.props.showRetry !== false && (
              <Pressable
                onPress={this.handleRetry}
                className="rounded-lg bg-primary-500 px-6 py-3"
                accessibilityRole="button"
                accessibilityLabel="Try again"
                accessibilityHint="Retry the failed operation"
              >
                <Text className="text-center font-semibold text-white">
                  Try Again, In Sha Allah
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

// Hook-based error boundary for functional components
export const useErrorHandler = () => {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const captureError = React.useCallback((error: Error) => {
    console.error('Error captured:', error);
    setError(error);
  }, []);

  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);

  return { captureError, resetError, hasError: !!error };
};

// Educational content specific error component
export const EducationErrorFallback: React.FC<{
  error?: Error;
  onRetry?: () => void;
  onGoBack?: () => void;
}> = ({ error, onRetry, onGoBack }) => (
  <View className="flex-1 items-center justify-center bg-white px-6">
    <View className="w-full max-w-md rounded-xl bg-orange-50 p-6">
      <View className="mb-4 items-center">
        <View className="mb-3 rounded-full bg-orange-100 p-3">
          <Ionicons name="school-outline" size={32} color="#EA580C" />
        </View>
        <Text className="text-center text-lg font-bold text-charcoal-900">
          Islamic Content Temporarily Unavailable
        </Text>
        <Text className="mt-2 text-center text-sm text-charcoal-600">
          We couldn't load the Islamic educational content. Please check your
          connection and we'll try again, In Sha Allah.
        </Text>
      </View>

      <View className="gap-3">
        {onRetry && (
          <Pressable
            onPress={onRetry}
            className="rounded-lg bg-primary-500 px-6 py-3"
            accessibilityRole="button"
            accessibilityLabel="Retry loading content"
            accessibilityHint="Try to load the educational content again"
          >
            <Text className="text-center font-semibold text-white">
              Try Again
            </Text>
          </Pressable>
        )}

        {onGoBack && (
          <Pressable
            onPress={onGoBack}
            className="rounded-lg border border-primary-500 px-6 py-3"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            accessibilityHint="Return to the previous screen"
          >
            <Text className="text-center font-semibold text-primary-600">
              Go Back
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  </View>
);
