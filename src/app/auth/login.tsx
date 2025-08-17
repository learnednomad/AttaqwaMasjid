import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { z } from 'zod';

import { useLogin } from '@/api/auth/use-auth';
import { Button, FocusAwareStatusBar, Input, Text } from '@/components/ui';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginFormData) => {
    login(data, {
      onSuccess: () => {
        showMessage({
          message: 'Welcome back!',
          type: 'success',
        });
        router.replace('/(app)');
      },
      onError: (error: any) => {
        showMessage({
          message:
            error?.response?.data?.message || 'Invalid email or password',
          type: 'danger',
        });
      },
    });
  };

  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center px-6 py-12">
            {/* Logo and Title */}
            <View className="mb-8 items-center">
              <View className="mb-4 size-24 items-center justify-center rounded-full bg-primary-100">
                <Text className="text-4xl font-bold text-primary-600">AT</Text>
              </View>
              <Text className="text-3xl font-bold text-charcoal-900">
                Masjid At-Taqwa
              </Text>
              <Text className="mt-2 text-base text-charcoal-600">
                Sign in to your account
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-4">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Email"
                    placeholder="Enter your email"
                    value={value}
                    onChangeText={onChange}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Enter your password"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors.password?.message}
                  />
                )}
              />

              <Button
                onPress={handleSubmit(onSubmit)}
                loading={isPending}
                className="mt-6"
                label="Sign In"
              />

              <View className="mt-4 flex-row justify-center">
                <Text className="text-charcoal-600">
                  Don&apos;t have an account?{' '}
                </Text>
                <Text
                  className="font-semibold text-primary-600"
                  onPress={() => router.push('/auth/register')}
                >
                  Sign Up
                </Text>
              </View>

              {/* TODO: Implement forgot password screen
              <Text
                className="mt-4 text-center text-primary-600"
                onPress={() => router.push('/auth/forgot-password')}
              >
                Forgot Password?
              </Text>
              */}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
