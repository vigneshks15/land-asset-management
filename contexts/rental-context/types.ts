export interface VehicleDetail {
  vehicleName: string;
  vehicleNumber: string;
}

export interface OccupantDetail {
  name: string;
  age: string;
  phoneNumber: string;
  relationship: string;
  idProofNumber: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface House {
  id?: number;
  housename: string;
  houseAddress: string;
  lastPaintedDate: string;
  lastSepticCleaned?: string;
  upperTankCleaned?: string;
  lowerTankCleaned?: string;
  lastPaintedOutside?: string;
  lastMotorRepair?: string;
  advance: string;
  advanceGiven: string;
  advancePending: string;
  rent: string;
  rentGiven: string;
  rentPending: string;
  electricityBill: string;
  moveIndate: string;
  tenantname: string;
  phoneNumber: string;
  tenantPreviousAddress: string;
  tenantOccupation: string;
  maintenanceCharges: string;
  dueDate: string;
  noticePeriod: string;
  notes: string;
  vehicleDetails: VehicleDetail[];
  occupantDetails: OccupantDetail[];
  emergencyContact: EmergencyContact;
}

export interface BuiltUpLand {
  id: number;
  landName: string;
  landDetails: string;
  lastSepticCleaned?: string;
  upperTankCleaned?: string;
  lowerTankCleaned?: string;
  lastPaintedOutside?: string;
  lastMotorRepair?: string;
  houses: House[];
}

export interface EmptyLand {
  id: number;
  landName: string;
  landDetails: string;
}

export interface FarmingLand {
  id: number;
  landName: string;
  landDetails: string;
  currentFarming?: string;
}

export interface RentalData {
  builtUp: BuiltUpLand[];
  unbuilt: {
    empty: EmptyLand[];
    farming: FarmingLand[];
  };
}

export const DEFAULT_HOUSE: Omit<House, "id"> = {
  housename: "",
  houseAddress: "",
  lastPaintedDate: "",
  lastSepticCleaned: "",
  upperTankCleaned: "",
  lowerTankCleaned: "",
  lastPaintedOutside: "",
  lastMotorRepair: "",
  advance: "",
  advanceGiven: "",
  advancePending: "",
  rent: "",
  rentGiven: "",
  rentPending: "",
  electricityBill: "",
  moveIndate: "",
  tenantname: "",
  phoneNumber: "",
  tenantPreviousAddress: "",
  tenantOccupation: "",
  maintenanceCharges: "",
  dueDate: "",
  noticePeriod: "",
  notes: "",
  vehicleDetails: [],
  occupantDetails: [],
  emergencyContact: { name: "", phone: "" },
};

export const DEFAULT_RENTAL_DATA: RentalData = {
  builtUp: [],
  unbuilt: { empty: [], farming: [] },
};
