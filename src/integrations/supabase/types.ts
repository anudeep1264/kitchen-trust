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
      cities: {
        Row: {
          city_name: string
          continent: string | null
          core_status: string | null
          country: string
          created_at: string
          default_latitude: number
          default_longitude: number
          economic_significance: string | null
          estimated_population: string | null
          id: number
          map_zoom_level: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          city_name: string
          continent?: string | null
          core_status?: string | null
          country: string
          created_at?: string
          default_latitude: number
          default_longitude: number
          economic_significance?: string | null
          estimated_population?: string | null
          id?: number
          map_zoom_level?: number
          slug: string
        }
        Update: {
          city_name?: string
          continent?: string | null
          core_status?: string | null
          country?: string
          created_at?: string
          default_latitude?: number
          default_longitude?: number
          economic_significance?: string | null
          estimated_population?: string | null
          id?: number
          map_zoom_level?: number
          slug?: string
        }
        Relationships: []
      }
      external_api_cache: {
        Row: {
          created_at: string
          entity_ref: string
          id: string
          last_synced_at: string
          payload: NonNullable<Json>
          provider: string
          status_code: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_ref: string
          id?: string
          last_synced_at?: string
          payload: NonNullable<Json>
          provider: string
          status_code?: number
        }
        Update: {
          created_at?: string
          entity_ref?: string
          id?: string
          last_synced_at?: string
          payload?: NonNullable<Json>
          provider?: string
          status_code?: number
        }
        Relationships: []
      }
      google_reviews_analysis: {
        Row: {
          created_at: string
          flagged_cleanliness_keywords: string[]
          id: number
          restaurant_id: string
          sample_review_text: string
          sentiment_discrepancy_weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          flagged_cleanliness_keywords?: string[]
          id?: number
          restaurant_id: string
          sample_review_text: string
          sentiment_discrepancy_weight?: number
        }
        Update: {
          created_at?: string
          flagged_cleanliness_keywords?: string[]
          id?: number
          restaurant_id?: string
          sample_review_text?: string
          sentiment_discrepancy_weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "google_reviews_analysis_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      health_inspections: {
        Row: {
          created_at: string
          hygiene_grade: string
          id: string
          inspection_date: string
          last_chemical_audit: string | null
          restaurant_id: string
          score_percentage: number
          status: string
          violations: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hygiene_grade: string
          id?: string
          inspection_date: string
          last_chemical_audit?: string | null
          restaurant_id: string
          score_percentage: number
          status: string
          violations?: string[]
        }
        Update: {
          created_at?: string
          hygiene_grade?: string
          id?: string
          inspection_date?: string
          last_chemical_audit?: string | null
          restaurant_id?: string
          score_percentage?: number
          status?: string
          violations?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "health_inspections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_listings: {
        Row: {
          app_rating: number
          app_review_count: number
          created_at: string
          external_store_id: string
          id: string
          platform_name: string
          price_bucket: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          app_rating: number
          app_review_count?: number
          created_at?: string
          external_store_id: string
          id?: string
          platform_name: string
          price_bucket?: string
          restaurant_id: string
        }
        Update: {
          app_rating?: number
          app_review_count?: number
          created_at?: string
          external_store_id?: string
          id?: string
          platform_name?: string
          price_bucket?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_listings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          aggregate_hygiene_score: number | null
          city_id: number | null
          created_at: string
          display_name: string
          establishment_type: string
          fssai_license_number: string
          google_maps_rating: number | null
          google_place_id: string | null
          hotel_quality_tier: string | null
          id: string
          latitude: number
          longitude: number
          overall_google_rating: number | null
          registered_name: string
          street_address: string
          total_google_reviews: number | null
          tripadvisor_location_id: string | null
        }
        ComputedFields: never
        Insert: {
          aggregate_hygiene_score?: number | null
          city_id?: number | null
          created_at?: string
          display_name: string
          establishment_type?: string
          fssai_license_number: string
          google_maps_rating?: number | null
          google_place_id?: string | null
          hotel_quality_tier?: string | null
          id?: string
          latitude: number
          longitude: number
          overall_google_rating?: number | null
          registered_name: string
          street_address: string
          total_google_reviews?: number | null
          tripadvisor_location_id?: string | null
        }
        Update: {
          aggregate_hygiene_score?: number | null
          city_id?: number | null
          created_at?: string
          display_name?: string
          establishment_type?: string
          fssai_license_number?: string
          google_maps_rating?: number | null
          google_place_id?: string | null
          hotel_quality_tier?: string | null
          id?: string
          latitude?: number
          longitude?: number
          overall_google_rating?: number | null
          registered_name?: string
          street_address?: string
          total_google_reviews?: number | null
          tripadvisor_location_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      seed_dense_hotels: {
        Args: {
          base_lat: number
          base_lng: number
          hotel_count: number
          radius_deg?: number
          target_city_id: number
        }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
