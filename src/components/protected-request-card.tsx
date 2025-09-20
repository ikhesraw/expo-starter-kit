import * as React from "react";
import { View, Button, StyleSheet, Text } from "react-native";
import { useAuth } from "@/utils/auth";

const protectedDataRoute = ""

export default function ProtectedRequestCard() {
    const { fetchWithAuth } = useAuth();
    const [data, setData] = React.useState<any>(null);

    async function fetchProtectedData() {
        const response = await fetchWithAuth(
            protectedDataRoute,
            {method: "GET"}
        );

        const data = await response.json();
        setData(data);
    }

    return (
        <View
            style={{
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: "gray",
                width: "90%",
                padding: 10,
                borderRadius: 10,
            }}
        >
            <Text>Protected Request</Text>
            <Text
                style={{
                    fontFamily: "monospace",
                    padding: 10,
                    borderRadius: 5,
                    marginVertical: 10,
                    fontSize: 12,
                }}
            >
                {data ? JSON.stringify(data, null, 2) : "No data fetched yet"}
            </Text>
            <Button title="Fetch protected data" onPress={fetchProtectedData} />
        </View>
    );
}