import type { SeedData } from '@/data/seed'
import type { StoreIssueRecipient } from '@/types'
import type {
  StoreAsset,
  StoreAuditRecord,
  StoreBatchLot,
  StoreBudgetLine,
  StoreComplianceDoc,
  StoreDisposalRecord,
  StoreGRN,
  StoreLabInventory,
  StoreMonthlyExpenditure,
  StorePurchaseRequisition,
  StoreReturn,
  StoreTransfer,
} from '@/types/store'

function today() {
  return new Date().toISOString().slice(0, 10)
}

function datePlus(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function buildStoreExtendedDemo(data: SeedData): void {
  const items = data.storeItems || data.store || []
  if (!items.length) return

  const depts = data.storeDepartments || []

  if (!data.storeTransfers?.length) {
    data.storeTransfers = [
      {
        id: 'STR001',
        transferNo: 'TRF-2026-001',
        fromDepartment: 'Main Store',
        toDepartment: 'OT Complex',
        fromLocation: 'Main Store',
        toLocation: 'Main Store',
        transferDate: today(),
        status: 'Completed',
        items: [{ itemId: items[4]!.id, itemName: items[4]!.name, quantity: 50, unit: items[4]!.unit }],
        requestedBy: 'Store Keeper',
        approvedBy: 'Dr. Naveen K',
      },
      {
        id: 'STR002',
        transferNo: 'TRF-2026-002',
        fromDepartment: 'Pathology Lab',
        toDepartment: 'Radiology',
        fromLocation: 'Main Store',
        toLocation: 'Main Store',
        transferDate: datePlus(-2),
        status: 'Pending Approval',
        items: [{ itemId: items[9]!.id, itemName: items[9]!.name, quantity: 10, unit: items[9]!.unit }],
        requestedBy: 'Dr. Suresh H',
      },
      {
        id: 'STR003',
        transferNo: 'TRF-2026-003',
        fromDepartment: 'Pharmacy (Sub Store)',
        toDepartment: 'Casualty',
        fromLocation: 'Sub Store',
        toLocation: 'Main Store',
        transferDate: datePlus(-1),
        status: 'In Transit',
        items: [{ itemId: items[0]!.id, itemName: items[0]!.name, quantity: 100, unit: items[0]!.unit }],
        requestedBy: 'Ramya B',
        approvedBy: 'Store Keeper',
      },
    ] satisfies StoreTransfer[]
  }

  if (!data.storeReturns?.length) {
    const issue = data.storeIssues?.[0]
    data.storeReturns = [
      {
        id: 'SRT001',
        returnNo: 'RET-2026-001',
        issueId: issue?.id,
        department: issue?.toName || 'OT Complex',
        location: 'Main Store',
        returnDate: today(),
        returnedBy: 'OT Nurse In-charge',
        status: 'Pending',
        items: [
          { itemId: items[5]!.id, itemName: items[5]!.name, quantity: 20, unit: items[5]!.unit, reason: 'Unused stock' },
        ],
      },
    ] satisfies StoreReturn[]
  }

  if (!data.storeAssets?.length) {
    data.storeAssets = [
      {
        id: 'AST001',
        assetTag: 'EQ-OT-001',
        name: 'Anaesthesia Workstation',
        category: 'Medical Equipment',
        department: 'OT Complex',
        location: 'Main Store',
        purchaseDate: '2022-06-15',
        cost: 850000,
        warrantyUntil: '2027-06-15',
        status: 'Active',
        serialNo: 'AW-88221',
        custodian: 'Dr. Naveen K',
        lastServiceDate: '2025-11-01',
        barcodeTag: 'BC-EQ-OT-001',
        qrCode: 'QR-EQ-OT-001',
        amcVendor: 'MedEquip Services',
        amcValidUntil: '2026-06-15',
        lastCalibration: '2025-09-01',
        nextCalibration: '2026-09-01',
        currentLocation: 'OT-1',
        maintenanceHistory: [
          { date: '2025-11-01', work: 'Annual preventive maintenance', cost: 12000 },
          { date: '2024-11-05', work: 'Filter replacement', cost: 4500 },
        ],
      },
      {
        id: 'AST002',
        assetTag: 'EQ-RAD-002',
        name: 'Digital X-Ray Unit',
        category: 'Imaging Equipment',
        department: 'Radiology',
        location: 'Main Store',
        purchaseDate: '2020-03-10',
        cost: 2400000,
        status: 'Under Repair',
        serialNo: 'DXR-44102',
        custodian: 'Dr. Lata V',
        barcodeTag: 'BC-EQ-RAD-002',
        qrCode: 'QR-EQ-RAD-002',
        currentLocation: 'Radiology Room 2',
        maintenanceHistory: [{ date: '2026-01-10', work: 'Detector calibration fault', cost: 35000 }],
      },
      {
        id: 'AST003',
        assetTag: 'EQ-STORE-003',
        name: 'Cold Storage Refrigerator',
        category: 'Infrastructure',
        department: 'Pharmacy (Sub Store)',
        location: 'Sub Store',
        purchaseDate: '2023-01-20',
        cost: 95000,
        warrantyUntil: '2026-01-20',
        status: 'Active',
        custodian: 'Ramya B',
        amcVendor: 'CoolTech AMC',
        amcValidUntil: '2026-01-20',
        currentLocation: 'Pharmacy cold room',
      },
    ] satisfies StoreAsset[]
  }

  if (!data.storeBatches?.length) {
    data.storeBatches = items.slice(0, 8).map((it, i) => {
      const days = i === 0 ? -10 : i === 1 ? 25 : 90 + i * 30
      const expiry = datePlus(days)
      const near = days <= 30 && days >= 0
      const expired = days < 0
      return {
        id: `BAT${String(i + 1).padStart(3, '0')}`,
        itemId: it.id,
        itemName: it.name,
        batchNo: `B${2026}${String(i + 1).padStart(3, '0')}`,
        expiryDate: expiry,
        quantity: 50 + i * 20,
        location: i % 2 ? 'Sub Store' : 'Main Store',
        receivedOn: datePlus(-60 - i * 10),
        vendorName: 'MediSupply Co.',
        status: expired ? 'Expired' : near ? 'Near Expiry' : 'Active',
      } satisfies StoreBatchLot
    })
  }

  if (!data.storeBudgets?.length) {
    data.storeBudgets = [
      { id: 'BDG001', financialYear: '2025-26', department: 'Main Store', category: 'Medicines', allocated: 2500000, consumed: 1820000, committed: 320000 },
      { id: 'BDG002', financialYear: '2025-26', department: 'Main Store', category: 'Consumables', allocated: 1200000, consumed: 890000, committed: 150000 },
      { id: 'BDG003', financialYear: '2025-26', department: 'OT Complex', category: 'Surgical', allocated: 800000, consumed: 540000, committed: 120000 },
      { id: 'BDG004', financialYear: '2025-26', department: 'Pathology Lab', category: 'Lab Reagents', allocated: 600000, consumed: 410000, committed: 80000 },
      { id: 'BDG005', financialYear: '2025-26', department: 'Pharmacy (Sub Store)', category: 'Pharmacy', allocated: 1800000, consumed: 1320000, committed: 280000 },
    ] satisfies StoreBudgetLine[]
  }

  if (!data.storeAudits?.length) {
    data.storeAudits = [
      {
        id: 'AUD001',
        auditNo: 'AUD-2026-Q1',
        auditDate: datePlus(-14),
        location: 'Main Store',
        auditor: 'Internal Audit Cell',
        scope: 'Quarterly physical verification — Main Store',
        status: 'Completed',
        itemsChecked: items.length,
        discrepancies: 2,
        remarks: 'Minor variance in syringe count reconciled.',
        auditType: 'Physical Stock',
      },
      {
        id: 'AUD002',
        auditNo: 'AUD-2026-ASSET',
        auditDate: datePlus(-7),
        location: 'Main Store',
        auditor: 'Store Keeper',
        scope: 'Fixed asset verification — OT & Radiology',
        status: 'Completed',
        itemsChecked: 3,
        discrepancies: 0,
        auditType: 'Asset Audit',
      },
    ] satisfies StoreAuditRecord[]
  }

  if (!data.storeRequisitions?.length) {
    data.storeRequisitions = [
      {
        id: 'PRQ001',
        reqNo: 'PR-2026-001',
        department: 'Pathology Lab',
        raisedBy: 'Dr. Suresh H',
        raisedOn: datePlus(-10),
        estimatedAmount: 125000,
        items: [{ itemName: 'Giemsa Stain 500ml', quantity: 20, unit: 'Bottle' }],
        status: 'HOD Approved',
        hodApprovedBy: 'Dr. Suresh H',
      },
      {
        id: 'PRQ002',
        reqNo: 'PR-2026-002',
        department: 'OT Complex',
        raisedBy: 'Dr. Naveen K',
        raisedOn: datePlus(-5),
        estimatedAmount: 89000,
        items: [{ itemName: 'Surgical Gloves (Pair)', quantity: 500, unit: 'Pair' }],
        status: 'Store Approved',
        hodApprovedBy: 'Dr. Naveen K',
        storeApprovedBy: 'Store Keeper',
      },
      {
        id: 'PRQ003',
        reqNo: 'PR-2026-003',
        department: 'Radiology',
        raisedBy: 'Dr. Lata V',
        raisedOn: today(),
        estimatedAmount: 450000,
        items: [{ itemName: 'Contrast media', quantity: 50, unit: 'Vial' }],
        status: 'Pending',
      },
    ] satisfies StorePurchaseRequisition[]
  }

  if (!data.storeGRNs?.length) {
    data.storeGRNs = [
      {
        id: 'GRN001',
        grnNo: 'GRN-2026-001',
        poNo: 'PO-2026-110',
        vendorName: 'MediSupply Co.',
        receivedDate: datePlus(-8),
        items: [{ itemName: 'Paracetamol 500mg Tab', quantity: 5000, unit: 'Tab' }],
        invoiceAmount: 6200,
        invoiceVerified: true,
        status: 'Posted',
      },
      {
        id: 'GRN002',
        grnNo: 'GRN-2026-002',
        poNo: 'PO-2026-112',
        vendorName: 'Apex Laboratory Suppliers',
        receivedDate: datePlus(-3),
        items: [{ itemName: 'Giemsa Stain 500ml', quantity: 10, unit: 'Bottle' }],
        invoiceAmount: 32000,
        invoiceVerified: false,
        status: 'Pending',
      },
    ] satisfies StoreGRN[]
  }

  if (!data.storeLabInventory?.length) {
    const labRows: StoreLabInventory[] = [
      { id: 'LAB001', category: 'Reagent', itemCode: 'RG-001', itemName: 'Giemsa Stain', quantity: 12, unit: 'Bottle', batchNo: 'B2026001', expiryDate: datePlus(120), storageLocation: 'Pathology Rack A', department: 'Pathology Lab', reorderLevel: 5 },
      { id: 'LAB002', category: 'Chemical', itemCode: 'CH-001', itemName: 'Hydrogen Peroxide 500ml', quantity: 24, unit: 'Bottle', storageLocation: 'Chemical cabinet', department: 'Pathology Lab' },
      { id: 'LAB003', category: 'Glassware', itemCode: 'GW-001', itemName: 'Petri Dish 90mm', quantity: 200, unit: 'Pcs', storageLocation: 'Glassware shelf', department: 'Microbiology' },
      { id: 'LAB004', category: 'Kit', itemCode: 'KT-001', itemName: 'ELISA Kit — Hepatitis B', quantity: 8, unit: 'Kit', batchNo: 'B2026012', expiryDate: datePlus(60), storageLocation: 'Cold cabinet', department: 'Pathology Lab' },
      { id: 'LAB005', category: 'Culture Media', itemCode: 'CM-001', itemName: 'Blood Agar', quantity: 40, unit: 'Plate', storageLocation: 'Incubator room', department: 'Microbiology' },
      { id: 'LAB006', category: 'Blood Sample Consumable', itemCode: 'BS-001', itemName: 'Vacutainer EDTA', quantity: 500, unit: 'Pcs', storageLocation: 'Phlebotomy', department: 'Pathology Lab' },
      { id: 'LAB007', category: 'Research Consumable', itemCode: 'RS-001', itemName: 'PCR Master Mix', quantity: 15, unit: 'Vial', storageLocation: 'Research lab -20°C', department: 'Research Cell' },
    ]
    data.storeLabInventory = labRows
  }

  if (!data.storeDisposals?.length) {
    data.storeDisposals = [
      {
        id: 'DSP001',
        disposalNo: 'DSP-2026-001',
        itemName: items[0]?.name || 'Expired medicine',
        batchNo: 'B2026001',
        quantity: 120,
        disposalDate: datePlus(-5),
        method: 'Incineration via biomedical waste vendor',
        approvedBy: 'Store Keeper',
        remarks: 'Expired batch quarantined and disposed per policy',
      },
    ] satisfies StoreDisposalRecord[]
  }

  if (!data.storeCompliance?.length) {
    data.storeCompliance = [
      {
        id: 'CMP001',
        docType: 'NMC Compliance',
        referenceNo: 'NMC-STORE-2025-26',
        title: 'Annual store & lab consumable compliance statement',
        period: '2025-26',
        status: 'Approved',
        preparedBy: 'Admin Office',
        preparedOn: datePlus(-30),
      },
      {
        id: 'CMP002',
        docType: 'NABH Documentation',
        referenceNo: 'NABH-MAT-2026-Q1',
        title: 'Material management documentation pack',
        period: 'Q1 2026',
        status: 'Submitted',
        preparedBy: 'Quality Cell',
        preparedOn: datePlus(-10),
      },
      {
        id: 'CMP003',
        docType: 'Stock Audit Report',
        referenceNo: 'SAR-2026-Q1',
        title: 'Quarterly stock audit summary',
        period: 'Q1 2026',
        status: 'Approved',
        preparedBy: 'Internal Audit Cell',
        preparedOn: datePlus(-14),
      },
    ] satisfies StoreComplianceDoc[]
  }

  if (!data.storeMonthlyExpenditure?.length) {
    const months = ['2025-10', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03']
    data.storeMonthlyExpenditure = months.flatMap((month, mi) =>
      (depts.length ? depts.slice(0, 3) : [{ name: 'Main Store' }, { name: 'OT Complex' }, { name: 'Pathology Lab' }]).map((d, di) => ({
        id: `MEX-${mi}-${di}`,
        month,
        department: 'name' in d ? (d as { name: string }).name : String(d),
        category: mi % 2 ? 'Consumables' : 'Medicines',
        amount: 80000 + mi * 12000 + di * 15000,
      }))
    ) satisfies StoreMonthlyExpenditure[]
  }

  // Enrich department master fields on first run
  for (const dep of depts) {
    if (!dep.code) {
      dep.code = dep.id.replace('SDEP', 'DEPT-')
      dep.hodName = dep.head
      dep.storeInCharge = dep.name.includes('Pharmacy') ? 'Ramya B' : 'Store Keeper'
      dep.costCenterCode = `CC-${dep.id.slice(-3)}`
      dep.budgetAllocation = dep.name.includes('OT') ? 800000 : dep.name.includes('Pathology') ? 600000 : 500000
    }
  }

  // Enrich items with extended master fields
  for (const it of items) {
    if (!it.itemType) {
      it.itemType = it.group.includes('Equipment') ? 'Non-Consumable' : 'Consumable'
      it.category = it.group
      it.openingStock = it.openingStock ?? it.mainStock
      it.maxStock = (it.maxStock ?? it.minStock * 4) as number
      it.storageLocation = it.group.includes('Lab') ? 'Lab store' : it.group.includes('Medicines') ? 'Pharmacy rack' : 'Main rack'
      it.manufacturer = it.group.includes('Medicines') ? 'Pharma Labs Ltd' : undefined
      it.preferredVendorName = 'MediSupply Co.'
    }
  }

  // Tag sample issues by recipient category if missing
  const categories: StoreIssueRecipient[] = ['Faculty', 'PG Resident', 'UG Practical Lab', 'Hospital Unit']
  let ci = 0
  for (const iss of data.storeIssues || []) {
    if (!iss.recipientCategory && iss.toType === 'Department') {
      iss.recipientCategory = categories[ci % categories.length]
      ci++
    }
  }
}

export function ensureStoreExtendedModules(data: SeedData) {
  if (!data.storeTransfers) data.storeTransfers = []
  if (!data.storeReturns) data.storeReturns = []
  if (!data.storeAssets) data.storeAssets = []
  if (!data.storeBatches) data.storeBatches = []
  if (!data.storeBudgets) data.storeBudgets = []
  if (!data.storeAudits) data.storeAudits = []
  if (!data.storeRequisitions) data.storeRequisitions = []
  if (!data.storeGRNs) data.storeGRNs = []
  if (!data.storeLabInventory) data.storeLabInventory = []
  if (!data.storeDisposals) data.storeDisposals = []
  if (!data.storeCompliance) data.storeCompliance = []
  if (!data.storeMonthlyExpenditure) data.storeMonthlyExpenditure = []

  const hasStore = (data.storeItems || data.store || []).length > 0
  if (hasStore && !data.storeTransfers.length) {
    buildStoreExtendedDemo(data)
  }
}
