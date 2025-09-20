import * as React from "react"
import { Platform } from "react-native"
import * as WebBrowser from "expo-web-browser"
import * as jose from "jose"
import { AuthError, AuthRequestConfig, DiscoveryDocument, makeRedirectUri, useAuthRequest } from "expo-auth-session"
import { AuthUser } from "@/utils/middleware"
import { tokenCache } from "@/utils/cache"

WebBrowser.maybeCompleteAuthSession()

const AuthContext = React.createContext({
    user: null as AuthUser | null,
    signIn: () => {},
    signOut: () => {},
    fetchWithAuth: (url: string, options: RequestInit) =>
        Promise.resolve(new Response()),
    isLoading: false,
    error: null as AuthError | null,
    loggedIn: false,
    accessToken: null as string | null,
})

const config: AuthRequestConfig = {
    clientId: process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID!,
    scopes: ['profile','openid', 'email'],
    redirectUri: makeRedirectUri(),
}

const discovery: DiscoveryDocument = {
    authorizationEndpoint: `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/auth`,
    tokenEndpoint: `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/token`,
    revocationEndpoint: `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/revoke`,
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = React.useState<AuthUser | null>(null)
    const [accessToken, setAccessToken] = React.useState<string | null>(null)
    const [refreshToken, setRefreshToken] = React.useState<string | null>(null)
    const [request, response, promptAsync] = useAuthRequest(config, discovery)
    const [isLoading, setIsLoading] = React.useState(false)
    const [error, setError] = React.useState<AuthError | null>(null)
    const isWeb = Platform.OS === "web"
    const refreshInProgressRef = React.useRef(false)
    const [isLoggedIn, setIsLoggedIn] = React.useState(false)

    React.useEffect(() => {
        handleResponse()
    }, [response])

    // Check if user is authenticated
    React.useEffect(() => {
        const restoreSession = async () => {
            setIsLoading(true)
            try {
                // For native: Try to use the stored access token first
                const storedAccessToken = await tokenCache?.getToken("accessToken")
                const storedRefreshToken = await tokenCache?.getToken("refreshToken")

                if (storedAccessToken) {
                    try {
                        // Check if the access token is still valid
                        const decoded = jose.decodeJwt(storedAccessToken)
                        const exp = (decoded as any).exp
                        const now = Math.floor(Date.now() / 1000)

                        if (exp && exp > now) {
                            // Access token is still valid
                            setAccessToken(storedAccessToken)

                            if (storedRefreshToken) {
                                setRefreshToken(storedRefreshToken)
                            }

                            setUser(decoded as AuthUser)
                            setIsLoggedIn(true)
                        } else if (storedRefreshToken) {
                            // Access token expired, but we have a refresh token
                            setRefreshToken(storedRefreshToken)
                            await refreshAccessToken(storedRefreshToken)
                        }
                    } catch (e) {
                        console.error("Error decoding stored token:", e)

                        // Try to refresh using the refresh token
                        if (storedRefreshToken) {
                            setRefreshToken(storedRefreshToken)
                            await refreshAccessToken(storedRefreshToken)
                        }
                    }
                } else if (storedRefreshToken) {
                    // No access token, but we have a refresh token
                    setRefreshToken(storedRefreshToken)
                    await refreshAccessToken(storedRefreshToken)
                }
            } catch (error) {
                console.error("Error restoring session:", error)
            } finally {
                setIsLoading(false)
            }
        }

        restoreSession()
    }, [isWeb])

    // Function to refresh the access token
    const refreshAccessToken = async (tokenToUse?: string) => {
        // Prevent multiple simultaneous refresh attempts
        if (refreshInProgressRef.current) {
            console.log("Token refresh already in progress, skipping")
            return null
        }

        refreshInProgressRef.current = true

        try {

            // Use the provided token or fall back to the state
            const currentRefreshToken = tokenToUse || refreshToken

            // For native: Use the refresh token
            if (!currentRefreshToken) {
                console.error("No refresh token available")
                signOut()
                return null
            }
            
            const refreshResponse = await fetch(
                `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/token`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: new URLSearchParams({
                        client_id: process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID!,
                        grant_type: 'refresh_token',
                        refresh_token: currentRefreshToken,
                    }).toString(),
                }
            )

            if (!refreshResponse.ok) {
                const errorData = await refreshResponse.json()
                console.error("Token refresh failed:", errorData)
                // If refresh fails due to expired token, sign out
                await signOut()
                return null
            }

            // For native: Update both tokens
            const tokens = await refreshResponse.json()
            const newAccessToken = tokens.access_token
            const newRefreshToken = tokens.refresh_token

            if (newAccessToken) setAccessToken(newAccessToken)
            if (newRefreshToken) setRefreshToken(newRefreshToken)

            // Save both tokens to cache
            if (newAccessToken)
                await tokenCache?.saveToken("accessToken", newAccessToken)
            if (newRefreshToken)
                await tokenCache?.saveToken("refreshToken", newRefreshToken)

            // Update user data from the new access token
            if (newAccessToken) {
                const decoded = jose.decodeJwt(newAccessToken)
                // Check if we have all required user fields
                const hasRequiredFields =
                    decoded &&
                    (decoded as any).name &&
                    (decoded as any).email

                if (!hasRequiredFields) {
                    console.warn(
                        "Refreshed token is missing some user fields:",
                        decoded
                    )
                }

                setUser(decoded as AuthUser)
            }
           
            return newAccessToken // Return the new access token
        } catch (error) {
            console.error("Error refreshing token:", error)
            // If there's an error refreshing, we should sign out
            await signOut()
            return null
        } finally {
            refreshInProgressRef.current = false
        }
    }

    const handleNativeTokens = async (tokens: { access_token: string; refresh_token: string }) => {
        const { access_token: newAccessToken, refresh_token: newRefreshToken } = tokens

        // Store tokens in state
        if (newAccessToken) setAccessToken(newAccessToken)
        if (newRefreshToken) setRefreshToken(newRefreshToken)

        // Save tokens to secure storage for persistence
        if (newAccessToken)
            await tokenCache?.saveToken("accessToken", newAccessToken)
        if (newRefreshToken)
            await tokenCache?.saveToken("refreshToken", newRefreshToken)

        // Decode the JWT access token to get user information
        if (newAccessToken) {
            const decoded = jose.decodeJwt(newAccessToken)
            setUser(decoded as AuthUser)
            setIsLoggedIn(true)
        }
    }

    async function handleResponse() {
        // The response contains the authorization code that we'll exchange for tokens
        if (response?.type === "success") {
            try {
                setIsLoading(true)
                // Extract the authorization code from the response
                const { code } = response.params

                // Create form data to send to our token endpoint
                const body = new URLSearchParams()
                body.append("grant_type", "authorization_code")
                body.append("client_id", process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID!)
                body.append("code", code)
                body.append("redirect_uri", makeRedirectUri())
                if (request?.codeVerifier) {
                    body.append("code_verifier", request.codeVerifier)
                }

                const tokenResponse = await fetch(
                    `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/token`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: body.toString(),
                    }
                )

                // For native: The server returns both tokens in the response
                // We need to store these tokens securely and decode the user data
                const tokens = await tokenResponse.json()
                await handleNativeTokens(tokens)
            } catch (e) {
                console.error("Error handling auth response:", e)
            } finally {
                setIsLoading(false)
            }
        }
        else if (response?.type === "cancel") alert("Sign in cancelled")
        else if (response?.type === "error") setError(response?.error as AuthError)
    }

    const fetchWithAuth = async (url: string, options: RequestInit) => {
        // For native: Use token in Authorization header
        const response = await fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${accessToken}`,
            },
        })

        // If the response indicates an authentication error, try to refresh the token
        if (response.status === 401) {
            console.log("API request failed with 401, attempting to refresh token")

            // Try to refresh the token and get the new token directly
            const newToken = await refreshAccessToken()

            // If we got a new token, retry the request with it
            if (newToken) {
                return fetch(url, {
                    ...options,
                    headers: {
                        ...options.headers,
                        Authorization: `Bearer ${newToken}`,
                    },
                })
            }
        }

        return response
    }

    const signIn = async () => {
        try {
            if (!request) return
            await promptAsync()
        } catch (e) {
            console.log(e)
        }
    }

    const signOut = async () => {
        setIsLoading(true)
        try {
            if (refreshToken) {
                // Call Keycloak logout endpoint
                const logoutResponse = await fetch(
                    `${process.env.EXPO_PUBLIC_KEYCLOAK_URL}/protocol/openid-connect/logout`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: new URLSearchParams({
                            client_id: process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID!, // must match your client
                            refresh_token: refreshToken,
                        }).toString(),
                    }
                )

                if (!logoutResponse.ok) {
                    console.warn("Keycloak logout failed:", await logoutResponse.text())
                }
            }
        } catch (e) {
            console.error("Error logging out from Keycloak:", e)
        } finally {
            setIsLoading(false)
            // 🔑 Always clear local state even if remote logout fails
            await tokenCache?.deleteToken("accessToken")
            await tokenCache?.deleteToken("refreshToken")

            setUser(null)
            setAccessToken(null)
            setRefreshToken(null)
            setIsLoggedIn(false)
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                signIn,
                signOut,
                isLoading,
                error,
                fetchWithAuth,
                loggedIn: isLoggedIn,
                accessToken,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = React.useContext(AuthContext)
    if (!context) throw new Error("useAuth must be used within an AuthProvider")
    return context
}