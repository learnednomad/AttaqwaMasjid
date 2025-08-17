import { Stack } from 'expo-router';
import React from 'react';

export default function EducationLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#238548', // Islamic green
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Islamic Education',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="category/[id]"
        options={{
          title: 'Category',
        }}
      />
      <Stack.Screen
        name="content/[id]"
        options={{
          title: 'Content',
        }}
      />
      <Stack.Screen
        name="progress"
        options={{
          title: 'Learning Progress',
        }}
      />
    </Stack>
  );
}