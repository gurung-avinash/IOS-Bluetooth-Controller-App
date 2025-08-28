import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as ScreenOrientation from "expo-screen-orientation";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BluetoothProvider } from "@/providers/bluetooth-provider";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen 
        name="settings" 
        options={{ 
          title: "Settings",
          headerStyle: { backgroundColor: "#1B56FD" },
          headerTintColor: "white",
          headerTitleStyle: { fontWeight: "bold" }
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
    
    // Lock to landscape orientation with error handling
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      } catch (error) {
        console.log('Screen orientation lock not supported on this device:', error);
      }
    };
    
    lockOrientation();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <BluetoothProvider>
          <RootLayoutNav />
        </BluetoothProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}