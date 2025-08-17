import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { 
  KeyboardAvoidingView, 
  Platform, 
  Pressable, 
  ScrollView, 
  View 
} from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { z } from 'zod';

import { useLogin } from '@/api/auth/use-auth';
import { Button, FocusAwareStatusBar, Input, Text } from '@/components/ui';

const educationLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'teacher', 'instructor', 'admin']),
});

type EducationLoginFormData = z.infer<typeof educationLoginSchema>;

const EDUCATION_ROLES = [
  {
    id: 'student',
    title: 'Student',
    description: 'Access educational content and track progress',
    icon: 'school-outline' as const,
    color: 'bg-blue-100' as const,
    iconColor: '#2563EB' as const,
  },
  {
    id: 'teacher',
    title: 'Teacher',
    description: 'Manage classes and student progress',
    icon: 'person-outline' as const,
    color: 'bg-green-100' as const,
    iconColor: '#059669' as const,
  },
  {
    id: 'instructor',
    title: 'Instructor',
    description: 'Create content and advanced teaching tools',
    icon: 'library-outline' as const,
    color: 'bg-purple-100' as const,
    iconColor: '#7C3AED' as const,
  },
  {
    id: 'admin',
    title: 'Administrator',
    description: 'Full system access and management',
    icon: 'settings-outline' as const,
    color: 'bg-orange-100' as const,
    iconColor: '#EA580C' as const,
  },
];

export default function EducationLoginScreen() {
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();
  const [selectedRole, setSelectedRole] = useState<string>('student');

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<EducationLoginFormData>({
    resolver: zodResolver(educationLoginSchema),
    defaultValues: {
      email: '',
      password: '',
      role: 'student',
    },
  });

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    setValue('role', roleId as any);
  };

  const onSubmit = (data: EducationLoginFormData) => {
    login(data, {
      onSuccess: () => {
        showMessage({
          message: `Welcome ${data.role}!`,
          description: 'Successfully logged into education portal',
          type: 'success',
        });
        router.replace('/(app)/education');
      },
      onError: (error: any) => {
        showMessage({
          message:
            error?.response?.data?.message || 'Invalid credentials or insufficient permissions',
          type: 'danger',
        });
      },
    });
  };

  const selectedRoleData = EDUCATION_ROLES.find(role => role.id === selectedRole);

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
          <View className="flex-1 px-6 py-12">
            {/* Header */}
            <View className="mb-8">
              <Pressable
                onPress={() => router.back()}
                className="mb-4 flex-row items-center"
              >
                <Ionicons name="arrow-back" size={24} color="#374151" />
                <Text className="ml-2 text-base text-charcoal-600">Back</Text>
              </Pressable>
              
              <View className="items-center">
                <View className="mb-4 size-24 items-center justify-center rounded-full bg-primary-100">
                  <Ionicons name="school" size={40} color="#238548" />
                </View>
                <Text className="text-3xl font-bold text-charcoal-900">
                  Education Portal
                </Text>
                <Text className="mt-2 text-center text-base text-charcoal-600">
                  Sign in as a student, teacher, or administrator
                </Text>
              </View>
            </View>

            {/* Role Selection */}
            <View className="mb-6">
              <Text className="mb-4 text-lg font-semibold text-charcoal-900">
                Select Your Role
              </Text>
              <View className="gap-3">
                {EDUCATION_ROLES.map((role) => (
                  <Pressable
                    key={role.id}
                    onPress={() => handleRoleSelect(role.id)}
                    className={`rounded-xl border p-4 ${
                      selectedRole === role.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className={`rounded-lg p-3 ${role.color}`}>
                        <Ionicons
                          name={role.icon}
                          size={24}
                          color={role.iconColor}
                        />
                      </View>
                      <View className="ml-4 flex-1">
                        <Text className="text-base font-semibold text-charcoal-900">
                          {role.title}
                        </Text>
                        <Text className="mt-1 text-sm text-charcoal-600">
                          {role.description}
                        </Text>
                      </View>
                      {selectedRole === role.id && (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color="#238548"
                        />
                      )}
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Login Form */}
            <View className="space-y-4">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Email"
                    placeholder="Enter your education email"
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

              {/* Selected Role Display */}
              {selectedRoleData && (
                <View className="rounded-lg bg-neutral-50 p-4">
                  <Text className="text-sm text-charcoal-600">
                    Signing in as: <Text className="font-semibold text-primary-600">
                      {selectedRoleData.title}
                    </Text>
                  </Text>
                </View>
              )}

              <Button
                onPress={handleSubmit(onSubmit)}
                loading={isPending}
                className="mt-6"
                label={`Sign In as ${selectedRoleData?.title || 'Student'}`}
              />

              <View className="mt-6 rounded-lg bg-blue-50 p-4">
                <View className="flex-row items-start">
                  <Ionicons name="information-circle" size={20} color="#2563EB" />
                  <View className="ml-3 flex-1">
                    <Text className="text-sm font-medium text-blue-900">
                      Education Access Only
                    </Text>
                    <Text className="mt-1 text-sm text-blue-700">
                      This login is specifically for students, teachers, and administrators. 
                      Regular mosque services are available without login.
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}