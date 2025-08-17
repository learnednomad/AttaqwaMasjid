import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';

interface IslamicErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
}

interface IslamicErrorBoundaryProps {
  children: React.ReactNode;
  fallbackMessage?: string;
  onRetry?: () => void;
}

export class IslamicErrorBoundary extends React.Component<
  IslamicErrorBoundaryProps,
  IslamicErrorBoundaryState
> {
  constructor(props: IslamicErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): IslamicErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Islamic Error Boundary caught error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });

    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      const errorType = this.state.error?.message?.includes('prayer')
        ? 'prayer'
        : 'general';

      return (
        <View className="flex-1 items-center justify-center bg-white p-6">
          <View className="items-center">
            {/* Islamic Icon */}
            <View className="bg-islamic-green-100 mb-4 size-16 items-center justify-center rounded-full">
              <Ionicons name="moon-outline" size={32} color="#238548" />
            </View>

            {/* Bismillah Header */}
            <Text className="text-islamic-navy-800 mb-2 text-center text-lg font-semibold">
              Bismillah - Please Try Again
            </Text>

            {/* Error Message with Islamic Context */}
            <Text className="mb-4 max-w-xs text-center text-gray-600">
              {errorType === 'prayer'
                ? 'Prayer times are temporarily unavailable. Using approximate times for your worship.'
                : this.props.fallbackMessage ||
                  'Something went wrong. We are working to resolve this issue.'}
            </Text>

            {/* Islamic Dua */}
            <View className="bg-islamic-green-50 mb-4 rounded-lg p-3">
              <Text className="text-islamic-green-800 arabic text-center text-sm">
                حسبنا الله ونعم الوكيل
              </Text>
              <Text className="text-islamic-green-600 mt-1 text-center text-xs">
                Allah is sufficient for us and He is the best disposer of
                affairs
              </Text>
            </View>

            {/* Retry Button */}
            <Pressable
              onPress={this.handleRetry}
              className="bg-islamic-green-500 rounded-lg px-6 py-3"
              accessibilityRole="button"
              accessibilityLabel="Try again"
            >
              <Text className="font-semibold text-white">
                Try Again - In Sha Allah
              </Text>
            </Pressable>

            {/* Debug Info (Development Only) */}
            {__DEV__ && this.state.error && (
              <View className="mt-4 rounded bg-gray-100 p-3">
                <Text className="text-center text-xs text-gray-600">
                  Debug: {this.state.error.message}
                </Text>
              </View>
            )}
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

// HOC for wrapping Islamic components with error boundary
export const withIslamicErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallbackMessage?: string
) => {
  return (props: P) => (
    <IslamicErrorBoundary fallbackMessage={fallbackMessage}>
      <Component {...props} />
    </IslamicErrorBoundary>
  );
};
