import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import {
  HomeIcon,
  SettingsIcon,
  ActiveSettingsIcon,
} from "@/components/shared/icon";
import { Building2, TreePine } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { Box } from "@/components/ui/box";
import { Platform } from "react-native";
import { Icon } from "@/components/ui/icon";

interface TabItem {
  name: string;
  label: string;
  path: string;
  inActiveIcon: React.ElementType;
  icon: React.ElementType;
}

const tabItems: TabItem[] = [
  { name: "index", label: "Home", path: "index", inActiveIcon: HomeIcon, icon: HomeIcon },
  { name: "built-up", label: "Developed", path: "built-up", inActiveIcon: Building2, icon: Building2 },
  { name: "unbuilt", label: "Undeveloped", path: "unbuilt", inActiveIcon: TreePine, icon: TreePine },
  { name: "settings", label: "Settings", path: "settings", inActiveIcon: SettingsIcon, icon: ActiveSettingsIcon },
];

function BottomTabBar(props: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <Box className="bg-background-0">
      <HStack
        className="bg-background-0 pt-4 px-7 rounded-t-3xl min-h-[78px]"
        style={{
          paddingBottom: Platform.OS === "ios" ? insets.bottom : 16,
          boxShadow: "0px -10px 12px 0px rgba(0, 0, 0, 0.04)",
        }}
        space="md"
      >
        {tabItems.map((item) => {
          const isActive =
            props.state.routes[props.state.index]?.name === item.name ||
            props.state.routes[props.state.index]?.name === item.path;
          return (
            <Pressable
              key={item.name}
              className="flex-1 items-center justify-center"
              onPress={() => {
                props.navigation.navigate(item.path as any);
              }}
            >
              <Icon
                as={isActive ? item.icon : item.inActiveIcon}
                size="xl"
                className={isActive ? "fill-primary-800 text-primary-800" : "text-background-500"}
              />
              <Text
                size="xs"
                className={`mt-1 font-medium ${
                  isActive ? "text-primary-800" : "text-background-500"
                }`}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </Box>
  );
}

export default BottomTabBar;
