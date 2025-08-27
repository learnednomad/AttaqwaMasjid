import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Platform, View, Text } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

// Import all screens
import { HomeScreen } from '@/screens/HomeScreen';
import { PrayerTimesScreen } from '@/screens/PrayerTimesScreen';
import { EducationScreen } from '@/screens/EducationScreen';
import { QuranScreen } from '@/screens/QuranScreen';
import { CommunityScreen } from '@/screens/CommunityScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';

// New feature screens
import { EnhancedPrayerTimes } from '@/features/prayers/EnhancedPrayerTimes';
import { QuranMemorizationTracker } from '@/features/quran/QuranMemorizationTracker';
import { InteractiveQuizSystem } from '@/features/quiz/InteractiveQuizSystem';
import { WebRTCVideoConference } from '@/features/halaqah/WebRTCVideoConference';
import { TeacherContentStudio } from '@/features/teacher/TeacherContentStudio';
import { EducationHome } from '@/features/education/screens/EducationHome';
import { ParentDashboard } from '@/features/education/screens/ParentDashboard';
import { AgeGroupSelector } from '@/features/education/components/AgeGroupSelector';

// Admin screens
import { AdminDashboard } from '@/screens/admin/AdminDashboard';
import { ContentModeration } from '@/screens/admin/ContentModeration';
import { UserManagement } from '@/screens/admin/UserManagement';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Education Stack Navigator
function EducationStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#059669',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="EducationHome" 
        component={EducationHome}
        options={{ title: 'Islamic Education' }}
      />
      <Stack.Screen 
        name="AgeGroupSelector" 
        component={AgeGroupSelector}
        options={{ title: 'Select Age Group' }}
      />
      <Stack.Screen 
        name="QuizSystem" 
        component={InteractiveQuizSystem}
        options={{ title: 'Interactive Quiz' }}
      />
      <Stack.Screen 
        name="ParentDashboard" 
        component={ParentDashboard}
        options={{ title: 'Parent Dashboard' }}
      />
      <Stack.Screen 
        name="TeacherStudio" 
        component={TeacherContentStudio}
        options={{ title: 'Content Studio' }}
      />
    </Stack.Navigator>
  );
}

// Quran Stack Navigator
function QuranStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#059669',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="QuranHome" 
        component={QuranScreen}
        options={{ title: 'Al-Quran' }}
      />
      <Stack.Screen 
        name="MemorizationTracker" 
        component={QuranMemorizationTracker}
        options={{ title: 'Memorization Tracker' }}
      />
    </Stack.Navigator>
  );
}

// Community Stack Navigator
function CommunityStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#059669',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="CommunityHome" 
        component={CommunityScreen}
        options={{ title: 'Community' }}
      />
      <Stack.Screen 
        name="LiveHalaqah" 
        component={WebRTCVideoConference}
        options={{ 
          title: 'Live Halaqah',
          headerShown: false, // Hide header for video conference
        }}
      />
    </Stack.Navigator>
  );
}

// Admin Stack Navigator
function AdminStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#DC2626',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="AdminDashboard" 
        component={AdminDashboard}
        options={{ title: 'Admin Dashboard' }}
      />
      <Stack.Screen 
        name="ContentModeration" 
        component={ContentModeration}
        options={{ title: 'Content Moderation' }}
      />
      <Stack.Screen 
        name="UserManagement" 
        component={UserManagement}
        options={{ title: 'User Management' }}
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
function MainTabs() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const isParent = user?.isParent;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Prayers':
              iconName = focused ? 'time' : 'time-outline';
              break;
            case 'Education':
              iconName = focused ? 'school' : 'school-outline';
              break;
            case 'Quran':
              iconName = focused ? 'book' : 'book-outline';
              break;
            case 'Community':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Admin':
              iconName = focused ? 'shield' : 'shield-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          paddingBottom: Platform.OS === 'ios' ? 20 : 5,
          height: Platform.OS === 'ios' ? 85 : 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Prayers" component={EnhancedPrayerTimes} />
      <Tab.Screen 
        name="Education" 
        component={EducationStack}
        options={{
          tabBarBadge: isParent ? '!' : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#F59E0B',
            color: '#FFFFFF',
          },
        }}
      />
      <Tab.Screen name="Quran" component={QuranStack} />
      <Tab.Screen 
        name="Community" 
        component={CommunityStack}
        options={{
          tabBarBadge: undefined, // Can show live indicator
        }}
      />
      {isAdmin && (
        <Tab.Screen 
          name="Admin" 
          component={AdminStack}
          options={{
            tabBarBadgeStyle: {
              backgroundColor: '#DC2626',
            },
          }}
        />
      )}
    </Tab.Navigator>
  );
}

// Auth Stack Navigator
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// Root Navigator
export function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}