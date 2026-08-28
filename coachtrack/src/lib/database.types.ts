// Hand-written types matching supabase/migrations/0001_init.sql.
// Regenerate with `supabase gen types typescript` once the project is
// linked to a live Supabase instance, if you want full drift protection.

export type FeeStatus = "pending" | "paid" | "overdue";
export type AttendanceStatus = "present" | "absent";

export type Batch = {
  id: string;
  teacher_id: string;
  name: string;
  subject: string;
  schedule: string | null;
  fee_overdue_grace_days: number;
  created_at: string;
}

export type Student = {
  id: string;
  batch_id: string;
  name: string;
  parent_name: string;
  parent_phone: string;
  created_at: string;
}

export type Fee = {
  id: string;
  student_id: string;
  amount: number;
  due_date: string;
  status: FeeStatus;
  paid_date: string | null;
  created_at: string;
}

export type Attendance = {
  id: string;
  student_id: string;
  date: string;
  status: AttendanceStatus;
  created_at: string;
}

export type TestScore = {
  id: string;
  student_id: string;
  test_name: string;
  score: number;
  total_marks: number;
  date: string;
  created_at: string;
}

export type ParentLink = {
  id: string;
  student_id: string;
  token: string;
  created_at: string;
}

export type Database = {
  public: {
    Tables: {
      batches: {
        Row: Batch;
        Insert: Partial<Batch>;
        Update: Partial<Batch>;
        Relationships: [];
      };
      students: {
        Row: Student;
        Insert: Partial<Student>;
        Update: Partial<Student>;
        Relationships: [
          {
            foreignKeyName: "students_batch_id_fkey";
            columns: ["batch_id"];
            isOneToOne: false;
            referencedRelation: "batches";
            referencedColumns: ["id"];
          },
        ];
      };
      fees: {
        Row: Fee;
        Insert: Partial<Fee>;
        Update: Partial<Fee>;
        Relationships: [
          {
            foreignKeyName: "fees_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      attendance: {
        Row: Attendance;
        Insert: Partial<Attendance>;
        Update: Partial<Attendance>;
        Relationships: [
          {
            foreignKeyName: "attendance_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      test_scores: {
        Row: TestScore;
        Insert: Partial<TestScore>;
        Update: Partial<TestScore>;
        Relationships: [
          {
            foreignKeyName: "test_scores_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      parent_links: {
        Row: ParentLink;
        Insert: Partial<ParentLink>;
        Update: Partial<ParentLink>;
        Relationships: [
          {
            foreignKeyName: "parent_links_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      refresh_overdue_fees: {
        Args: Record<string, never>;
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
