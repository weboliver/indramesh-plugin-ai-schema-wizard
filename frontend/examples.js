// Phase 306 (AIWIZ-01, D-01): the plugin input's example payloads and the
// canonical domain categories.
//
// The five example payloads are copied VERBATIM from the retired Core UI
// (306-RESEARCH §Five examples) — label, description text and category. Only
// the chip LABEL is translated; the payload text and the category value stay
// canonical English (D-01: no functional redesign of the extraction).

// The seven canonical English category values, submitted UNCHANGED (the visible
// label is translated, the value never is). Order matches the retired Core
// list so the plugin input is a faithful extraction.
export const CATEGORIES = [
  { value: 'IT Infrastructure', key: 'category.it_infrastructure', label: 'IT Infrastructure' },
  { value: 'HR & Workforce', key: 'category.hr_workforce', label: 'HR & Workforce' },
  { value: 'Finance & Procurement', key: 'category.finance_procurement', label: 'Finance & Procurement' },
  { value: 'Facilities Management', key: 'category.facilities_management', label: 'Facilities Management' },
  { value: 'Software Asset Management', key: 'category.software_asset_management', label: 'Software Asset Management' },
  { value: 'Customer Relationship Management', key: 'category.customer_relationship_management', label: 'Customer Relationship Management' },
  { value: 'Compliance & Risk', key: 'category.compliance_risk', label: 'Compliance & Risk' },
]

// The five example prompts (D-01). `text` and `category` are the verbatim
// payloads the retired Core prompt list shipped; `key`/`label` translate the
// chip only. Icons are host-validated lucide names for the chip glyph.
export const EXAMPLES = [
  {
    id: 'it_servers',
    key: 'example.it_servers',
    label: 'IT Servers',
    icon: 'server',
    category: 'IT Infrastructure',
    text: 'I need to track servers with hostname, IP address, operating system, CPU cores, RAM in GB, and storage in GB. Servers belong to racks. Racks are located in datacenters.',
  },
  {
    id: 'employees',
    key: 'example.employees',
    label: 'Employees',
    icon: 'users',
    category: 'HR & Workforce',
    text: 'I need to track employees with name, email, phone, department, job title, and hire date. Employees belong to departments. Each employee has a manager reference.',
  },
  {
    id: 'software_licenses',
    key: 'example.software_licenses',
    label: 'Software Licenses',
    icon: 'monitor',
    category: 'Software Asset Management',
    text: 'I need to track software licenses with product name, vendor, license key, seat count, cost, purchase date, and expiry date. Licenses are assigned to employees.',
  },
  {
    id: 'office_equipment',
    key: 'example.office_equipment',
    label: 'Office Equipment',
    icon: 'building-2',
    category: 'Facilities Management',
    text: 'I need to track office equipment like laptops, monitors, and printers with serial number, model, assigned user, purchase date, and warranty expiry.',
  },
  {
    id: 'vendors_contracts',
    key: 'example.vendors_contracts',
    label: 'Vendors & Contracts',
    icon: 'file-text',
    category: 'Finance & Procurement',
    text: 'I need to track vendors with company name, contact person, email, phone, and service category. Each vendor has contracts with start date, end date, and value.',
  },
]
