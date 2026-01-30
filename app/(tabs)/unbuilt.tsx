import React, { useState } from "react";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { SectionList } from "react-native";
import { Pressable } from "@/components/ui/pressable";
import { useRental } from "@/contexts/rental-context";
import { TreePine, Sprout, Pencil, Trash2 } from "lucide-react-native";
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
import { useLandFormModal } from "@/components/screens/rental/land-form-modal";
import type { EmptyLand, FarmingLand } from "@/contexts/rental-context/types";

type SectionType = "empty" | "farming";

interface Section {
  title: string;
  data: (EmptyLand | FarmingLand)[];
  type: SectionType;
}

export default function UnbuiltScreen() {
  const { data, refreshKey, deleteItem } = useRental();
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: SectionType;
    id: number;
    name: string;
  } | null>(null);
  const { modal: EmptyModal, open: openEmpty } = useLandFormModal("empty");
  const { modal: FarmingModal, open: openFarming } = useLandFormModal("farming");

  const sections: Section[] = [
    { title: "Empty Lands", data: data.unbuilt.empty, type: "empty" },
    { title: "Farming Lands", data: data.unbuilt.farming, type: "farming" },
  ];

  return (
    <View className="flex-1 bg-background-0">
      <CustomHeader variant="minimal" title="Undeveloped Lands" />
      <SectionList
        sections={sections}
        keyExtractor={(i) => i.id.toString()}
        extraData={refreshKey}
        contentContainerClassName="px-5 pb-8"
        renderSectionHeader={({ section }) => (
          <Text className="font-dm-sans-bold text-lg text-typography-900 py-3">
            {section.title}
          </Text>
        )}
        renderItem={({ item, section }) => (
          <View className="bg-background-100 rounded-2xl p-4 mb-3 flex-row items-center">
            <View className="h-12 w-12 rounded-xl bg-secondary-100 items-center justify-center mr-4">
              <Icon
                as={section.type === "farming" ? Sprout : TreePine}
                size="lg"
                className="text-secondary-600"
              />
            </View>
            <VStack className="flex-1">
              <Text className="font-dm-sans-bold text-base text-typography-900">
                {item.landName || "—"}
              </Text>
              <Text className="font-dm-sans-regular text-sm text-typography-600" numberOfLines={1}>
                {item.landDetails || "—"}
              </Text>
              {section.type === "farming" && "currentFarming" in item && (
                <Text className="text-typography-500 text-sm">
                  Farming: {(item as FarmingLand).currentFarming || "—"}
                </Text>
              )}
            </VStack>
            <Pressable
              onPress={() =>
                section.type === "empty"
                  ? openEmpty(item as EmptyLand)
                  : openFarming(item as FarmingLand)
              }
              className="p-2"
            >
              <Icon as={Pencil} size="md" className="text-typography-500" />
            </Pressable>
            <Pressable
              onPress={() =>
                setDeleteConfirm({
                  type: section.type,
                  id: item.id,
                  name: item.landName || "this land",
                })
              }
              className="p-2"
            >
              <Icon as={Trash2} size="md" className="text-error-500" />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-typography-500 py-12 text-center">
            No Undeveloped lands yet. Add Empty or Farming below.
          </Text>
        }
      />
      <View className="flex-row px-5 gap-3 mt-2">
        <Button action="secondary" variant="outline" className="flex-1" onPress={() => openEmpty()}>
          <ButtonText>+ Empty</ButtonText>
        </Button>
        <Button action="secondary" variant="outline" className="flex-1" onPress={() => openFarming()}>
          <ButtonText>+ Farming</ButtonText>
        </Button>
      </View>

      {EmptyModal}
      {FarmingModal}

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
                  deleteItem(deleteConfirm.type, deleteConfirm.id);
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
