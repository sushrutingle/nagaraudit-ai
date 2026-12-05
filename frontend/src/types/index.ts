export interface Location {
  lat: number;
  lng: number;
  address?: string;
  road_name?: string;
  ward?: string;
  geohash?: string;
}

export interface CitizenInfo {
  uid: string;
  name: string;
  phone?: string;
}

export interface AIClassification {
  category: string;
  priority: string;
  confidence: number;
}

export interface DuplicateCheck {
  is_duplicate: boolean;
  duplicate_of?: string;
  similarity_score?: number;
  reasoning?: string;
}

export interface Complaint {
  complaint_id: string;
  category: string;
  subcategory?: string;
  description: string;
  priority: string;
  status: string;
  location: Location;
  citizen: CitizenInfo;
  photos: string[];
  assigned_department?: string;
  assigned_officer_uid?: string;
  sla_deadline?: string;
  is_duplicate: boolean;
  duplicate_of?: string;
  related_complaints: string[];
  related_work_ids: string[];
  ai_classification?: AIClassification;
  duplicate_check?: DuplicateCheck;
  created_at: string;
  updated_at: string;
}

export interface WorkOrder {
  work_id: string;
  type: string;
  road_name: string;
  location: Location;
  contractor_id: string;
  contractor_name: string;
  sanctioned_amount?: number;
  dates: Record<string, any>;
  status: string;
  before_photos: string[];
  after_photos: string[];
  ai_verification?: Record<string, any>;
  officer_review?: Record<string, any>;
  related_complaint_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface ExcavationPermit {
  permit_id: string;
  requesting_department: string;
  purpose: string;
  road_name: string;
  location: Location;
  dates: Record<string, any>;
  status: string;
  conflicts: any[];
  ai_analysis?: Record<string, any>;
  officer_decision?: Record<string, any>;
  created_at: string;
}

export interface Contractor {
  contractor_id: string;
  name: string;
  registration_no: string;
  category: string;
  specialization: string[];
  contact_phone?: string;
  performance: Record<string, any>;
  active_warranties: any[];
}

export interface AuditReport {
  report_id: string;
  type: string;
  related_work_id?: string;
  related_complaint_ids: string[];
  summary_en: string;
  summary_mr: string;
  findings: Array<{ finding: string; severity: string }>;
  recommendations: string[];
  generated_at: string;
  generated_by: string;
  reviewed_by?: string;
  review_status: string;
}

export interface User {
  uid: string;
  email?: string;
  name?: string;
  role: string;
  department?: string;
  ward?: string;
  designation?: string;
}

export interface DashboardStats {
  total_complaints: number;
  open_complaints: number;
  overdue_complaints: number;
  complaints_resolved_this_month: number;
  active_work_orders: number;
  ai_flagged_repairs: number;
  active_conflicts: number;
  warranties_expiring_30d: number;
  recurring_failure_locations: number;
  avg_resolution_days: number;
  sla_compliance_rate: number;
}

export interface MapMarker {
  id: string;
  type: "complaint" | "work_order" | "permit";
  lat: number;
  lng: number;
  category: string;
  status: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
  total: number;
  offset: number;
  limit: number;
}

export interface Conflict {
  type: string;
  severity: string;
  conflicting_work_id?: string;
  road_name?: string;
  work_type?: string;
  completed?: string;
  warranty_end?: string;
  contractor?: string;
  wasted_expenditure?: number;
  description: string;
}

export interface AIAnalysis {
  summary: string;
  recommendation: string;
  confidence?: number;
  coordination_needed_with?: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface MetroStation {
  station_id: string;
  name: string;
  name_mr?: string;
  line: string;
  location: Location;
  nearby_access_roads: string[];
  data_source: string;
  is_synthetic: boolean;
  counts?: { open: number; resolved: number; verification_pending: number };
  parking_count?: number;
  obstruction_reports_count?: number;
  data_provenance?: string;
}

export interface ParkingLocation {
  parking_id: string;
  station_id: string;
  name: string;
  name_mr?: string;
  parking_type: "two_wheeler" | "four_wheeler" | "mixed" | "other";
  location: Location;
  capacity?: number | null;
  fee_info?: string | null;
  availability_status: "AVAILABLE" | "FULL" | "UNKNOWN";
  last_updated?: string | null;
  last_updated_by?: string | null;
  is_verified_source: boolean;
  is_synthetic: boolean;
  data_provenance?: string;
  notes?: string;
}

export interface ParkingObstructionReport {
  report_id: string;
  station_id: string;
  parking_id?: string | null;
  location: Location;
  description: string;
  photo_urls: string[];
  ai_analysis?: Record<string, any>;
  human_review_status: "PENDING_HUMAN_REVIEW" | "CONFIRMED_BY_OFFICER" | "DISMISSED";
  linked_complaint_id?: string;
  linked_audit_report_id?: string;
  cluster_key?: string;
  is_synthetic: boolean;
  data_provenance?: string;
  created_at: string;
}