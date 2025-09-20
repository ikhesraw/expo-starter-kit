import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, StatusBar, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuth } from "@/utils/auth"

const { height } = Dimensions.get('window');

export default function SignInScreen() {
    const { signIn, isLoading } = useAuth();

    const handleSignIn = () => signIn()
  return (
      <>
          <StatusBar
              barStyle={Platform.OS === 'ios' ? 'light-content' : 'light-content'}
              backgroundColor="#0f172a"
          />

          {/* Background Gradient */}
          <LinearGradient
              colors={['#0f172a', '#1e293b', '#334155']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.backgroundGradient}
          />

          {/* Hero Image with Overlay */}
          <View style={styles.heroContainer}>
              <Image
                  source={{
                      uri: 'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop',
                  }}
                  style={styles.heroImage}
                  resizeMode="cover"
              />
              <LinearGradient
                  colors={['rgba(15, 23, 42, 0.3)', 'rgba(15, 23, 42, 0.8)']}
                  style={styles.heroOverlay}
              />
          </View>

          {/* Content Container */}
          <View style={[styles.contentContainer]}>
              {/* Logo Section */}
              <View style={[styles.logoSection]}>
                  <View style={styles.logoContainer}>
                      <LinearGradient
                          colors={['#3b82f6', '#1d4ed8', '#1e40af']}
                          style={styles.logoGradient}
                      >
                          <Text style={styles.logoText}>CU</Text>
                      </LinearGradient>
                  </View>
                  <Text style={styles.brandName}>App Name</Text>
                  <Text style={styles.tagline}>Connect. Collaborate. Create.</Text>
              </View>

              {/* Welcome Text */}
              <View style={styles.welcomeSection}>
                  <Text style={styles.welcomeTitle}>Welcome Back</Text>
                  <Text style={styles.welcomeSubtitle}>
                      Sign in to continue your journey with ConnectUB and unlock endless possibilities
                  </Text>
              </View>

              {/* Sign In Button */}
              <View style={[styles.buttonContainer]}>
                  <TouchableOpacity
                      style={styles.signInButton}
                      onPress={handleSignIn}
                      activeOpacity={0.9}
                      disabled={isLoading}
                  >
                      <LinearGradient
                          colors={['#3b82f6', '#1d4ed8', '#1e40af']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.buttonGradient}
                      >
                          <Text style={styles.buttonText}>{isLoading ? 'Loading...' : 'Sign In'}</Text>
                          <View style={styles.buttonIcon}>
                              <Text style={styles.arrowText}>→</Text>
                          </View>
                      </LinearGradient>
                  </TouchableOpacity>
              </View>

              {/* Footer */}
              <View style={styles.footer}>
                  <Text style={styles.footerText}>
                      By continuing, you agree to our Terms of Service and Privacy Policy
                  </Text>
              </View>
          </View>

          {/* Decorative Elements */}
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
      </>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    backgroundGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    heroContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.4,
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: height * 0.25,
        paddingBottom: 40,
    },
    logoSection: {
        alignItems: 'center',
        marginTop: 40,
    },
    logoContainer: {
        marginBottom: 16,
    },
    logoGradient: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#3b82f6',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    logoText: {
        fontSize: 32,
        fontWeight: '700',
        color: '#ffffff',
        textAlign: 'center',
    },
    brandName: {
        fontSize: 28,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 8,
        textAlign: 'center',
    },
    tagline: {
        fontSize: 16,
        color: '#94a3b8',
        textAlign: 'center',
        fontWeight: '400',
    },
    welcomeSection: {
        alignItems: 'center',
        marginVertical: 40,
    },
    welcomeTitle: {
        fontSize: 32,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 12,
        textAlign: 'center',
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#94a3b8',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    buttonContainer: {
        marginBottom: 20,
    },
    signInButton: {
        borderRadius: 16,
        shadowColor: '#3b82f6',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    buttonGradient: {
        paddingVertical: 18,
        paddingHorizontal: 32,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#ffffff',
        textAlign: 'center',
        marginRight: 8,
    },
    buttonIcon: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    arrowText: {
        fontSize: 20,
        color: '#ffffff',
        fontWeight: '600',
    },
    footer: {
        alignItems: 'center',
        marginTop: 20,
    },
    footerText: {
        fontSize: 12,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 18,
        paddingHorizontal: 40,
    },
    decorativeCircle1: {
        position: 'absolute',
        top: -100,
        right: -100,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -80,
        left: -80,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(29, 78, 216, 0.1)',
    },
});