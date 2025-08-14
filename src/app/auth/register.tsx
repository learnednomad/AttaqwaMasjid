import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { z } from 'zod';

import { useRegister } from '@/api/auth/use-auth';
import { Button, FocusAwareStatusBar, Input, Text } from '@/components/ui';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const router = useRouter();
  const { mutate: register, isPending } = useRegister();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    const { confirmPassword, phone, ...registerData } = data;
    register(
      { ...registerData, phoneNumber: phone },
      {
        onSuccess: () => {
          showMessage({
            message: 'Account created successfully!',
            type: 'success',
          });
          router.replace('/(app)');
        },
        onError: (error: any) => {
          showMessage({
            message:
              error?.response?.data?.message || 'Failed to create account',
            type: 'danger',
          });
        },
      }
    );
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
                Join Our Community
              </Text>
              <Text className="mt-2 text-base text-charcoal-600">
                Create your account to get started
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-4">
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Full Name"
                    placeholder="Enter your full name"
                    value={value}
                    onChangeText={onChange}
                    error={errors.name?.message}
                  />
                )}
              />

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
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Phone Number"
                    placeholder="Enter your phone number"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                    error={errors.phone?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Create a password"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors.password?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Confirm Password"
                    placeholder="Confirm your password"
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    error={errors.confirmPassword?.message}
                  />
                )}
              />

              <Button
                onPress={handleSubmit(onSubmit)}
                loading={isPending}
                className="mt-6"
                label="Create Account"
              />

              <View className="mt-4 flex-row justify-center">
                <Text className="text-charcoal-600">
                  Already have an account?{' '}
                </Text>
                <Text
                  className="font-semibold text-primary-600"
                  onPress={() => router.push('/auth/login')}
                >
                  Sign In
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
