
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "name": string,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "name": string,"slug": string
                  }
                  Update: {
                    "name"?: string,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"registrations": {
                  Row: {
                    "company_name": string,"created_at": string,"email": string,"full_name": string,"id": string,"job_title": string | null,"message": string | null,"participant_count": number | null,"phone": string,"schedule_id": string | null,"search_text": string | null,"source": Database["public"]['Enums']["registration_source"],"status": Database["public"]['Enums']["registration_status"],"submission_id": string,"training_id": string | null,"training_title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "company_name": string,"created_at"?: string,"email": string,"full_name": string,"id"?: string,"job_title"?: string | null,"message"?: string | null,"participant_count"?: number | null,"phone": string,"schedule_id"?: string | null,"search_text"?: never,"source": Database["public"]['Enums']["registration_source"],"status"?: Database["public"]['Enums']["registration_status"],"submission_id": string,"training_id"?: string | null,"training_title": string,"updated_at"?: string
                  }
                  Update: {
                    "company_name"?: string,"created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"job_title"?: string | null,"message"?: string | null,"participant_count"?: number | null,"phone"?: string,"schedule_id"?: string | null,"search_text"?: never,"source"?: Database["public"]['Enums']["registration_source"],"status"?: Database["public"]['Enums']["registration_status"],"submission_id"?: string,"training_id"?: string | null,"training_title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "registrations_schedule_id_training_id_fkey"
      columns: ["schedule_id","training_id"]
isOneToOne: false
      referencedRelation: "available_schedules"
      referencedColumns: ["id","training_id"]
    },{
      foreignKeyName: "registrations_schedule_id_training_id_fkey"
      columns: ["schedule_id","training_id"]
isOneToOne: false
      referencedRelation: "schedules"
      referencedColumns: ["id","training_id"]
    },{
      foreignKeyName: "registrations_training_id_fkey"
      columns: ["training_id"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id"]
    }
                  ]
                },"schedules": {
                  Row: {
                    "city": string | null,"created_at": string,"end_date": string,"id": string,"method": Database["public"]['Enums']["training_method"],"start_date": string,"training_id": string,"venue": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"created_at"?: string,"end_date": string,"id"?: string,"method": Database["public"]['Enums']["training_method"],"start_date": string,"training_id": string,"venue"?: string | null
                  }
                  Update: {
                    "city"?: string | null,"created_at"?: string,"end_date"?: string,"id"?: string,"method"?: Database["public"]['Enums']["training_method"],"start_date"?: string,"training_id"?: string,"venue"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "schedules_training_id_method_fkey"
      columns: ["training_id","method"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id","method"]
    }
                  ]
                },"training_modules": {
                  Row: {
                    "hours": number,"id": string,"module_group": Database["public"]['Enums']["module_group"],"position": number,"title": string,"training_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hours": number,"id"?: string,"module_group": Database["public"]['Enums']["module_group"],"position": number,"title": string,"training_id": string
                  }
                  Update: {
                    "hours"?: number,"id"?: string,"module_group"?: Database["public"]['Enums']["module_group"],"position"?: number,"title"?: string,"training_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "training_modules_training_id_fkey"
      columns: ["training_id"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id"]
    }
                  ]
                },"trainings": {
                  Row: {
                    "category_slug": string,"certification_note": string | null,"created_at": string,"description": string,"facilities": (string)[],"id": string,"is_certified": boolean,"is_published": boolean,"learning_methods": (string)[],"method": Database["public"]['Enums']["training_method"],"requirements": (string)[],"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_slug": string,"certification_note"?: string | null,"created_at"?: string,"description": string,"facilities"?: (string)[],"id"?: string,"is_certified": boolean,"is_published"?: boolean,"learning_methods"?: (string)[],"method": Database["public"]['Enums']["training_method"],"requirements"?: (string)[],"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "category_slug"?: string,"certification_note"?: string | null,"created_at"?: string,"description"?: string,"facilities"?: (string)[],"id"?: string,"is_certified"?: boolean,"is_published"?: boolean,"learning_methods"?: (string)[],"method"?: Database["public"]['Enums']["training_method"],"requirements"?: (string)[],"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trainings_category_slug_fkey"
      columns: ["category_slug"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["slug"]
    }
                  ]
                }
          }
          Views: {
            "available_schedules": {
                  Row: {
                    "city": string | null,"created_at": string,"end_date": string,"id": string,"method": Database["public"]['Enums']["training_method"],"start_date": string,"training_id": string,"venue": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "city"?: string | null,"created_at"?: string | null,"end_date"?: string | null,"id"?: string | null,"method"?: Database["public"]['Enums']["training_method"] | null,"start_date"?: string | null,"training_id"?: string | null,"venue"?: string | null
                         }
                        Update: {
                           "city"?: string | null,"created_at"?: string | null,"end_date"?: string | null,"id"?: string | null,"method"?: Database["public"]['Enums']["training_method"] | null,"start_date"?: string | null,"training_id"?: string | null,"venue"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "schedules_training_id_method_fkey"
      columns: ["training_id","method"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id","method"]
    }
                  ]
                }
          }
          Functions: {
            "search_trainings":
{ Args: { "p_category"?: string,"p_certified"?: boolean,"p_city"?: string,"p_method"?: Database["public"]['Enums']["training_method"],"p_page"?: number,"p_page_size"?: number,"p_q"?: string,"p_sort"?: string }; Returns: {
              "category_name": string,"category_slug": string,"id": string,"is_certified": boolean,"method": Database["public"]['Enums']["training_method"],"next_city": string,"next_end_date": string,"next_schedule_id": string,"next_start_date": string,"slug": string,"title": string,"total_count": number
            }[]
                           }
          }
          Enums: {
            "module_group": "basic"|"core"|"supporting","registration_source": "detail"|"wizard","registration_status": "new"|"contacted"|"confirmed"|"cancelled","training_method": "online"|"offline"|"hybrid"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "module_group": ["basic", "core", "supporting"],"registration_source": ["detail", "wizard"],"registration_status": ["new", "contacted", "confirmed", "cancelled"],"training_method": ["online", "offline", "hybrid"]
          }
        }
} as const
