import React, { useState } from "react";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { FlatList } from "@/components/ui/flat-list";
import { Pressable } from "@/components/ui/pressable";
import { useRouter } from "expo-router";
import { useRental } from "@/contexts/rental-context";
import { Building2, Pencil, Trash2, Plus } from "lucide-react-native";
import { Icon } from "@/components/ui/icon";
import { Button, ButtonText } from "@/components/ui/button";
import { Fab, FabIcon } from "@/components/ui/fab";
import CustomHeader from "@/components/shared/custom-header";
import { AlertDialog, AlertDialogBackdrop, AlertDialogContent, AlertDialogHeader, AlertDialogBody, AlertDialogFooter, AlertDialogCloseButton } from "@/components/ui/alert-dialog";
import { useLandFormModal } from "@/components/screens/rental/land-form-modal";
import type { BuiltUpLand } from "@/contexts/rental-context/types";

export default function BuiltUpListScreen() {
  const router = useRouter();
  const { data, refreshKey, deleteItem } = useRental();
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const { modal: LandFormModal, open: openLandForm } = useLandFormModal("builtUp");

  const openForm = (editItem?: BuiltUpLand) => {
    openLandForm(editItem);
  };

  return (
    <View className="flex-1 bg-background-0">
      <CustomHeader variant="minimal" title="Developed Lands" />
      <FlatList
        data={data.builtUp}
        keyExtractor={(i) => i.id.toString()}
        extraData={refreshKey}
        contentContainerClassName="px-5 pb-24"
        ListEmptyComponent={
          <Text className="text-center text-typography-500 py-12">
            No Developed lands yet. Tap + to add.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/(tabs)/built-up/[id]", params: { id: String(item.id) } })}
            className="bg-background-100 rounded-2xl p-4 mb-3 flex-row items-center"
          >
            <View className="h-12 w-12 rounded-xl bg-primary-100 items-center justify-center mr-4">
              <Icon as={Building2} size="lg" className="text-primary-600" />
            </View>
            <VStack className="flex-1">
              <Text className="font-dm-sans-bold text-base text-typography-900">
                {item.landName || "—"}
              </Text>
              <Text className="font-dm-sans-regular text-sm text-typography-600" numberOfLines={1}>
                {item.landDetails || "—"}
              </Text>
            </VStack>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                openForm(item);
              }}
              className="p-2"
            >
              <Icon as={Pencil} size="md" className="text-typography-500" />
            </Pressable>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setDeleteConfirm({ id: item.id, name: item.landName || "this land" });
              }}
              className="p-2"
            >
              <Icon as={Trash2} size="md" className="text-error-500" />
            </Pressable>
          </Pressable>
        )}
      />
      <Fab
        placement="bottom right"
        size="lg"
        onPress={() => openForm()}
      >
        <FabIcon as={Plus} />
      </Fab>
      {LandFormModal}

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
                  deleteItem("builtUp", deleteConfirm.id);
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
