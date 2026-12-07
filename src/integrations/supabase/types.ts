export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      case_documents: {
        Row: {
          ai_check: Json | null
          case_id: string
          created_at: string
          doc_type: string | null
          id: string
          name: string
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_check?: Json | null
          case_id: string
          created_at?: string
          doc_type?: string | null
          id?: string
          name: string
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          storage_path: string
          user_id?: string
        }
        Update: {
          ai_check?: Json | null
          case_id?: string
          created_at?: string
          doc_type?: string | null
          id?: string
          name?: string
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_events: {
        Row: {
          case_id: string
          created_at: string
          id: string
          note: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          created_at?: string
          id?: string
          note?: string | null
          status: string
        }
        Update: {
          case_id?: string
          created_at?: string
          id?: string
          note?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_form_data: {
        Row: {
          case_id: string
          data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Update: {
          case_id?: string
          data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_form_data_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_signatures: {
        Row: {
          case_id: string
          consent_text: string
          file_sha256: string | null
          id: string
          server_verified_at: string | null
          signature_path: string
          signed_at: string
          signer_name: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          consent_text: string
          file_sha256?: string | null
          id?: string
          server_verified_at?: string | null
          signature_path: string
          signed_at?: string
          signer_name: string
          user_agent?: string | null
          user_id?: string
        }
        Update: {
          case_id?: string
          consent_text?: string
          file_sha256?: string | null
          id?: string
          server_verified_at?: string | null
          signature_path?: string
          signed_at?: string
          signer_name?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_signatures_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          assigned_to: string | null
          authority_decided_at: string | null
          authority_note: string | null
          company_id: string | null
          company_name: string | null
          country_code: string
          created_at: string
          diagnostic: NonNullable<Json>
          id: string
          kind: string
          legal_form: string | null
          location_data: Json | null
          official_tax_id: string | null
          outcome: string | null
          procedure: string
          rccm_document_id: string | null
          rccm_note: string | null
          rccm_number: string | null
          rccm_status: string
          rccm_verified_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          authority_decided_at?: string | null
          authority_note?: string | null
          company_id?: string | null
          company_name?: string | null
          country_code: string
          created_at?: string
          diagnostic?: NonNullable<Json>
          id?: string
          kind?: string
          legal_form?: string | null
          location_data?: Json | null
          official_tax_id?: string | null
          outcome?: string | null
          procedure: string
          rccm_document_id?: string | null
          rccm_note?: string | null
          rccm_number?: string | null
          rccm_status?: string
          rccm_verified_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          assigned_to?: string | null
          authority_decided_at?: string | null
          authority_note?: string | null
          company_id?: string | null
          company_name?: string | null
          country_code?: string
          created_at?: string
          diagnostic?: NonNullable<Json>
          id?: string
          kind?: string
          legal_form?: string | null
          location_data?: Json | null
          official_tax_id?: string | null
          outcome?: string | null
          procedure?: string
          rccm_document_id?: string | null
          rccm_note?: string | null
          rccm_number?: string | null
          rccm_status?: string
          rccm_verified_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cases_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_rccm_document_id_fkey"
            columns: ["rccm_document_id"]
            isOneToOne: false
            referencedRelation: "case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          activity: string | null
          address: string | null
          country_code: string
          created_at: string
          id: string
          legal_form: string | null
          name: string
          tax_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity?: string | null
          address?: string | null
          country_code: string
          created_at?: string
          id?: string
          legal_form?: string | null
          name: string
          tax_id?: string | null
          user_id?: string
        }
        Update: {
          activity?: string | null
          address?: string | null
          country_code?: string
          created_at?: string
          id?: string
          legal_form?: string | null
          name?: string
          tax_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      country_validations: {
        Row: {
          checklist: NonNullable<Json>
          country_code: string
          notes: string | null
          specialist_contact: string | null
          specialist_name: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          validated_at: string | null
          validated_by: string | null
        }
        ComputedFields: never
        Insert: {
          checklist?: NonNullable<Json>
          country_code: string
          notes?: string | null
          specialist_contact?: string | null
          specialist_name?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          checklist?: NonNullable<Json>
          country_code?: string
          notes?: string | null
          specialist_contact?: string | null
          specialist_name?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: []
      }
      fiscal_passports: {
        Row: {
          company_id: string
          created_at: string
          expires_at: string
          id: string
          revoked: boolean
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          expires_at?: string
          id?: string
          revoked?: boolean
          token?: string
          user_id?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          revoked?: boolean
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_passports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company_name: string | null
          country_code: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          country_code?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      tax_agents: {
        Row: {
          added_by: string | null
          country_code: string
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          country_code: string
          created_at?: string
          email: string
        }
        Update: {
          added_by?: string | null
          country_code?: string
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      team_invites: {
        Row: {
          created_at: string
          email: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wave_orders: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          launch_url: string | null
          offer_id: string
          offer_name: string
          paid_at: string | null
          period: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          session_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id: string
          launch_url?: string | null
          offer_id: string
          offer_name: string
          paid_at?: string | null
          period: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          launch_url?: string | null
          offer_id?: string
          offer_name?: string
          paid_at?: string | null
          period?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_add_tax_agent: {
        Args: { _country: string; _email: string }
        Returns: undefined
      }
      admin_cancel_invite: { Args: { _email: string }; Returns: undefined }
      admin_decide_country_validation: {
        Args: { _approve: boolean; _code: string; _total: number }
        Returns: undefined
      }
      admin_invite_member: {
        Args: { _email: string; _role: Database["public"]["Enums"]["app_role"] }
        Returns: string
      }
      admin_list_team: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          kind: string
          role: string
          user_id: string
        }[]
      }
      admin_remove_member: { Args: { _user_id: string }; Returns: undefined }
      admin_remove_tax_agent: { Args: { _email: string }; Returns: undefined }
      admin_set_member_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      agent_case_ids: { Args: { _user_id: string }; Returns: string[] }
      agent_check: {
        Args: { _case_id: string }
        Returns: {
          assigned_to: string | null
          authority_decided_at: string | null
          authority_note: string | null
          company_id: string | null
          company_name: string | null
          country_code: string
          created_at: string
          diagnostic: NonNullable<Json>
          id: string
          kind: string
          legal_form: string | null
          location_data: Json | null
          official_tax_id: string | null
          outcome: string | null
          procedure: string
          rccm_document_id: string | null
          rccm_note: string | null
          rccm_number: string | null
          rccm_status: string
          rccm_verified_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "cases"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      agent_country: { Args: { _user_id: string }; Returns: string }
      authority_issue: {
        Args: { _case_id: string; _path: string; _tax_id: string }
        Returns: undefined
      }
      authority_request_info: {
        Args: { _case_id: string; _note: string }
        Returns: undefined
      }
      authority_start_review: { Args: { _case_id: string }; Returns: undefined }
      client_approve_case: { Args: { _case_id: string }; Returns: undefined }
      client_save_case_location: {
        Args: { _case_id: string; _data: Json }
        Returns: undefined
      }
      client_save_tax_office_context: {
        Args: { _case_id: string; _data: Json }
        Returns: undefined
      }
      client_set_legal_form: {
        Args: { _case_id: string; _form: string }
        Returns: undefined
      }
      client_set_rccm: {
        Args: { _case_id: string; _doc_id: string; _number: string }
        Returns: undefined
      }
      country_is_validated: { Args: { _code: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      note_last_event: {
        Args: { _case_id: string; _note: string }
        Returns: undefined
      }
      staff_claim_case: { Args: { _case_id: string }; Returns: undefined }
      staff_review_document: {
        Args: { _decision: string; _doc_id: string; _note: string }
        Returns: undefined
      }
      staff_save_country_validation: {
        Args: {
          _checklist: Json
          _code: string
          _contact: string
          _notes: string
          _specialist: string
          _submit: boolean
        }
        Returns: undefined
      }
      staff_set_case_status: {
        Args: { _case_id: string; _note: string; _status: string }
        Returns: undefined
      }
      staff_verify_rccm: {
        Args: { _approve: boolean; _case_id: string; _note: string }
        Returns: undefined
      }
      team_email_is_verified: { Args: { _user_id: string }; Returns: boolean }
      wave_claim_checkout: {
        Args: { _id: string; _owner: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "staff"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "staff"],
    },
  },
} as const
