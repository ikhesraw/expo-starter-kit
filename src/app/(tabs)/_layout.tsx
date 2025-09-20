import type { ComponentType } from "react"
import { Tabs } from "expo-router"
import { Home } from "lucide-react-native"

type TabName = "index";

interface TabConfig {
    name: TabName;
    title: string;
    icon: ComponentType<{ size?: number; color?: string }>;
}

const tabConfig: TabConfig[] = [
    {
        name: "index",
        title: "Home",
        icon: Home,
    },
];

export default function TabLayout() {
    return (
        <Tabs>
            {tabConfig.map(({ name, title, icon: Icon }) => (
                <Tabs.Screen
                    key={name}
                    name={name}
                    options={{
                        title,
                        tabBarIcon: ({ color }) => <Icon size={20} color={color} />,
                    }}
                />
            ))}
        </Tabs>
    );
}
