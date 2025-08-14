import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';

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
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): IslamicErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Islamic Error Boundary caught error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      const errorType = this.state.error?.message?.includes('prayer') ? 'prayer' : 'general';
      
      return (
        <View className="flex-1 justify-center items-center p-6 bg-white">
          <View className="items-center">
            {/* Islamic Icon */}
            <View className="w-16 h-16 rounded-full bg-islamic-green-100 items-center justify-center mb-4">
              <Ionicons name="moon-outline" size={32} color="#238548" />
            </View>
            
            {/* Bismillah Header */}
            <Text className="text-lg font-semibold text-islamic-navy-800 mb-2 text-center">
              Bismillah - Please Try Again
            </Text>
            
            {/* Error Message with Islamic Context */}
            <Text className="text-center text-gray-600 mb-4 max-w-xs">
              {errorType === 'prayer' 
                ? 'Prayer times are temporarily unavailable. Using approximate times for your worship.'
                : this.props.fallbackMessage || 'Something went wrong. We are working to resolve this issue.'
              }
            </Text>
            
            {/* Islamic Dua */}
            <View className="bg-islamic-green-50 p-3 rounded-lg mb-4">
              <Text className="text-center text-islamic-green-800 text-sm arabic">
                حسبنا الله ونعم الوكيل
              </Text>
              <Text className="text-center text-islamic-green-600 text-xs mt-1">
                Allah is sufficient for us and He is the best disposer of affairs
              </Text>
            </View>
            
            {/* Retry Button */}
            <Pressable
              onPress={this.handleRetry}
              className="bg-islamic-green-500 px-6 py-3 rounded-lg"
              accessibilityRole="button"
              accessibilityLabel="Try again"
            >
              <Text className="text-white font-semibold">
                Try Again - In Sha Allah
              </Text>
            </Pressable>
            
            {/* Debug Info (Development Only) */}
            {__DEV__ && this.state.error && (
              <View className="mt-4 p-3 bg-gray-100 rounded">
                <Text className="text-xs text-gray-600 text-center">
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