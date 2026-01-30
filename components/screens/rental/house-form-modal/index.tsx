import React, { useState, useCallback, useEffect } from "react";
import { Pressable, ScrollView } from "react-native";
import {
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
} from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { Input, InputField } from "@/components/ui/input";
import { Textarea, TextareaInput } from "@/components/ui/textarea";
import { Button, ButtonText } from "@/components/ui/button";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { useRental } from "@/contexts/rental-context";
import type { House } from "@/contexts/rental-context/types";
import { DEFAULT_HOUSE } from "@/contexts/rental-context/types";
import { Calendar } from "react-native-calendars";
import { CalendarDays } from "lucide-react-native";

// DD/MM/YYYY <-> YYYY-MM-DD
function toDisplayDate(iso: string): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return iso;
}
function toIsoDate(display: string): string {
  if (!display) return "";
  const m = display.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  if (display.match(/^\d{4}-\d{2}-\d{2}$/)) return display;
  return "";
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1970 + 11 }, (_, i) => 1970 + i);

function LabeledInput({
  label,
  value,
  onChangeText,
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  [k: string]: any;
}) {
  return (
    <VStack className="mb-4">
      <Text className="text-typography-600 font-dm-sans-medium text-sm mb-1">{label}</Text>
      <Input variant="outline" size="md" className="border-outline-300">
        <InputField
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          className="text-typography-900"
          {...rest}
        />
      </Input>
    </VStack>
  );
}

function LabeledTextarea({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  return (
    <VStack className="mb-4">
      <Text className="text-typography-600 font-dm-sans-medium text-sm mb-1">{label}</Text>
      <Textarea variant="default" size="md" className="border-outline-300 min-h-[80px]">
        <TextareaInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? label}
          className="text-typography-900"
          multiline
        />
      </Textarea>
    </VStack>
  );
}

