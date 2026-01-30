import React, { useMemo, useState } from "react";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { FlatList } from "@/components/ui/flat-list";
import { Pressable } from "@/components/ui/pressable";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useRental } from "@/contexts/rental-context";
import { Building2, Pencil, Trash2, Plus } from "lucide-react-native";
import { Icon } from "@/components/ui/icon";
import { Button, ButtonText } from "@/components/ui/button";
import CustomHeader from "@/components/shared/custom-header";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogCloseButton,
} from "@/components/ui/alert-dialog";
import { useHouseFormModal } from "@/components/screens/rental/house-form-modal";
import type { BuiltUpLand, House } from "@/contexts/rental-context/types";

export default function LandDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, refreshKey, deleteItem } = useRental();
  const [deleteConfirm, setDeleteConfirm] = useState<{ houseId: number; name: string } | null>(null);
  const { modal: HouseFormModal, open: openHouseForm } = useHouseFormModal();

  const land = useMemo(() => {
    const lid = id ? Number(id) : NaN;
    return data.builtUp.find((l) => l.id === lid) ?? null;
  }, [id, data.builtUp]);

  const handleBack = () => router.back();

  if (!land) {
    return (
      <View className="flex-1 bg-background-0">
        <CustomHeader variant="minimal" title="Land Details" showBack onBack={handleBack} />
        <Text className="p-5 text-typography-500">Land not found.</Text>
      </View>
    );
  }

  const houses = land.houses || [];

  return (
    <View className="flex-1 bg-background-0">
      <CustomHeader
        variant="minimal"
        title={land.landName || "Land Details"}
        showBack
        onBack={handleBack}
      />
      <FlatList
        data={houses}
        keyExtractor={(item) => String(item.id)}
        extraData={refreshKey}
        contentContainerClassName="px-5 pb-24"
        ListHeaderComponent={
          <VStack className="mb-6" space="sm">
            <Text className="text-typography-600">{land.landDetails || "—"}</Text>
            <Text className="font-dm-sans-medium text-typography-700">
              Last Painted: {land.lastPaintedOutside || "—"}
            </Text>
            <Text className="font-dm-sans-medium text-typography-700">
              Last Motor Repair: {land.lastMotorRepair || "—"}
            </Text>
            <Text className="font-dm-sans-bold text-base mt-2">Last Cleaned</Text>
            <Text className="text-typography-600">Septic: {land.lastSepticCleaned || "—"}</Text>
            <Text className="text-typography-600">Upper Tank: {land.upperTankCleaned || "—"}</Text>
            <Text className="text-typography-600 mb-2">Lower Tank: {land.lowerTankCleaned || "—"}</Text>
            <Text className="font-dm-sans-bold text-base">Houses</Text>
          </VStack>
        }
        renderItem={({ item: house }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/(tabs)/built-up/[id]/house/[houseId]",
                params: { id: String(land.id), houseId: String(house.id) },
              })
            }
            className="bg-background-100 rounded-2xl p-4 mb-3"
          >
            <VStack space="xs">
              <Text className="font-dm-sans-bold text-base text-typography-900">
                {house.housename || "—"}
              </Text>
              <Text className="text-typography-600">
                Tenant: {house.tenantname || "Vacant"} • ₹{house.rent || 0} rent
              </Text>
              <Text className="text-typography-500 text-sm">
                Rent Given: ₹{house.rentGiven || 0} • Pending: ₹{house.rentPending || 0}
              </Text>
            </VStack>
            <View className="flex-row justify-end gap-2 mt-3">
              <Pressable onPress={() => openHouseForm(land.id!, house)} className="p-2">
                <Icon as={Pencil} size="sm" className="text-typography-500" />
              </Pressable>
              <Pressable
                onPress={() =>
                  setDeleteConfirm({ houseId: house.id!, name: house.housename || "this house" })
                }
                className="p-2"
              >
                <Icon as={Trash2} size="sm" className="text-error-500" />
              </Pressable>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text className="text-typography-500 py-4">No houses yet. Tap + Add House.</Text>
        }
        ListFooterComponent={
          <Button
            action="secondary"
            variant="outline"
            className="mt-2"
            onPress={() => openHouseForm(land.id!)}
          >
            <ButtonText>+ Add House</ButtonText>
          </Button>
        }
      />
      {HouseFormModal}

      <AlertDialog isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Text className="font-dm-sans-bold text-lg">Delete</Text>
            <AlertDialogCloseButton />
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text>Delete {deleteConfirm?.name}? This cannot be undone.</Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button action="secondary" variant="outline" onPress={() => setDeleteConfirm(null)}>
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              action="negative"
              onPress={() => {
                if (deleteConfirm) {
                  deleteItem("house", { landId: land.id!, houseId: deleteConfirm.houseId });
                  setDeleteConfirm(null);
                }
              }}
            >
              <ButtonText>Delete</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
