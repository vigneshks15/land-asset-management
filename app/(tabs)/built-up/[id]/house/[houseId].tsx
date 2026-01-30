import React, { useMemo } from "react";
import { View } from "@/components/ui/view";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { ScrollView } from "@/components/ui/scroll-view";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRental } from "@/contexts/rental-context";
import CustomHeader from "@/components/shared/custom-header";
import type { House } from "@/contexts/rental-context/types";

export default function HouseDetailScreen() {
  const { id, houseId } = useLocalSearchParams<{ id: string; houseId: string }>();
  const router = useRouter();
  const { data } = useRental();

  const { land, house } = useMemo(() => {
    const lid = id ? Number(id) : NaN;
    const hid = houseId ? Number(houseId) : NaN;
    const l = data.builtUp.find((x) => x.id === lid) ?? null;
    const h = (l?.houses ?? []).find((x) => x.id === hid) ?? null;
    return { land: l, house: h };
  }, [id, houseId, data.builtUp]);

  const handleBack = () => router.back();

  if (!land || !house) {
    return (
      <View className="flex-1 bg-background-0">
        <CustomHeader variant="minimal" title="House Details" showBack onBack={handleBack} />
        <Text className="p-5 text-typography-500">House not found.</Text>
      </View>
    );
  }

  const vehicles = house.vehicleDetails ?? [];
  const occupants = house.occupantDetails ?? [];
  const ec = house.emergencyContact;

  return (
    <View className="flex-1 bg-background-0">
      <CustomHeader
        variant="minimal"
        title={house.housename || "House Details"}
        showBack
        onBack={handleBack}
      />
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-8">
        <VStack space="md">
          <Text className="font-dm-sans-bold text-lg text-typography-900">Tenant</Text>
          <Text className="text-typography-600">Name: {house.tenantname || "Vacant"}</Text>
          <Text className="text-typography-600">Phone: {house.phoneNumber || "—"}</Text>
          <Text className="text-typography-600">Occupation: {house.tenantOccupation || "—"}</Text>
          <Text className="text-typography-600">Previous Address: {house.tenantPreviousAddress || "—"}</Text>

          <Text className="font-dm-sans-bold text-lg text-typography-900 mt-4">Financials</Text>
          <View className="flex-row flex-wrap gap-4">
            <VStack>
              <Text className="text-primary-600">Rent: ₹{house.rent || 0}</Text>
              <Text className="text-success-600">Rent Given: ₹{house.rentGiven || 0}</Text>
              <Text className="text-error-600">Rent Pending: ₹{house.rentPending || 0}</Text>
            </VStack>
            <VStack>
              <Text className="text-primary-600">Advance: ₹{house.advance || 0}</Text>
              <Text className="text-success-600">Advance Given: ₹{house.advanceGiven || 0}</Text>
              <Text className="text-error-600">Advance Pending: ₹{house.advancePending || 0}</Text>
            </VStack>
          </View>

          <Text className="text-typography-600">Move-in: {house.moveIndate || "—"}</Text>
          <Text className="text-typography-600">Electricity: {house.electricityBill || "—"}</Text>
          <Text className="text-typography-600">Maintenance: {house.maintenanceCharges || "—"}</Text>
          <Text className="text-typography-600">Due Date: {house.dueDate || "—"}</Text>
          <Text className="text-typography-600">Notice Period: {house.noticePeriod || "—"}</Text>
          <Text className="text-typography-600">Address: {house.houseAddress || "—"}</Text>
          <Text className="text-typography-600">Last Painted: {house.lastPaintedDate || "—"}</Text>

          <Text className="font-dm-sans-bold text-lg text-typography-900 mt-4">Vehicles</Text>
          {vehicles.length > 0
            ? vehicles.map((v, i) => (
                <View key={i} className="bg-background-100 rounded-xl p-3 mb-2">
                  <Text className="text-typography-700">{v.vehicleName || "—"}</Text>
                  <Text className="text-typography-600 text-sm">{v.vehicleNumber || "—"}</Text>
                </View>
              ))
            : <Text className="text-typography-500">No vehicles</Text>}

          <Text className="font-dm-sans-bold text-lg text-typography-900 mt-4">Occupants</Text>
          {occupants.length > 0
            ? occupants.map((o, i) => (
                <View key={i} className="bg-background-100 rounded-xl p-3 mb-2">
                  <Text className="text-typography-700">{o.name || "—"}</Text>
                  <Text className="text-typography-600 text-sm">
                    {o.age ? `${o.age} yrs` : ""} • {o.relationship || "—"} • {o.phoneNumber || "—"}
                  </Text>
                  {o.idProofNumber ? <Text className="text-typography-500 text-xs">ID: {o.idProofNumber}</Text> : null}
                </View>
              ))
            : <Text className="text-typography-500">No occupants</Text>}

          <Text className="font-dm-sans-bold text-lg text-typography-900 mt-4">Emergency Contact</Text>
          <Text className="text-typography-600">
            {ec?.name || "—"} {ec?.phone ? `(${ec.phone})` : ""}
          </Text>

          <Text className="font-dm-sans-bold text-lg text-typography-900 mt-4">Notes</Text>
          <Text className="text-typography-600">{house.notes || "—"}</Text>
        </VStack>
      </ScrollView>
    </View>
  );
}