function DatePickerField({
  label,
  value,
  onSelect,
}: {
  label: string;
  value: string;
  onSelect: (dateStr: string) => void;
}) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const iso = value ? (value.includes("-") ? value : toIsoDate(value)) : "";
  const display = value ? toDisplayDate(iso || value) : "";

  // View month for calendar (YYYY-MM-01). When calendar opens, show selected date's month or today.
  const getInitialViewMonth = useCallback(() => {
    if (iso && iso.match(/^\d{4}-\d{2}-\d{2}$/)) return iso.slice(0, 8) + "01";
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  }, [iso]);
  const [viewMonth, setViewMonth] = useState(getInitialViewMonth);

  useEffect(() => {
    if (showCalendar) setViewMonth(getInitialViewMonth());
  }, [showCalendar, getInitialViewMonth]);

  const viewYear = viewMonth ? parseInt(viewMonth.slice(0, 4), 10) : CURRENT_YEAR;
  const viewMonthIndex = viewMonth ? parseInt(viewMonth.slice(5, 7), 10) - 1 : new Date().getMonth();

  const handleDayPress = useCallback(
    (day: { dateString: string }) => {
      onSelect(toDisplayDate(day.dateString));
      setShowCalendar(false);
    },
    [onSelect]
  );

  const onSelectMonth = useCallback((monthIndex: number) => {
    const m = String(monthIndex + 1).padStart(2, "0");
    setViewMonth(`${viewYear}-${m}-01`);
    setShowMonthPicker(false);
  }, [viewYear]);

  const onSelectYear = useCallback((year: number) => {
    const m = String(viewMonthIndex + 1).padStart(2, "0");
    setViewMonth(`${year}-${m}-01`);
    setShowYearPicker(false);
  }, [viewMonthIndex]);

  return (
    <VStack className="mb-4">
      <Text className="text-typography-600 font-dm-sans-medium text-sm mb-1">{label}</Text>
      <Pressable
        onPress={() => setShowCalendar(true)}
        className="flex-row items-center gap-3 border border-outline-300 rounded-md pl-4 pr-4 py-3 bg-background-0 min-h-[44px]"
      >
        <CalendarDays size={20} color="#64748b" />
        <Text className="text-typography-900 flex-1 text-base">
          {display || "Select date"}
        </Text>
      </Pressable>
      {showCalendar && (
        <Modal isOpen={showCalendar} onClose={() => setShowCalendar(false)} size="full">
          <ModalBackdrop />
          <ModalContent className="max-h-[85%]">
            <ModalHeader>
              <Text className="font-dm-sans-bold text-lg">{label}</Text>
              <ModalCloseButton onPress={() => setShowCalendar(false)} />
            </ModalHeader>
            <ModalBody>
              {/* Month / Year jump selector */}
              <HStack className="gap-2 mb-4" space="sm">
                <Pressable
                  onPress={() => setShowMonthPicker(true)}
                  className="flex-1 flex-row items-center justify-between border border-outline-300 rounded-md px-3 py-2.5 bg-background-0"
                >
                  <Text className="text-typography-900 text-base">{MONTH_NAMES[viewMonthIndex]}</Text>
                  <Text className="text-typography-500 text-sm">▼</Text>
                </Pressable>
                <Pressable
                  onPress={() => setShowYearPicker(true)}
                  className="flex-1 flex-row items-center justify-between border border-outline-300 rounded-md px-3 py-2.5 bg-background-0 min-w-[90px]"
                >
                  <Text className="text-typography-900 text-base">{viewYear}</Text>
                  <Text className="text-typography-500 text-sm">▼</Text>
                </Pressable>
              </HStack>
              <Calendar
                key={viewMonth}
                initialDate={viewMonth}
                onDayPress={handleDayPress}
                markedDates={iso ? { [iso]: { selected: true } } : {}}
                theme={{
                  selectedDayBackgroundColor: "#0f766e",
                  selectedDayTextColor: "#ffffff",
                  todayTextColor: "#0f766e",
                }}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
      {/* Month picker modal */}
      {showMonthPicker && (
        <Modal isOpen={showMonthPicker} onClose={() => setShowMonthPicker(false)} size="full">
          <ModalBackdrop />
          <ModalContent className="max-h-[70%]">
            <ModalHeader>
              <Text className="font-dm-sans-bold text-lg">Select month</Text>
              <ModalCloseButton onPress={() => setShowMonthPicker(false)} />
            </ModalHeader>
            <ModalBody>
              <ScrollView className="max-h-80">
                {MONTH_NAMES.map((name, index) => (
                  <Pressable
                    key={name}
                    onPress={() => onSelectMonth(index)}
                    className="py-3 px-4 border-b border-outline-200"
                  >
                    <Text className="text-typography-900 text-base">{name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
      {/* Year picker modal */}
      {showYearPicker && (
        <Modal isOpen={showYearPicker} onClose={() => setShowYearPicker(false)} size="full">
          <ModalBackdrop />
          <ModalContent className="max-h-[70%]">
            <ModalHeader>
              <Text className="font-dm-sans-bold text-lg">Select year</Text>
              <ModalCloseButton onPress={() => setShowYearPicker(false)} />
            </ModalHeader>
            <ModalBody>
              <ScrollView className="max-h-80">
                {YEARS.map((y) => (
                  <Pressable
                    key={y}
                    onPress={() => onSelectYear(y)}
                    className="py-3 px-4 border-b border-outline-200"
                  >
                    <Text className="text-typography-900 text-base">{y}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </VStack>
  );
}

export function useHouseFormModal() {
  const [visible, setVisible] = useState(false);
  const [landId, setLandId] = useState<number | null>(null);
  const [form, setForm] = useState<Partial<House>>({ ...DEFAULT_HOUSE });
  const [houseId, setHouseId] = useState<number | undefined>();
  const { addItem, updateItem } = useRental();

  const open = useCallback((lid: number, editHouse?: House) => {
    setLandId(lid);
    if (editHouse) {
      setForm({
        ...DEFAULT_HOUSE,
        ...editHouse,
        vehicleDetails: editHouse.vehicleDetails ?? [],
        occupantDetails: editHouse.occupantDetails ?? [],
        emergencyContact: editHouse.emergencyContact ?? { name: "", phone: "" },
      });
      setHouseId(editHouse.id);
    } else {
      setForm({ ...DEFAULT_HOUSE });
      setHouseId(undefined);
    }
    setVisible(true);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setLandId(null);
    setForm({ ...DEFAULT_HOUSE });
    setHouseId(undefined);
  }, []);

  const update = useCallback((field: keyof House, value: any) => {
    setForm((p) => ({ ...p, [field]: value }));
  }, []);

  const handleSave = useCallback(() => {
    if (landId == null) return;
    const h = { ...form, vehicleDetails: form.vehicleDetails ?? [], occupantDetails: form.occupantDetails ?? [], emergencyContact: form.emergencyContact ?? { name: "", phone: "" } } as House;
    if (houseId != null) {
      updateItem("house", { landId, houseId }, { landId, houseId, house: h });
    } else {
      addItem("house", { landId, house: h });
    }
    close();
  }, [landId, houseId, form, addItem, updateItem, close]);

  const modal = (
    <Modal isOpen={visible} onClose={close} size="full">
      <ModalBackdrop />
      <ModalContent className="max-h-[90%]">
        <ModalHeader>
          <Text className="font-dm-sans-bold text-lg">{houseId ? "Edit" : "Add"} House</Text>
          <ModalCloseButton />
        </ModalHeader>
        <ModalBody className="max-h-96">
          <LabeledInput
            label="House Name"
            value={form.housename ?? ""}
            onChangeText={(t) => update("housename", t)}
          />
          <LabeledTextarea
            label="Address"
            value={form.houseAddress ?? ""}
            onChangeText={(t) => update("houseAddress", t)}
          />
          <LabeledInput
            label="Tenant Name"
            value={form.tenantname ?? ""}
            onChangeText={(t) => update("tenantname", t)}
          />
          <LabeledInput
            label="Phone"
            value={form.phoneNumber ?? ""}
            onChangeText={(t) => update("phoneNumber", t)}
            keyboardType="phone-pad"
          />
          <DatePickerField
            label="Move-in Date"
            value={form.moveIndate ?? ""}
            onSelect={(d) => update("moveIndate", d)}
          />
          <LabeledTextarea
            label="Previous Address"
            value={form.tenantPreviousAddress ?? ""}
            onChangeText={(t) => update("tenantPreviousAddress", t)}
          />
          <LabeledInput
            label="Occupation"
            value={form.tenantOccupation ?? ""}
            onChangeText={(t) => update("tenantOccupation", t)}
          />
          <Text className="font-dm-sans-medium text-base mt-2 mb-1">Financials</Text>
          <LabeledInput
            label="Advance (₹)"
            value={form.advance ?? ""}
            onChangeText={(t) => update("advance", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Advance Given (₹)"
            value={form.advanceGiven ?? ""}
            onChangeText={(t) => update("advanceGiven", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Advance Pending (₹)"
            value={form.advancePending ?? ""}
            onChangeText={(t) => update("advancePending", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Rent (₹)"
            value={form.rent ?? ""}
            onChangeText={(t) => update("rent", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Rent Given"
            value={form.rentGiven ?? ""}
            onChangeText={(t) => update("rentGiven", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Rent Pending"
            value={form.rentPending ?? ""}
            onChangeText={(t) => update("rentPending", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Electricity Bill (₹)"
            value={form.electricityBill ?? ""}
            onChangeText={(t) => update("electricityBill", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Maintenance Charges (₹)"
            value={form.maintenanceCharges ?? ""}
            onChangeText={(t) => update("maintenanceCharges", t)}
            keyboardType="numeric"
          />
          <LabeledInput
            label="Due Date"
            value={form.dueDate ?? ""}
            onChangeText={(t) => update("dueDate", t)}
            placeholder="DD/MM"
          />
          <LabeledInput
            label="Notice Period (days)"
            value={form.noticePeriod ?? ""}
            onChangeText={(t) => update("noticePeriod", t)}
            keyboardType="numeric"
          />
          <Text className="font-dm-sans-medium text-base mt-2 mb-1">House Maintenance</Text>
          <DatePickerField
            label="Last Painted (Inside)"
            value={form.lastPaintedDate ?? ""}
            onSelect={(d) => update("lastPaintedDate", d)}
          />
          <DatePickerField
            label="Last Septic Cleaned"
            value={form.lastSepticCleaned ?? ""}
            onSelect={(d) => update("lastSepticCleaned", d)}
          />
          <DatePickerField
            label="Upper Tank Cleaned"
            value={form.upperTankCleaned ?? ""}
            onSelect={(d) => update("upperTankCleaned", d)}
          />
          <DatePickerField
            label="Lower Tank Cleaned"
            value={form.lowerTankCleaned ?? ""}
            onSelect={(d) => update("lowerTankCleaned", d)}
          />
          <DatePickerField
            label="Last Painted Outside"
            value={form.lastPaintedOutside ?? ""}
            onSelect={(d) => update("lastPaintedOutside", d)}
          />
          <DatePickerField
            label="Last Motor Repair"
            value={form.lastMotorRepair ?? ""}
            onSelect={(d) => update("lastMotorRepair", d)}
          />
          <Text className="font-dm-sans-medium text-base mt-2 mb-1">Vehicles</Text>
          {(form.vehicleDetails ?? []).map((v, index) => (
            <VStack
              key={index}
              className="mb-3 border border-outline-200 rounded-md p-3"
            >
              <LabeledInput
                label="Vehicle Name"
                value={v.vehicleName ?? ""}
                onChangeText={(t) => {
                  const arr = [...(form.vehicleDetails ?? [])];
                  arr[index] = { ...arr[index], vehicleName: t };
                  update("vehicleDetails", arr);
                }}
              />
              <LabeledInput
                label="Vehicle Number"
                value={v.vehicleNumber ?? ""}
                onChangeText={(t) => {
                  const arr = [...(form.vehicleDetails ?? [])];
                  arr[index] = { ...arr[index], vehicleNumber: t };
                  update("vehicleDetails", arr);
                }}
              />
              <Button
                variant="outline"
                action="secondary"
                className="mt-1 self-end"
                onPress={() => {
                  const arr = (form.vehicleDetails ?? []).filter((_, i) => i !== index);
                  update("vehicleDetails", arr);
                }}
              >
                <ButtonText>Remove Vehicle</ButtonText>
              </Button>
            </VStack>
          ))}
          <Button
            variant="outline"
            action="secondary"
            onPress={() =>
              update("vehicleDetails", [
                ...(form.vehicleDetails ?? []),
                { vehicleName: "", vehicleNumber: "" },
              ])
            }
          >
            <ButtonText>+ Add Vehicle</ButtonText>
          </Button>

          <Text className="font-dm-sans-medium text-base mt-4 mb-1">Occupants</Text>
          {(form.occupantDetails ?? []).map((o, index) => (
            <VStack
              key={index}
              className="mb-3 border border-outline-200 rounded-md p-3"
            >
              <LabeledInput
                label="Name"
                value={o.name ?? ""}
                onChangeText={(t) => {
                  const arr = [...(form.occupantDetails ?? [])];
                  arr[index] = { ...arr[index], name: t };
                  update("occupantDetails", arr);
                }}
              />
              <LabeledInput
                label="Age"
                value={o.age ?? ""}
                keyboardType="numeric"
                onChangeText={(t) => {
                  const arr = [...(form.occupantDetails ?? [])];
                  arr[index] = { ...arr[index], age: t };
                  update("occupantDetails", arr);
                }}
              />
              <LabeledInput
                label="Phone"
                value={o.phoneNumber ?? ""}
                keyboardType="phone-pad"
                onChangeText={(t) => {
                  const arr = [...(form.occupantDetails ?? [])];
                  arr[index] = { ...arr[index], phoneNumber: t };
                  update("occupantDetails", arr);
                }}
              />
              <LabeledInput
                label="Relationship"
                value={o.relationship ?? ""}
                onChangeText={(t) => {
                  const arr = [...(form.occupantDetails ?? [])];
                  arr[index] = { ...arr[index], relationship: t };
                  update("occupantDetails", arr);
                }}
              />
              <LabeledInput
                label="ID Proof Number"
                value={o.idProofNumber ?? ""}
                onChangeText={(t) => {
                  const arr = [...(form.occupantDetails ?? [])];
                  arr[index] = { ...arr[index], idProofNumber: t };
                  update("occupantDetails", arr);
                }}
              />
              <Button
                variant="outline"
                action="secondary"
                className="mt-1 self-end"
                onPress={() => {
                  const arr = (form.occupantDetails ?? []).filter((_, i) => i !== index);
                  update("occupantDetails", arr);
                }}
              >
                <ButtonText>Remove Occupant</ButtonText>
              </Button>
            </VStack>
          ))}
          <Button
            variant="outline"
            action="secondary"
            onPress={() =>
              update("occupantDetails", [
                ...(form.occupantDetails ?? []),
                {
                  name: "",
                  age: "",
                  phoneNumber: "",
                  relationship: "",
                  idProofNumber: "",
                },
              ])
            }
          >
            <ButtonText>+ Add Occupant</ButtonText>
          </Button>

          <Text className="font-dm-sans-medium text-base mt-4 mb-1">Emergency Contact</Text>
          <LabeledInput
            label="Name"
            value={form.emergencyContact?.name ?? ""}
            onChangeText={(t) =>
              update("emergencyContact", {
                ...(form.emergencyContact ?? { name: "", phone: "" }),
                name: t,
              })
            }
          />
          <LabeledInput
            label="Phone"
            value={form.emergencyContact?.phone ?? ""}
            keyboardType="phone-pad"
            onChangeText={(t) =>
              update("emergencyContact", {
                ...(form.emergencyContact ?? { name: "", phone: "" }),
                phone: t,
              })
            }
          />
          <LabeledTextarea
            label="Notes"
            value={form.notes ?? ""}
            onChangeText={(t) => update("notes", t)}
          />
        </ModalBody>
        <ModalFooter>
          <Button action="secondary" variant="outline" onPress={close}>
            <ButtonText>Cancel</ButtonText>
          </Button>
          <Button onPress={handleSave}>
            <ButtonText>Save</ButtonText>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );

  return { modal, open, close };
}
