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
import { Button, ButtonText } from "@/components/ui/button";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { useRental } from "@/contexts/rental-context";
import type { BuiltUpLand, EmptyLand, FarmingLand } from "@/contexts/rental-context/types";
import { Calendar } from "react-native-calendars";
import { CalendarDays } from "lucide-react-native";

type LandFormType = "builtUp" | "empty" | "farming";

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

interface LandFormState {
  landName: string;
  landDetails: string;
  lastSepticCleaned?: string;
  upperTankCleaned?: string;
  lowerTankCleaned?: string;
  lastPaintedOutside?: string;
  lastMotorRepair?: string;
  currentFarming?: string;
  id?: number;
}

const emptyForm: LandFormState = {
  landName: "",
  landDetails: "",
  lastSepticCleaned: "",
  upperTankCleaned: "",
  lowerTankCleaned: "",
  lastPaintedOutside: "",
  lastMotorRepair: "",
  currentFarming: "",
};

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

export function useLandFormModal(type: LandFormType) {
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<LandFormState>(emptyForm);
  const { addItem, updateItem } = useRental();

  const open = useCallback((editItem?: BuiltUpLand | EmptyLand | FarmingLand) => {
    if (editItem) {
      setForm({
        landName: editItem.landName || "",
        landDetails: editItem.landDetails || "",
        id: editItem.id,
        ...(type === "builtUp" && "lastSepticCleaned" in editItem
          ? {
              lastSepticCleaned: (editItem as BuiltUpLand).lastSepticCleaned || "",
              upperTankCleaned: (editItem as BuiltUpLand).upperTankCleaned || "",
              lowerTankCleaned: (editItem as BuiltUpLand).lowerTankCleaned || "",
              lastPaintedOutside: (editItem as BuiltUpLand).lastPaintedOutside || "",
              lastMotorRepair: (editItem as BuiltUpLand).lastMotorRepair || "",
            }
          : {}),
        ...(type === "farming" && "currentFarming" in editItem
          ? { currentFarming: (editItem as FarmingLand).currentFarming || "" }
          : {}),
      });
    } else {
      setForm({ ...emptyForm });
    }
    setVisible(true);
  }, [type]);

  const close = useCallback(() => {
    setVisible(false);
    setForm(emptyForm);
  }, []);

  const handleSave = useCallback(() => {
    if (!form.landName?.trim()) return;
    if (type === "builtUp") {
      const land = {
        landName: form.landName.trim(),
        landDetails: form.landDetails || "",
        lastSepticCleaned: form.lastSepticCleaned || "",
        upperTankCleaned: form.upperTankCleaned || "",
        lowerTankCleaned: form.lowerTankCleaned || "",
        lastPaintedOutside: form.lastPaintedOutside || "",
        lastMotorRepair: form.lastMotorRepair || "",
        houses: [] as any[],
      };
      form.id ? updateItem("builtUp", form.id, land) : addItem("builtUp", land);
    } else if (type === "empty") {
      const land = { landName: form.landName.trim(), landDetails: form.landDetails || "" };
      form.id ? updateItem("empty", form.id, land) : addItem("empty", land);
    } else if (type === "farming") {
      const land = {
        landName: form.landName.trim(),
        landDetails: form.landDetails || "",
        currentFarming: form.currentFarming || "",
      };
      form.id ? updateItem("farming", form.id, land) : addItem("farming", land);
    }
    close();
  }, [type, form, addItem, updateItem, close]);

  const titles: Record<LandFormType, string> = {
    builtUp: "Developed Land",
    empty: "Empty Land",
    farming: "Farming Land",
  };

  const modal = (
    <Modal isOpen={visible} onClose={close} size="full">
      <ModalBackdrop />
      <ModalContent className="max-h-[90%]">
        <ModalHeader>
          <Text className="font-dm-sans-bold text-lg">{form.id ? "Edit" : "Add"} {titles[type]}</Text>
          <ModalCloseButton />
        </ModalHeader>
        <ModalBody className="max-h-96">
            <LabeledInput
              label="Land Name *"
              value={form.landName}
              onChangeText={(t) => setForm((p) => ({ ...p, landName: t }))}
            />
            <LabeledInput
              label="Land Details"
              value={form.landDetails}
              onChangeText={(t) => setForm((p) => ({ ...p, landDetails: t }))}
              multiline
            />
            {type === "builtUp" && (
              <>
                <DatePickerField
                  label="Last Septic Cleaned"
                  value={form.lastSepticCleaned || ""}
                  onSelect={(d) => setForm((p) => ({ ...p, lastSepticCleaned: d }))}
                />
                <DatePickerField
                  label="Upper Tank Cleaned"
                  value={form.upperTankCleaned || ""}
                  onSelect={(d) => setForm((p) => ({ ...p, upperTankCleaned: d }))}
                />
                <DatePickerField
                  label="Lower Tank Cleaned"
                  value={form.lowerTankCleaned || ""}
                  onSelect={(d) => setForm((p) => ({ ...p, lowerTankCleaned: d }))}
                />
                <DatePickerField
                  label="Last Painted Outside"
                  value={form.lastPaintedOutside || ""}
                  onSelect={(d) => setForm((p) => ({ ...p, lastPaintedOutside: d }))}
                />
                <DatePickerField
                  label="Last Motor Repair"
                  value={form.lastMotorRepair || ""}
                  onSelect={(d) => setForm((p) => ({ ...p, lastMotorRepair: d }))}
                />
              </>
            )}
            {type === "farming" && (
              <LabeledInput
                label="Current Farming"
                value={form.currentFarming || ""}
                onChangeText={(t) => setForm((p) => ({ ...p, currentFarming: t }))}
              />
            )}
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
