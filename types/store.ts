import type { StoreLocation } from '@/types'

export interface StoreTransfer {
  id: string
  transferNo: string
  fromDepartment: string
  toDepartment: string
  fromLocation: StoreLocation
  toLocation: StoreLocation
  transferDate: string
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'In Transit' | 'Completed' | 'Cancelled'
  items: { itemId: string; itemName: string; quantity: number; unit: string }[]
  requestedBy: string
  approvedBy?: string
  remarks?: string
}

export interface StoreReturn {
  id: string
  returnNo: string
  issueId?: string
  department: string
  location: StoreLocation
  returnDate: string
  returnedBy: string
  status: 'Pending' | 'Accepted' | 'Rejected'
  items: { itemId: string; itemName: string; quantity: number; unit: string; reason?: string }[]
  remarks?: string
}

export interface StoreAsset {
  id: string
  assetTag: string
  name: string
  category: string
  department: string
  location: StoreLocation
  purchaseDate: string
  cost: number
  warrantyUntil?: string
  status: 'Active' | 'Under Repair' | 'Disposed' | 'Lost'
  serialNo?: string
  custodian?: string
  lastServiceDate?: string
  barcodeTag?: string
  qrCode?: string
  amcVendor?: string
  amcValidUntil?: string
  lastCalibration?: string
  nextCalibration?: string
  currentLocation?: string
  maintenanceHistory?: { date: string; work: string; cost: number }[]
}

export interface StoreBatchLot {
  id: string
  itemId: string
  itemName: string
  batchNo: string
  expiryDate: string
  quantity: number
  location: StoreLocation
  receivedOn: string
  vendorName?: string
  status: 'Active' | 'Near Expiry' | 'Expired' | 'Quarantined'
}

export interface StoreBudgetLine {
  id: string
  financialYear: string
  department: string
  category: string
  allocated: number
  consumed: number
  committed: number
  remarks?: string
}

export interface StoreAuditRecord {
  id: string
  auditNo: string
  auditDate: string
  location: StoreLocation
  auditor: string
  scope: string
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Discrepancy'
  itemsChecked: number
  discrepancies: number
  remarks?: string
  auditType?: 'Physical Stock' | 'Stock Audit Report' | 'Asset Audit' | 'NMC Compliance' | 'NABH Documentation'
}

export interface StorePurchaseRequisition {
  id: string
  reqNo: string
  department: string
  raisedBy: string
  raisedOn: string
  estimatedAmount: number
  items: { itemName: string; quantity: number; unit: string }[]
  status: 'Pending' | 'HOD Approved' | 'Store Approved' | 'PO Generated' | 'Rejected'
  hodApprovedBy?: string
  storeApprovedBy?: string
  remarks?: string
}

export interface StoreGRN {
  id: string
  grnNo: string
  poNo?: string
  vendorName: string
  receivedDate: string
  items: { itemName: string; quantity: number; unit: string }[]
  invoiceAmount: number
  invoiceVerified: boolean
  status: 'Pending' | 'Verified' | 'Posted'
}

export type StoreLabCategory =
  | 'Reagent'
  | 'Chemical'
  | 'Glassware'
  | 'Kit'
  | 'Culture Media'
  | 'Blood Sample Consumable'
  | 'Research Consumable'

export interface StoreLabInventory {
  id: string
  category: StoreLabCategory
  itemCode: string
  itemName: string
  quantity: number
  unit: string
  batchNo?: string
  expiryDate?: string
  storageLocation: string
  department: string
  reorderLevel?: number
}

export interface StoreDisposalRecord {
  id: string
  disposalNo: string
  itemName: string
  batchNo: string
  quantity: number
  disposalDate: string
  method: string
  approvedBy: string
  remarks?: string
}

export interface StoreComplianceDoc {
  id: string
  docType: 'NMC Compliance' | 'NABH Documentation' | 'Stock Audit Report' | 'Asset Audit Report'
  referenceNo: string
  title: string
  period: string
  status: 'Draft' | 'Submitted' | 'Approved' | 'Archived'
  preparedBy: string
  preparedOn: string
  remarks?: string
}

export interface StoreMonthlyExpenditure {
  id: string
  month: string
  department: string
  category: string
  amount: number
}
