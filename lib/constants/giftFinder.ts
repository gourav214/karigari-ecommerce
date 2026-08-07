export interface GiftFinderOption {
  label: string;
  value: string; // matches a product tag exactly
}

export const OCCASIONS: GiftFinderOption[] = [
  { label: "Baby Shower & Newborn", value: "occ-baby-shower" },
  { label: "Wedding", value: "occ-wedding" },
  { label: "Housewarming", value: "occ-housewarming" },
  { label: "Festival & Devotional", value: "occ-festival" },
  { label: "Everyday / Just Because", value: "occ-everyday" }
];

export const RECIPIENTS: GiftFinderOption[] = [
  { label: "For Kids", value: "rec-kids" },
  { label: "For Her", value: "rec-her" },
  { label: "For Him", value: "rec-him" },
  { label: "For the Home", value: "rec-home" },
  { label: "For the Temple", value: "rec-temple" }
];

export const FESTIVALS: GiftFinderOption[] = [
  { label: "Diwali", value: "fest-diwali" },
  { label: "Janmashtami", value: "fest-janmashtami" },
  { label: "Rakhi", value: "fest-rakhi" },
  { label: "Karwa Chauth", value: "fest-karwa-chauth" },
  { label: "Christmas", value: "fest-christmas" }
];

export interface BudgetRange {
  label: string;
  value: string;
  min?: number;
  max?: number;
}

export const BUDGETS: BudgetRange[] = [
  { label: "Under ₹500", value: "under-500", max: 500 },
  { label: "₹500 – ₹1,000", value: "500-1000", min: 500, max: 1000 },
  { label: "₹1,000 – ₹2,000", value: "1000-2000", min: 1000, max: 2000 },
  { label: "Above ₹2,000", value: "above-2000", min: 2000 }
];
