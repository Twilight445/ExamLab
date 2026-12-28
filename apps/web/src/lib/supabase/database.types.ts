export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      exam_authorities: {
        Row: {
          code: string;
          name: string;
          published: boolean;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          name: string;
          published?: boolean;
        };
        Update: {
          code?: string;
          name?: string;
          published?: boolean;
        };
        Relationships: [];
      };
      exam_cycles: {
        Row: {
          exam_id: string;
          id: string;
          label: string;
        };
        ComputedFields: never;
        Insert: {
          exam_id: string;
          id?: string;
          label: string;
        };
        Update: {
          exam_id?: string;
          id?: string;
          label?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_cycles_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
        ];
      };
      exam_families: {
        Row: {
          aliases: string[];
          authority: string;
          category: string;
          development_only: boolean;
          id: string;
          name_en: string;
          name_or: string;
          published: boolean;
          slug: string;
          summary_en: string;
          summary_or: string;
        };
        ComputedFields: never;
        Insert: {
          aliases?: string[];
          authority: string;
          category: string;
          development_only?: boolean;
          id?: string;
          name_en: string;
          name_or: string;
          published?: boolean;
          slug: string;
          summary_en: string;
          summary_or: string;
        };
        Update: {
          aliases?: string[];
          authority?: string;
          category?: string;
          development_only?: boolean;
          id?: string;
          name_en?: string;
          name_or?: string;
          published?: boolean;
          slug?: string;
          summary_en?: string;
          summary_or?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_families_authority_fkey";
            columns: ["authority"];
            isOneToOne: false;
            referencedRelation: "exam_authorities";
            referencedColumns: ["code"];
          },
        ];
      };
      exam_patterns: {
        Row: {
          created_at: string;
          cycle_id: string;
          duration_seconds: number | null;
          id: string;
          languages: string[] | null;
          maximum_marks: number | null;
          question_count: number | null;
          revision: number;
          source_id: string | null;
          state: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          cycle_id: string;
          duration_seconds?: number | null;
          id?: string;
          languages?: string[] | null;
          maximum_marks?: number | null;
          question_count?: number | null;
          revision: number;
          source_id?: string | null;
          state?: string;
        };
        Update: {
          created_at?: string;
          cycle_id?: string;
          duration_seconds?: number | null;
          id?: string;
          languages?: string[] | null;
          maximum_marks?: number | null;
          question_count?: number | null;
          revision?: number;
          source_id?: string | null;
          state?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_patterns_cycle_id_fkey";
            columns: ["cycle_id"];
            isOneToOne: false;
            referencedRelation: "exam_cycles";
            referencedColumns: ["id"];
          },
        ];
      };
      exam_sections: {
        Row: {
          correct_marks: number;
          counts_for_merit: boolean;
          id: string;
          languages: string[] | null;
          pattern_id: string;
          penalty: number;
          position: number;
          qualifying: boolean;
          question_count: number;
          time_limit_seconds: number | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          correct_marks: number;
          counts_for_merit: boolean;
          id?: string;
          languages?: string[] | null;
          pattern_id: string;
          penalty?: number;
          position: number;
          qualifying: boolean;
          question_count: number;
          time_limit_seconds?: number | null;
          title: string;
        };
        Update: {
          correct_marks?: number;
          counts_for_merit?: boolean;
          id?: string;
          languages?: string[] | null;
          pattern_id?: string;
          penalty?: number;
          position?: number;
          qualifying?: boolean;
          question_count?: number;
          time_limit_seconds?: number | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_sections_pattern_id_fkey";
            columns: ["pattern_id"];
            isOneToOne: false;
            referencedRelation: "exam_patterns";
            referencedColumns: ["id"];
          },
        ];
      };
      exam_topics: {
        Row: {
          exam_id: string;
          topic_id: string;
        };
        ComputedFields: never;
        Insert: {
          exam_id: string;
          topic_id: string;
        };
        Update: {
          exam_id?: string;
          topic_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exam_topics_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exam_topics_topic_id_fkey";
            columns: ["topic_id"];
            isOneToOne: false;
            referencedRelation: "topics";
            referencedColumns: ["id"];
          },
        ];
      };
      exams: {
        Row: {
          family_id: string;
          id: string;
          published: boolean;
          slug: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          family_id: string;
          id?: string;
          published?: boolean;
          slug: string;
          title: string;
        };
        Update: {
          family_id?: string;
          id?: string;
          published?: boolean;
          slug?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exams_family_id_fkey";
            columns: ["family_id"];
            isOneToOne: false;
            referencedRelation: "exam_families";
            referencedColumns: ["id"];
          },
        ];
      };
      option_translations: {
        Row: {
          body: string;
          locale: string;
          position: number;
          version_id: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          locale: string;
          position: number;
          version_id: string;
        };
        Update: {
          body?: string;
          locale?: string;
          position?: number;
          version_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "option_translations_version_id_locale_fkey";
            columns: ["version_id", "locale"];
            isOneToOne: false;
            referencedRelation: "question_translations";
            referencedColumns: ["version_id", "locale"];
          },
          {
            foreignKeyName: "option_translations_version_id_position_fkey";
            columns: ["version_id", "position"];
            isOneToOne: false;
            referencedRelation: "question_options";
            referencedColumns: ["version_id", "position"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          full_name: string | null;
          id: string;
          locale: string;
          onboarding_completed_at: string | null;
          onboarding_step: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          full_name?: string | null;
          id: string;
          locale?: string;
          onboarding_completed_at?: string | null;
          onboarding_step?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          full_name?: string | null;
          id?: string;
          locale?: string;
          onboarding_completed_at?: string | null;
          onboarding_step?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      question_exams: {
        Row: {
          exam_id: string;
          version_id: string;
        };
        ComputedFields: never;
        Insert: {
          exam_id: string;
          version_id: string;
        };
        Update: {
          exam_id?: string;
          version_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_exams_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "question_exams_version_id_fkey";
            columns: ["version_id"];
            isOneToOne: false;
            referencedRelation: "question_versions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_options: {
        Row: {
          position: number;
          version_id: string;
        };
        ComputedFields: never;
        Insert: {
          position: number;
          version_id: string;
        };
        Update: {
          position?: number;
          version_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_options_version_id_fkey";
            columns: ["version_id"];
            isOneToOne: false;
            referencedRelation: "question_versions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_topics: {
        Row: {
          topic_id: string;
          version_id: string;
        };
        ComputedFields: never;
        Insert: {
          topic_id: string;
          version_id: string;
        };
        Update: {
          topic_id?: string;
          version_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_topics_topic_id_fkey";
            columns: ["topic_id"];
            isOneToOne: false;
            referencedRelation: "topics";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "question_topics_version_id_fkey";
            columns: ["version_id"];
            isOneToOne: false;
            referencedRelation: "question_versions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_translations: {
        Row: {
          locale: string;
          stem: string;
          version_id: string;
        };
        ComputedFields: never;
        Insert: {
          locale: string;
          stem: string;
          version_id: string;
        };
        Update: {
          locale?: string;
          stem?: string;
          version_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_translations_version_id_fkey";
            columns: ["version_id"];
            isOneToOne: false;
            referencedRelation: "question_versions";
            referencedColumns: ["id"];
          },
        ];
      };
      question_versions: {
        Row: {
          created_at: string;
          difficulty: string;
          exam_year: number | null;
          format: string;
          id: string;
          question_id: string;
          revision: number;
          shift: string | null;
          source_id: string | null;
          state: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          difficulty: string;
          exam_year?: number | null;
          format?: string;
          id?: string;
          question_id: string;
          revision: number;
          shift?: string | null;
          source_id?: string | null;
          state?: string;
        };
        Update: {
          created_at?: string;
          difficulty?: string;
          exam_year?: number | null;
          format?: string;
          id?: string;
          question_id?: string;
          revision?: number;
          shift?: string | null;
          source_id?: string | null;
          state?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_versions_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: false;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          created_at: string;
          id: string;
          provenance: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          provenance: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          provenance?: string;
        };
        Relationships: [];
      };
      section_topics: {
        Row: {
          section_id: string;
          topic_id: string;
        };
        ComputedFields: never;
        Insert: {
          section_id: string;
          topic_id: string;
        };
        Update: {
          section_id?: string;
          topic_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "section_topics_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "exam_sections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "section_topics_topic_id_fkey";
            columns: ["topic_id"];
            isOneToOne: false;
            referencedRelation: "topics";
            referencedColumns: ["id"];
          },
        ];
      };
      subjects: {
        Row: {
          id: string;
          slug: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          slug: string;
          title: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
        };
        Relationships: [];
      };
      topics: {
        Row: {
          id: string;
          parent_id: string | null;
          slug: string;
          subject_id: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          parent_id?: string | null;
          slug: string;
          subject_id: string;
          title: string;
        };
        Update: {
          id?: string;
          parent_id?: string | null;
          slug?: string;
          subject_id?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "topics_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "topics_subject_id_parent_id_fkey";
            columns: ["subject_id", "parent_id"];
            isOneToOne: false;
            referencedRelation: "topics";
            referencedColumns: ["subject_id", "id"];
          },
        ];
      };
      user_target_exams: {
        Row: {
          exam_id: string;
          selected_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          exam_id: string;
          selected_at?: string;
          user_id: string;
        };
        Update: {
          exam_id?: string;
          selected_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_target_exams_exam_id_fkey";
            columns: ["exam_id"];
            isOneToOne: false;
            referencedRelation: "exams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_target_exams_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      available_targets: {
        Args: Record<PropertyKey, never>;
        Returns: {
          family_en: string;
          family_or: string;
          id: string;
          title: string;
        }[];
      };
      create_practice_draft: {
        Args: {
          p_correct: number;
          p_difficulty: string;
          p_explanation?: string;
          p_locale: string;
          p_options: string[];
          p_provenance: string;
          p_stem: string;
          p_topic: string;
        };
        Returns: string;
      };
      ensure_profile: { Args: Record<PropertyKey, never>; Returns: undefined };
      my_roles: { Args: Record<PropertyKey, never>; Returns: string[] };
      practice_history: {
        Args: Record<PropertyKey, never>;
        Returns: {
          answers: Json;
          finished_at: string;
        }[];
      };
      practice_mock: {
        Args: {
          attempt?: string;
          choice?: number;
          flagged?: boolean;
          item?: number;
          op: string;
        };
        Returns: Json;
      };
      save_account: {
        Args: {
          p_action: string;
          p_display?: string;
          p_locale?: string;
          p_name?: string;
          p_targets?: string[];
        };
        Returns: undefined;
      };
      transition_question: {
        Args: { p_state: string; p_version: string };
        Returns: undefined;
      };
      translate_draft: {
        Args: {
          p_locale: string;
          p_options: string[];
          p_stem: string;
          p_version: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
