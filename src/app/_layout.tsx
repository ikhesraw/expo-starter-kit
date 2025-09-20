import React, { useCallback, useEffect, useMemo } from "react"
import { Stack, SplashScreen } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react"
import { AuthProvider, useAuth } from "@/utils/auth"

SplashScreen.preventAutoHideAsync()

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_CLOUD_URL!, { unsavedChangesWarning: false })

export default function RootLayout() {
    return (
        <AuthProvider>
            <ConvexProviderWithAuth client={convex} useAuth={useAuthFromKeycloak}>
                <RootLayoutContent />
            </ConvexProviderWithAuth>
        </AuthProvider>
    )
}

function RootLayoutContent() {
    const { loggedIn, isLoading } = useAuth()

    useEffect(() => {
        if (!isLoading) SplashScreen.hideAsync()
    }, [isLoading])

    return (
        <>
            <StatusBar style="auto"/>
            <Stack>
                <Stack.Protected guard={loggedIn}>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                </Stack.Protected>
                <Stack.Protected guard={!loggedIn}>
                    <Stack.Screen name="sign-in" options={{ headerShown: false }} />
                </Stack.Protected>
            </Stack>
        </>
    )
}


export function useAuthFromKeycloak() {
    const { isLoading, loggedIn } = useAuth()

    const fetchAccessToken = useCallback(
        async () => {
            // implement your own logic to fetch token for convex
            return null
        },
        []
    );

    return useMemo(
        () => ({
            isLoading,
            isAuthenticated: loggedIn,
            fetchAccessToken,
        }),
        [isLoading, loggedIn, fetchAccessToken]
    )
}