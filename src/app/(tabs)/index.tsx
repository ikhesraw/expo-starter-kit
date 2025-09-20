import { View } from "react-native"
import { Authenticated } from "convex/react"
import ProfileCard from "@/components/profile-card"
import ProtectedRequestCard from "@/components/protected-request-card"

export default function FeedPage() {

    return (
        <View style={{ flex: 1, justifyContent:'flex-start', alignItems: 'center', gap: 10, paddingTop: 10 }}>
            <Authenticated>
                <ProfileCard/>
            </Authenticated>
            <ProtectedRequestCard/>
        </View>
    )
}