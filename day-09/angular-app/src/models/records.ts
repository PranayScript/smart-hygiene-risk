export interface Facility {
  id: number;
  name: string;
  location: string;
  status: "Active" | "Maintenance";
}
export interface Inspector {
  id: number;
  name: string;
}
export interface Reading {
  facility_id: number;
  user_id: number;
  inspection_date: string;
  cleanliness_score: number;
  odor_score: number;
  waste_level: number;
  notes: string | null;
}
export interface Inspection extends Reading {
  id: number;
}
