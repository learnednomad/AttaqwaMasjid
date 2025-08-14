import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
          <View className="rounded-xl bg-red-50 p-6 w-full max-w-md">
            <View className="items-center mb-4">
              <View className="rounded-full bg-red-100 p-3 mb-3">
                <Ionicons name="alert-circle" size={32} color="#DC2626" />
              </View>
              <Text className="text-lg font-bold text-charcoal-900 text-center">
                Something went wrong
              </Text>
              <Text className="text-sm text-charcoal-600 text-center mt-2">
                We're sorry, but something unexpected happened. Please try again.
              </Text>
            </View>

            {__DEV__ && this.state.error && (
              <View className="bg-red-100 p-3 rounded-lg mb-4">
                <Text className="text-xs text-red-700 font-mono">
                  {this.state.error.message}
                </Text>
              </View>
            )}

            {this.props.showRetry !== false && (
              <Pressable
                onPress={this.handleRetry}
                className="bg-primary-500 rounded-lg px-6 py-3"
                accessibilityRole="button"
                accessibilityLabel="Try again"
                accessibilityHint="Retry the failed operation"
              >
                <Text className="text-white font-semibold text-center">
                  Try Again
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
    <View className="rounded-xl bg-orange-50 p-6 w-full max-w-md">
      <View className="items-center mb-4">
        <View className="rounded-full bg-orange-100 p-3 mb-3">
          <Ionicons name="school-outline" size={32} color="#EA580C" />
        </View>
        <Text className="text-lg font-bold text-charcoal-900 text-center">
          Learning Content Unavailable
        </Text>
        <Text className="text-sm text-charcoal-600 text-center mt-2">
          We couldn't load the educational content. This might be due to a network issue or the content is temporarily unavailable.
        </Text>
      </View>

      <View className="gap-3">
        {onRetry && (
          <Pressable
            onPress={onRetry}
            className="bg-primary-500 rounded-lg px-6 py-3"
            accessibilityRole="button"
            accessibilityLabel="Retry loading content"
            accessibilityHint="Try to load the educational content again"
          >
            <Text className="text-white font-semibold text-center">
              Try Again
            </Text>
          </Pressable>
        )}
        
        {onGoBack && (
          <Pressable
            onPress={onGoBack}
            className="border border-primary-500 rounded-lg px-6 py-3"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            accessibilityHint="Return to the previous screen"
          >
            <Text className="text-primary-600 font-semibold text-center">
              Go Back
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  </View>
);