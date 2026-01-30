import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  RentalData,
  BuiltUpLand,
  EmptyLand,
  FarmingLand,
  House,
} from "./types";
import { DEFAULT_RENTAL_DATA } from "./types";

const STORAGE_KEY = "LAND_DATA";

type LandType = "builtUp" | "empty" | "farming" | "house";

interface RentalContextValue {
  data: RentalData;
  refreshKey: number;
  loadData: () => Promise<void>;
  saveData: (d: RentalData) => Promise<void>;
  addItem: (type: LandType, item: any) => void;
  updateItem: (type: LandType, id: any, updated: any) => void;
  deleteItem: (type: LandType, id: any) => void;
}

const RentalContext = createContext<RentalContextValue | null>(null);

const saveToStorage = async (data: RentalData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("RentalContext save error:", e);
  }
};

const loadFromStorage = async (): Promise<RentalData> => {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) return JSON.parse(json) as RentalData;
  } catch (e) {
    console.error("RentalContext load error:", e);
  }
  return { ...DEFAULT_RENTAL_DATA };
};

export function RentalProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<RentalData>(DEFAULT_RENTAL_DATA);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadData = useCallback(async () => {
    const d = await loadFromStorage();
    setData(d);
    setRefreshKey((k) => k + 1);
  }, []);

  const saveData = useCallback(async (d: RentalData) => {
    await saveToStorage(d);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (refreshKey === 0) return;
    saveData(data);
  }, [data, refreshKey, saveData]);

  const addItem = useCallback((type: LandType, item: any) => {
    const id = Date.now();
    setData((prev) => {
      let newData: RentalData;
      if (type === "builtUp") {
        const land = { ...item, id, houses: item.houses ?? [] } as BuiltUpLand;
        newData = { ...prev, builtUp: [...prev.builtUp, land] };
      } else if (type === "empty") {
        const land = { ...item, id } as EmptyLand;
        newData = {
          ...prev,
          unbuilt: { ...prev.unbuilt, empty: [...prev.unbuilt.empty, land] },
        };
      } else if (type === "farming") {
        const land = { ...item, id } as FarmingLand;
        newData = {
          ...prev,
          unbuilt: { ...prev.unbuilt, farming: [...prev.unbuilt.farming, land] },
        };
      } else if (type === "house") {
        const { landId, house } = item as { landId: number; house: House };
        const h = { ...house, id };
        const newBuiltUp = prev.builtUp.map((l) =>
          l.id === landId ? { ...l, houses: [...(l.houses || []), h] } : l
        );
        newData = { ...prev, builtUp: newBuiltUp };
      } else {
        return prev;
      }
      return newData;
    });
    setRefreshKey((k) => k + 1);
  }, []);

  const updateItem = useCallback((type: LandType, id: any, updated: any) => {
    setData((prev) => {
      let newData: RentalData;
      if (type === "builtUp") {
        newData = {
          ...prev,
          builtUp: prev.builtUp.map((l) => (l.id === id ? { ...updated, id } : l)),
        };
      } else if (type === "empty") {
        newData = {
          ...prev,
          unbuilt: {
            ...prev.unbuilt,
            empty: prev.unbuilt.empty.map((l) => (l.id === id ? { ...updated, id } : l)),
          },
        };
      } else if (type === "farming") {
        newData = {
          ...prev,
          unbuilt: {
            ...prev.unbuilt,
            farming: prev.unbuilt.farming.map((l) => (l.id === id ? { ...updated, id } : l)),
          },
        };
      } else if (type === "house") {
        const { landId, houseId, house } = updated;
        const newBuiltUp = prev.builtUp.map((l) =>
          l.id === landId
            ? {
                ...l,
                houses: (l.houses || []).map((h) =>
                  h.id === houseId ? { ...house, id: houseId } : h
                ),
              }
            : l
        );
        newData = { ...prev, builtUp: newBuiltUp };
      } else {
        return prev;
      }
      return newData;
    });
    setRefreshKey((k) => k + 1);
  }, []);

  const deleteItem = useCallback((type: LandType, id: any) => {
    setData((prev) => {
      let newData: RentalData;
      if (type === "builtUp") {
        newData = { ...prev, builtUp: prev.builtUp.filter((l) => l.id !== id) };
      } else if (type === "empty") {
        newData = {
          ...prev,
          unbuilt: { ...prev.unbuilt, empty: prev.unbuilt.empty.filter((l) => l.id !== id) },
        };
      } else if (type === "farming") {
        newData = {
          ...prev,
          unbuilt: { ...prev.unbuilt, farming: prev.unbuilt.farming.filter((l) => l.id !== id) },
        };
      } else if (type === "house") {
        const { landId, houseId } = id;
        const newBuiltUp = prev.builtUp.map((l) =>
          l.id === landId
            ? { ...l, houses: (l.houses || []).filter((h) => h.id !== houseId) }
            : l
        );
        newData = { ...prev, builtUp: newBuiltUp };
      } else {
        return prev;
      }
      return newData;
    });
    setRefreshKey((k) => k + 1);
  }, []);

  const value: RentalContextValue = {
    data,
    refreshKey,
    loadData,
    saveData,
    addItem,
    updateItem,
    deleteItem,
  };

  return <RentalContext.Provider value={value}>{children}</RentalContext.Provider>;
}

export function useRental() {
  const ctx = useContext(RentalContext);
  if (!ctx) throw new Error("useRental must be used within RentalProvider");
  return ctx;
}
