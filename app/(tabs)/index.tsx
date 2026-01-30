import React from "react";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Pressable } from "@/components/ui/pressable";
import { useRouter } from "expo-router";
import { Building2, TreePine } from "lucide-react-native";
import { Icon } from "@/components/ui/icon";
import Animated, { FadeInUp } from "react-native-reanimated";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-background-0">
      <VStack className="flex-1 px-5 pt-16 pb-8" space="xl">
        <Text className="text-typography-900 font-dm-sans-bold text-2xl text-center">
        Land Asset Management
        </Text>
        <VStack className="flex-1 justify-center" space="lg">
          <Animated.View entering={FadeInUp.delay(0).duration(400)}>
            <Pressable
              onPress={() => router.push("/(tabs)/built-up")}
              className="bg-background-100 rounded-2xl p-6 flex-row items-center gap-4 active:opacity-80"
            >
              <View className="h-14 w-14 rounded-xl bg-primary-100 items-center justify-center">
                <Icon as={Building2} size="xl" className="text-primary-600" />
              </View>
              <VStack className="flex-1">
                <Text className="font-dm-sans-bold text-lg text-typography-900">
                  Developed Land
                </Text>
                <Text className="font-dm-sans-regular text-sm text-typography-600">
                  Manage lands with houses, tenants & rent
                </Text>
              </VStack>
            </Pressable>
          </Animated.View>
          <Animated.View entering={FadeInUp.delay(100).duration(400)}>
            <Pressable
              onPress={() => router.push("/(tabs)/unbuilt")}
              className="bg-background-100 rounded-2xl p-6 flex-row items-center gap-4 active:opacity-80"
            >
              <View className="h-14 w-14 rounded-xl bg-secondary-100 items-center justify-center">
                <Icon as={TreePine} size="xl" className="text-secondary-600" />
              </View>
              <VStack className="flex-1">
                <Text className="font-dm-sans-bold text-lg text-typography-900">
                  Undeveloped Land
                </Text>
                <Text className="font-dm-sans-regular text-sm text-typography-600">
                  Empty lands & farming
                </Text>
              </VStack>
            </Pressable>
          </Animated.View>
        </VStack>
      </VStack>
    </View>
  );
}
