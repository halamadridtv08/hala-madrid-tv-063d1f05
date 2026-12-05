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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string | null
          coach_id: string | null
          created_at: string
          description: string | null
          id: string
          title: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          coach_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          title: string
          updated_at?: string
          year: string
        }
        Update: {
          category?: string | null
          coach_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          title?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean | null
          message: string
          read_at: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          read_at?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          read_at?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      admins: {
        Row: {
          created_at: string | null
          id: string
          requires_2fa: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          requires_2fa?: boolean | null
        }
        Update: {
          created_at?: string | null
          id?: string
          requires_2fa?: boolean | null
        }
        Relationships: []
      }
      announcement_bar: {
        Row: {
          background_color: string | null
          created_at: string
          cta_link: string | null
          cta_text: string | null
          emoji: string | null
          id: string
          is_active: boolean | null
          message: string
          text_color: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          background_color?: string | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean | null
          message?: string
          text_color?: string | null
          updated_at?: string
        }
        Update: {
          background_color?: string | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean | null
          message?: string
          text_color?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      article_ads: {
        Row: {
          aspect_ratio: string | null
          click_count: number | null
          created_at: string
          custom_height: number | null
          custom_width: number | null
          display_order: number | null
          end_date: string | null
          id: string
          image_url: string
          impression_count: number | null
          is_active: boolean | null
          link_url: string | null
          position: string | null
          start_date: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: string | null
          click_count?: number | null
          created_at?: string
          custom_height?: number | null
          custom_width?: number | null
          display_order?: number | null
          end_date?: string | null
          id?: string
          image_url: string
          impression_count?: number | null
          is_active?: boolean | null
          link_url?: string | null
          position?: string | null
          start_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          aspect_ratio?: string | null
          click_count?: number | null
          created_at?: string
          custom_height?: number | null
          custom_width?: number | null
          display_order?: number | null
          end_date?: string | null
          id?: string
          image_url?: string
          impression_count?: number | null
          is_active?: boolean | null
          link_url?: string | null
          position?: string | null
          start_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      article_click_events: {
        Row: {
          article_id: string
          created_at: string
          event_type: string
          id: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          event_type: string
          id?: string
          visitor_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          event_type?: string
          id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_click_events_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_comment_emails: {
        Row: {
          comment_id: string
          created_at: string
          id: string
          user_email: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          id?: string
          user_email: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          id?: string
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_comment_emails_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: true
            referencedRelation: "article_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_comment_emails_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: true
            referencedRelation: "article_comments_public"
            referencedColumns: ["id"]
          },
        ]
      }
      article_comments: {
        Row: {
          article_id: string
          content: string
          created_at: string | null
          flagged_reason: string | null
          id: string
          is_approved: boolean | null
          is_flagged: boolean
          is_published: boolean | null
          updated_at: string | null
          user_name: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          content: string
          created_at?: string | null
          flagged_reason?: string | null
          id?: string
          is_approved?: boolean | null
          is_flagged?: boolean
          is_published?: boolean | null
          updated_at?: string | null
          user_name: string
        }
        Update: {
          article_id?: string
          content?: string
          created_at?: string | null
          flagged_reason?: string | null
          id?: string
          is_approved?: boolean | null
          is_flagged?: boolean
          is_published?: boolean | null
          updated_at?: string | null
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_comments_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_images: {
        Row: {
          article_id: string
          created_at: string
          display_order: number | null
          id: string
          image_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          display_order?: number | null
          id?: string
          image_url: string
          updated_at?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          display_order?: number | null
          id?: string
          image_url?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_images_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_polls: {
        Row: {
          article_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          question: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          question: string
          updated_at?: string | null
        }
        Update: {
          article_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          question?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_polls_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_quizzes: {
        Row: {
          article_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          article_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_quizzes_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_tweets: {
        Row: {
          article_id: string
          created_at: string | null
          display_order: number | null
          id: string
          is_published: boolean | null
          tweet_html: string | null
          tweet_url: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_published?: boolean | null
          tweet_html?: string | null
          tweet_url: string
          updated_at?: string | null
        }
        Update: {
          article_id?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_published?: boolean | null
          tweet_html?: string | null
          tweet_url?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_tweets_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_view_history: {
        Row: {
          article_id: string
          created_at: string
          id: string
          user_id: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          id?: string
          user_id?: string | null
          visitor_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          id?: string
          user_id?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_view_history_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          author_id: string
          author_name: string | null
          auto_generated: boolean
          category: string
          content: string
          description: string
          featured: boolean | null
          focal_desktop_x: number
          focal_desktop_y: number
          focal_mobile_x: number
          focal_mobile_y: number
          id: string
          image_url: string | null
          is_published: boolean | null
          meta_description: string | null
          published_at: string | null
          read_time: string | null
          scheduled_at: string | null
          slug: string
          source_url: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          video_url: string | null
          view_count: number | null
          zoom_desktop: number
          zoom_mobile: number
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name?: string | null
          auto_generated?: boolean
          category: string
          content: string
          description: string
          featured?: boolean | null
          focal_desktop_x?: number
          focal_desktop_y?: number
          focal_mobile_x?: number
          focal_mobile_y?: number
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          meta_description?: string | null
          published_at?: string | null
          read_time?: string | null
          scheduled_at?: string | null
          slug: string
          source_url?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
          zoom_desktop?: number
          zoom_mobile?: number
        }
        Update: {
          author_id?: string
          author_name?: string | null
          auto_generated?: boolean
          category?: string
          content?: string
          description?: string
          featured?: boolean | null
          focal_desktop_x?: number
          focal_desktop_y?: number
          focal_mobile_x?: number
          focal_mobile_y?: number
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          meta_description?: string | null
          published_at?: string | null
          read_time?: string | null
          scheduled_at?: string | null
          slug?: string
          source_url?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          video_url?: string | null
          view_count?: number | null
          zoom_desktop?: number
          zoom_mobile?: number
        }
        Relationships: []
      }
      auto_article_items: {
        Row: {
          article_id: string | null
          created_at: string
          error: string | null
          id: string
          processed_at: string | null
          source_title: string | null
          source_url: string
          status: string
        }
        ComputedFields: never
        Insert: {
          article_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          processed_at?: string | null
          source_title?: string | null
          source_url: string
          status?: string
        }
        Update: {
          article_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          processed_at?: string | null
          source_title?: string | null
          source_url?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "auto_article_items_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      auto_article_settings: {
        Row: {
          default_category: string
          fixed_times: string[]
          id: number
          interval_minutes: number
          last_publish_at: string | null
          last_scrape_at: string | null
          lock_until: string | null
          max_articles_per_run: number
          paused_reason: string | null
          publish_mode: string
          scraping_enabled: boolean
          source_urls: string[]
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_category?: string
          fixed_times?: string[]
          id?: number
          interval_minutes?: number
          last_publish_at?: string | null
          last_scrape_at?: string | null
          lock_until?: string | null
          max_articles_per_run?: number
          paused_reason?: string | null
          publish_mode?: string
          scraping_enabled?: boolean
          source_urls?: string[]
          timezone?: string
          updated_at?: string
        }
        Update: {
          default_category?: string
          fixed_times?: string[]
          id?: number
          interval_minutes?: number
          last_publish_at?: string | null
          last_scrape_at?: string | null
          lock_until?: string | null
          max_articles_per_run?: number
          paused_reason?: string | null
          publish_mode?: string
          scraping_enabled?: boolean
          source_urls?: string[]
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      blocked_comment_words: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          word: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          word: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          word?: string
        }
        Relationships: []
      }
      blocked_email_domains: {
        Row: {
          created_at: string
          domain: string
          id: string
          is_active: boolean | null
          reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
          is_active?: boolean | null
          reason?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          is_active?: boolean | null
          reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      branding_settings: {
        Row: {
          accent_color: string | null
          created_at: string
          favicon_url: string | null
          id: string
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          site_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          created_at?: string
          favicon_url?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_name?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          created_at?: string
          favicon_url?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          site_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      coaches: {
        Row: {
          age: number | null
          at_club_since: string | null
          bio: string | null
          biography: string | null
          birth_date: string | null
          created_at: string
          experience_years: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          nationality: string | null
          profile_image_url: string | null
          role: string
          social_media: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          at_club_since?: string | null
          bio?: string | null
          biography?: string | null
          birth_date?: string | null
          created_at?: string
          experience_years?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          nationality?: string | null
          profile_image_url?: string | null
          role: string
          social_media?: Json | null
          updated_at?: string
        }
        Update: {
          age?: number | null
          at_club_since?: string | null
          bio?: string | null
          biography?: string | null
          birth_date?: string | null
          created_at?: string
          experience_years?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          nationality?: string | null
          profile_image_url?: string | null
          role?: string
          social_media?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      competition_aliases: {
        Row: {
          aliases: string[]
          canonical_name: string
          created_at: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          canonical_name: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          aliases?: string[]
          canonical_name?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      dream_teams: {
        Row: {
          created_at: string
          formation: string
          id: string
          likes_count: number | null
          players: NonNullable<Json>
          share_token: string | null
          team_name: string
          total_budget_used: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          formation?: string
          id?: string
          likes_count?: number | null
          players?: NonNullable<Json>
          share_token?: string | null
          team_name?: string
          total_budget_used?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          formation?: string
          id?: string
          likes_count?: number | null
          players?: NonNullable<Json>
          share_token?: string | null
          team_name?: string
          total_budget_used?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      explore_cards: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          icon: string
          id: string
          is_active: boolean | null
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon: string
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon?: string
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      flash_news: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author: string
          author_handle: string
          category: string
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          scheduled_at: string | null
          status: string | null
          updated_at: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author: string
          author_handle: string
          category: string
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          scheduled_at?: string | null
          status?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author?: string
          author_handle?: string
          category?: string
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          scheduled_at?: string | null
          status?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      flash_news_categories: {
        Row: {
          color: string
          created_at: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          color?: string
          created_at?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      flash_news_sources: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          handle: string
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          handle: string
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          handle?: string
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      flash_news_versions: {
        Row: {
          author: string
          author_handle: string
          category: string
          change_description: string | null
          content: string
          created_at: string | null
          flash_news_id: string
          id: string
          modified_by: string | null
          modified_by_email: string | null
          scheduled_at: string | null
          status: string | null
          verified: boolean | null
          version_number: number
        }
        ComputedFields: never
        Insert: {
          author: string
          author_handle: string
          category: string
          change_description?: string | null
          content: string
          created_at?: string | null
          flash_news_id: string
          id?: string
          modified_by?: string | null
          modified_by_email?: string | null
          scheduled_at?: string | null
          status?: string | null
          verified?: boolean | null
          version_number?: number
        }
        Update: {
          author?: string
          author_handle?: string
          category?: string
          change_description?: string | null
          content?: string
          created_at?: string | null
          flash_news_id?: string
          id?: string
          modified_by?: string | null
          modified_by_email?: string | null
          scheduled_at?: string | null
          status?: string | null
          verified?: boolean | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "flash_news_versions_flash_news_id_fkey"
            columns: ["flash_news_id"]
            isOneToOne: false
            referencedRelation: "flash_news"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flash_news_versions_flash_news_id_fkey"
            columns: ["flash_news_id"]
            isOneToOne: false
            referencedRelation: "published_flash_news"
            referencedColumns: ["id"]
          },
        ]
      }
      footer_links: {
        Row: {
          content: string | null
          created_at: string
          display_order: number | null
          icon: string | null
          id: string
          is_visible: boolean | null
          link_type: string
          section: string
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_visible?: boolean | null
          link_type?: string
          section?: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_visible?: boolean | null
          link_type?: string
          section?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      formation_templates: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          formation: string
          id: string
          is_default: boolean | null
          name: string
          positions: NonNullable<Json>
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          formation: string
          id?: string
          is_default?: boolean | null
          name: string
          positions: NonNullable<Json>
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          formation?: string
          id?: string
          is_default?: boolean | null
          name?: string
          positions?: NonNullable<Json>
          updated_at?: string | null
        }
        Relationships: []
      }
      integrations: {
        Row: {
          category: string
          config: Json | null
          created_at: string
          description: string | null
          documentation_url: string | null
          icon: string
          id: string
          integration_key: string
          is_enabled: boolean | null
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          config?: Json | null
          created_at?: string
          description?: string | null
          documentation_url?: string | null
          icon: string
          id?: string
          integration_key: string
          is_enabled?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          category?: string
          config?: Json | null
          created_at?: string
          description?: string | null
          documentation_url?: string | null
          icon?: string
          id?: string
          integration_key?: string
          is_enabled?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      kit_images: {
        Row: {
          created_at: string
          display_order: number | null
          id: string
          image_url: string
          is_primary: boolean | null
          kit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          id?: string
          image_url: string
          is_primary?: boolean | null
          kit_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          id?: string
          image_url?: string
          is_primary?: boolean | null
          kit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kit_images_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "kits"
            referencedColumns: ["id"]
          },
        ]
      }
      kits: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          image_url: string | null
          is_featured: boolean | null
          is_published: boolean | null
          price: number | null
          season: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          is_published?: boolean | null
          price?: number | null
          season?: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          is_published?: boolean | null
          price?: number | null
          season?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      laliga_standings: {
        Row: {
          drawn: number
          goal_difference: number
          goals_against: number
          goals_for: number
          id: string
          league_id: number
          lost: number
          played: number
          points: number
          rank: number
          season: number
          team_api_id: number
          team_logo: string | null
          team_name: string
          updated_at: string
          won: number
        }
        ComputedFields: never
        Insert: {
          drawn?: number
          goal_difference?: number
          goals_against?: number
          goals_for?: number
          id?: string
          league_id?: number
          lost?: number
          played?: number
          points?: number
          rank: number
          season: number
          team_api_id: number
          team_logo?: string | null
          team_name: string
          updated_at?: string
          won?: number
        }
        Update: {
          drawn?: number
          goal_difference?: number
          goals_against?: number
          goals_for?: number
          id?: string
          league_id?: number
          lost?: number
          played?: number
          points?: number
          rank?: number
          season?: number
          team_api_id?: number
          team_logo?: string | null
          team_name?: string
          updated_at?: string
          won?: number
        }
        Relationships: []
      }
      live_blog_comment_reports: {
        Row: {
          comment_id: string
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          reason: string
          reporter_identifier: string | null
          reporter_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reason: string
          reporter_identifier?: string | null
          reporter_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reason?: string
          reporter_identifier?: string | null
          reporter_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_blog_comment_reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "live_blog_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      live_blog_comments: {
        Row: {
          content: string
          created_at: string
          display_name: string
          entry_id: string | null
          id: string
          is_hidden: boolean
          is_pinned: boolean
          match_id: string
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          display_name: string
          entry_id?: string | null
          id?: string
          is_hidden?: boolean
          is_pinned?: boolean
          match_id: string
          parent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          display_name?: string
          entry_id?: string | null
          id?: string
          is_hidden?: boolean
          is_pinned?: boolean
          match_id?: string
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_blog_comments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "live_blog_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_blog_comments_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_blog_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "live_blog_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      live_blog_entries: {
        Row: {
          assist_player_id: string | null
          author_id: string | null
          card_reason: string | null
          card_type: string | null
          content: string
          created_at: string
          entry_type: string
          id: string
          image_url: string | null
          is_important: boolean | null
          match_id: string
          minute: number | null
          player_id: string | null
          substituted_player_id: string | null
          team_side: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assist_player_id?: string | null
          author_id?: string | null
          card_reason?: string | null
          card_type?: string | null
          content: string
          created_at?: string
          entry_type?: string
          id?: string
          image_url?: string | null
          is_important?: boolean | null
          match_id: string
          minute?: number | null
          player_id?: string | null
          substituted_player_id?: string | null
          team_side?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          assist_player_id?: string | null
          author_id?: string | null
          card_reason?: string | null
          card_type?: string | null
          content?: string
          created_at?: string
          entry_type?: string
          id?: string
          image_url?: string | null
          is_important?: boolean | null
          match_id?: string
          minute?: number | null
          player_id?: string | null
          substituted_player_id?: string | null
          team_side?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_blog_entries_assist_player_id_fkey"
            columns: ["assist_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_blog_entries_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_blog_entries_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_blog_entries_substituted_player_id_fkey"
            columns: ["substituted_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      live_blog_moderation_logs: {
        Row: {
          action: string
          comment_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          match_id: string | null
          moderator_email: string | null
          moderator_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          comment_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          match_id?: string | null
          moderator_email?: string | null
          moderator_id?: string
        }
        Update: {
          action?: string
          comment_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          match_id?: string | null
          moderator_email?: string | null
          moderator_id?: string
        }
        Relationships: []
      }
      live_blog_reactions: {
        Row: {
          created_at: string
          emoji: string
          entry_id: string
          id: string
          user_identifier: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          entry_id: string
          id?: string
          user_identifier: string
        }
        Update: {
          created_at?: string
          emoji?: string
          entry_id?: string
          id?: string
          user_identifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_blog_reactions_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "live_blog_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      live_chat_messages: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          is_hidden: boolean
          message: string
          room_key: string
          user_id: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          is_hidden?: boolean
          message: string
          room_key?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          is_hidden?: boolean
          message?: string
          room_key?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: []
      }
      live_match_bar_settings: {
        Row: {
          active_match_id: string | null
          background_image_url: string | null
          created_at: string | null
          custom_cta_link: string | null
          custom_cta_text: string | null
          custom_message: string | null
          id: string
          is_forced_active: boolean | null
          promo_image_url: string | null
          promo_link: string | null
          show_scores: boolean | null
          show_timer: boolean | null
          theme_color: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active_match_id?: string | null
          background_image_url?: string | null
          created_at?: string | null
          custom_cta_link?: string | null
          custom_cta_text?: string | null
          custom_message?: string | null
          id?: string
          is_forced_active?: boolean | null
          promo_image_url?: string | null
          promo_link?: string | null
          show_scores?: boolean | null
          show_timer?: boolean | null
          theme_color?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          active_match_id?: string | null
          background_image_url?: string | null
          created_at?: string | null
          custom_cta_link?: string | null
          custom_cta_text?: string | null
          custom_message?: string | null
          id?: string
          is_forced_active?: boolean | null
          promo_image_url?: string | null
          promo_link?: string | null
          show_scores?: boolean | null
          show_timer?: boolean | null
          theme_color?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_match_bar_settings_active_match_id_fkey"
            columns: ["active_match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempted_at: string
          country: string | null
          device_fingerprint: string | null
          email: string
          failed_reason: string | null
          id: string
          ip_address: string | null
          success: boolean | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          country?: string | null
          device_fingerprint?: string | null
          email: string
          failed_reason?: string | null
          id?: string
          ip_address?: string | null
          success?: boolean | null
          user_agent?: string | null
        }
        Update: {
          attempted_at?: string
          country?: string | null
          device_fingerprint?: string | null
          email?: string
          failed_reason?: string | null
          id?: string
          ip_address?: string | null
          success?: boolean | null
          user_agent?: string | null
        }
        Relationships: []
      }
      match_absent_players: {
        Row: {
          created_at: string | null
          id: string
          match_id: string
          opposing_player_id: string | null
          player_id: string | null
          player_name: string
          reason: string
          return_date: string | null
          team_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          match_id: string
          opposing_player_id?: string | null
          player_id?: string | null
          player_name: string
          reason: string
          return_date?: string | null
          team_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          match_id?: string
          opposing_player_id?: string | null
          player_id?: string | null
          player_name?: string
          reason?: string
          return_date?: string | null
          team_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_absent_players_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_absent_players_opposing_player_id_fkey"
            columns: ["opposing_player_id"]
            isOneToOne: false
            referencedRelation: "opposing_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_absent_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      match_automation_settings: {
        Row: {
          api_fixture_id: number | null
          auto_live_blog: boolean | null
          auto_score: boolean | null
          auto_timer: boolean | null
          automation_enabled: boolean | null
          created_at: string | null
          events_synced: Json | null
          id: string
          last_api_sync: string | null
          last_known_period: string | null
          last_known_status: string | null
          last_scraper_sync: string | null
          match_id: string
          scraper_url: string | null
          sync_errors: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_fixture_id?: number | null
          auto_live_blog?: boolean | null
          auto_score?: boolean | null
          auto_timer?: boolean | null
          automation_enabled?: boolean | null
          created_at?: string | null
          events_synced?: Json | null
          id?: string
          last_api_sync?: string | null
          last_known_period?: string | null
          last_known_status?: string | null
          last_scraper_sync?: string | null
          match_id: string
          scraper_url?: string | null
          sync_errors?: Json | null
          updated_at?: string | null
        }
        Update: {
          api_fixture_id?: number | null
          auto_live_blog?: boolean | null
          auto_score?: boolean | null
          auto_timer?: boolean | null
          automation_enabled?: boolean | null
          created_at?: string | null
          events_synced?: Json | null
          id?: string
          last_api_sync?: string | null
          last_known_period?: string | null
          last_known_status?: string | null
          last_scraper_sync?: string | null
          match_id?: string
          scraper_url?: string | null
          sync_errors?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_automation_settings_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_formation_players: {
        Row: {
          created_at: string
          formation_id: string
          id: string
          is_starter: boolean
          jersey_number: number | null
          opposing_player_id: string | null
          player_id: string | null
          player_image_url: string | null
          player_name: string
          player_position: string
          player_rating: number | null
          position_x: number
          position_y: number
          substitution_minute: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          formation_id: string
          id?: string
          is_starter?: boolean
          jersey_number?: number | null
          opposing_player_id?: string | null
          player_id?: string | null
          player_image_url?: string | null
          player_name: string
          player_position: string
          player_rating?: number | null
          position_x?: number
          position_y?: number
          substitution_minute?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          formation_id?: string
          id?: string
          is_starter?: boolean
          jersey_number?: number | null
          opposing_player_id?: string | null
          player_id?: string | null
          player_image_url?: string | null
          player_name?: string
          player_position?: string
          player_rating?: number | null
          position_x?: number
          position_y?: number
          substitution_minute?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_formation_players_formation_id_fkey"
            columns: ["formation_id"]
            isOneToOne: false
            referencedRelation: "match_formations"
            referencedColumns: ["id"]
          },
        ]
      }
      match_formations: {
        Row: {
          created_at: string
          formation: string
          id: string
          match_id: string
          team_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          formation?: string
          id?: string
          match_id: string
          team_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          formation?: string
          id?: string
          match_id?: string
          team_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      match_import_history: {
        Row: {
          created_at: string
          id: string
          imported_at: string
          imported_by: string
          json_data: NonNullable<Json>
          match_id: string
          players_updated: number | null
          previous_match_data: NonNullable<Json>
          previous_stats_data: Json | null
          stats_summary: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          imported_at?: string
          imported_by: string
          json_data: NonNullable<Json>
          match_id: string
          players_updated?: number | null
          previous_match_data: NonNullable<Json>
          previous_stats_data?: Json | null
          stats_summary?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          imported_at?: string
          imported_by?: string
          json_data?: NonNullable<Json>
          match_id?: string
          players_updated?: number | null
          previous_match_data?: NonNullable<Json>
          previous_stats_data?: Json | null
          stats_summary?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "match_import_history_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_lineups: {
        Row: {
          created_at: string
          id: string
          match_id: string
          opposing_team_formation: string | null
          opposing_team_id: string
          real_madrid_formation: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          match_id: string
          opposing_team_formation?: string | null
          opposing_team_id: string
          real_madrid_formation?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          match_id?: string
          opposing_team_formation?: string | null
          opposing_team_id?: string
          real_madrid_formation?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_lineups_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_lineups_opposing_team_id_fkey"
            columns: ["opposing_team_id"]
            isOneToOne: false
            referencedRelation: "opposing_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      match_predictions: {
        Row: {
          away_score_prediction: number
          created_at: string | null
          home_score_prediction: number
          id: string
          match_id: string
          points_earned: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          away_score_prediction?: number
          created_at?: string | null
          home_score_prediction?: number
          id?: string
          match_id: string
          points_earned?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          away_score_prediction?: number
          created_at?: string | null
          home_score_prediction?: number
          id?: string
          match_id?: string
          points_earned?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_predictions_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_probable_lineups: {
        Row: {
          created_at: string | null
          id: string
          is_starter: boolean | null
          jersey_number: number | null
          match_id: string
          opposing_player_id: string | null
          player_id: string | null
          player_name: string
          position: string
          team_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_starter?: boolean | null
          jersey_number?: number | null
          match_id: string
          opposing_player_id?: string | null
          player_id?: string | null
          player_name: string
          position: string
          team_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_starter?: boolean | null
          jersey_number?: number | null
          match_id?: string
          opposing_player_id?: string | null
          player_id?: string | null
          player_name?: string
          position?: string
          team_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_probable_lineups_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_probable_lineups_opposing_player_id_fkey"
            columns: ["opposing_player_id"]
            isOneToOne: false
            referencedRelation: "opposing_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_probable_lineups_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      match_timer_settings: {
        Row: {
          created_at: string | null
          current_half: number | null
          first_half_extra_time: number | null
          half_started_at: string | null
          id: string
          is_extra_time: boolean | null
          is_paused: boolean | null
          is_timer_running: boolean | null
          match_id: string | null
          paused_at_minute: number | null
          second_half_extra_time: number | null
          timer_started_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_half?: number | null
          first_half_extra_time?: number | null
          half_started_at?: string | null
          id?: string
          is_extra_time?: boolean | null
          is_paused?: boolean | null
          is_timer_running?: boolean | null
          match_id?: string | null
          paused_at_minute?: number | null
          second_half_extra_time?: number | null
          timer_started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_half?: number | null
          first_half_extra_time?: number | null
          half_started_at?: string | null
          id?: string
          is_extra_time?: boolean | null
          is_paused?: boolean | null
          is_timer_running?: boolean | null
          match_id?: string | null
          paused_at_minute?: number | null
          second_half_extra_time?: number | null
          timer_started_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_timer_settings_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team: string
          away_team_logo: string | null
          competition: string | null
          created_at: string
          home_score: number | null
          home_team: string
          home_team_logo: string | null
          id: string
          match_date: string
          match_details: Json | null
          opposing_team_id: string | null
          status: string | null
          updated_at: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          away_score?: number | null
          away_team: string
          away_team_logo?: string | null
          competition?: string | null
          created_at?: string
          home_score?: number | null
          home_team: string
          home_team_logo?: string | null
          id?: string
          match_date: string
          match_details?: Json | null
          opposing_team_id?: string | null
          status?: string | null
          updated_at?: string
          venue?: string | null
        }
        Update: {
          away_score?: number | null
          away_team?: string
          away_team_logo?: string | null
          competition?: string | null
          created_at?: string
          home_score?: number | null
          home_team?: string
          home_team_logo?: string | null
          id?: string
          match_date?: string
          match_details?: Json | null
          opposing_team_id?: string | null
          status?: string | null
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_opposing_team_id_fkey"
            columns: ["opposing_team_id"]
            isOneToOne: false
            referencedRelation: "opposing_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      media_items: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          entity_id: string
          entity_type: string
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          media_type: string
          media_url: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          entity_id: string
          entity_type: string
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          media_type: string
          media_url: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          media_type?: string
          media_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      moderator_actions: {
        Row: {
          action_type: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_title: string | null
          entity_type: string
          id: string
          moderator_id: string
          notification_sent: boolean | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type: string
          id?: string
          moderator_id: string
          notification_sent?: boolean | null
        }
        Update: {
          action_type?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type?: string
          id?: string
          moderator_id?: string
          notification_sent?: boolean | null
        }
        Relationships: []
      }
      n8n_config: {
        Row: {
          created_at: string
          id: string
          is_enabled: boolean
          last_sync: string | null
          updated_at: string
          webhook_secret: string
          webhook_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_sync?: string | null
          updated_at?: string
          webhook_secret?: string
          webhook_url?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_sync?: string | null
          updated_at?: string
          webhook_secret?: string
          webhook_url?: string
        }
        Relationships: []
      }
      n8n_webhook_logs: {
        Row: {
          action: string
          created_at: string
          duration_ms: number | null
          error_message: string | null
          id: string
          request_payload: Json | null
          response_payload: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          request_payload?: Json | null
          response_payload?: Json | null
          status?: string
        }
        Update: {
          action?: string
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          id?: string
          request_payload?: Json | null
          response_payload?: Json | null
          status?: string
        }
        Relationships: []
      }
      navigation_links: {
        Row: {
          created_at: string
          display_order: number | null
          icon: string | null
          id: string
          is_visible: boolean | null
          label: string
          location: string | null
          parent_id: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_visible?: boolean | null
          label: string
          location?: string | null
          parent_id?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_visible?: boolean | null
          label?: string
          location?: string | null
          parent_id?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "navigation_links_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "navigation_links"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          confirmation_token: string | null
          confirmed_at: string | null
          email: string
          id: string
          is_active: boolean | null
          is_confirmed: boolean | null
          name: string | null
          subscribed_at: string
          subscription_type: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          confirmation_token?: string | null
          confirmed_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          is_confirmed?: boolean | null
          name?: string | null
          subscribed_at?: string
          subscription_type?: string
          unsubscribed_at?: string | null
        }
        Update: {
          confirmation_token?: string | null
          confirmed_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          is_confirmed?: boolean | null
          name?: string | null
          subscribed_at?: string
          subscription_type?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      opposing_players: {
        Row: {
          created_at: string
          formation_image_url: string | null
          id: string
          is_starter: boolean | null
          jersey_number: number | null
          name: string
          photo_url: string | null
          position: string
          team_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          formation_image_url?: string | null
          id?: string
          is_starter?: boolean | null
          jersey_number?: number | null
          name: string
          photo_url?: string | null
          position: string
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          formation_image_url?: string | null
          id?: string
          is_starter?: boolean | null
          jersey_number?: number | null
          name?: string
          photo_url?: string | null
          position?: string
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "opposing_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "opposing_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      opposing_teams: {
        Row: {
          created_at: string
          id: string
          is_own_team: boolean
          logo_url: string | null
          name: string
          short_name: string | null
          stadium: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_own_team?: boolean
          logo_url?: string | null
          name: string
          short_name?: string | null
          stadium?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_own_team?: boolean
          logo_url?: string | null
          name?: string
          short_name?: string | null
          stadium?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          browser: string | null
          country: string | null
          created_at: string
          device_type: string | null
          id: string
          page_path: string
          page_title: string | null
          referrer: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          id?: string
          page_path: string
          page_title?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id: string
        }
        Update: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          id?: string
          page_path?: string
          page_title?: string | null
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          created_at: string
          display_order: number | null
          id: string
          is_active: boolean | null
          logo_url: string
          name: string
          tier: string
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          logo_url: string
          name: string
          tier?: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          logo_url?: string
          name?: string
          tier?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      photos: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string
          is_published: boolean | null
          photographer: string | null
          published_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url: string
          is_published?: boolean | null
          photographer?: string | null
          published_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string
          is_published?: boolean | null
          photographer?: string | null
          published_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      player_alert_thresholds: {
        Row: {
          alert_message: string
          created_at: string
          id: string
          is_active: boolean | null
          stat_type: string
          threshold_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_message: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          stat_type: string
          threshold_value: number
          updated_at?: string
        }
        Update: {
          alert_message?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          stat_type?: string
          threshold_value?: number
          updated_at?: string
        }
        Relationships: []
      }
      player_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          alert_message: string
          current_value: number
          id: string
          is_acknowledged: boolean | null
          player_id: string
          stat_type: string
          threshold_value: number
          triggered_at: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          alert_message: string
          current_value: number
          id?: string
          is_acknowledged?: boolean | null
          player_id: string
          stat_type: string
          threshold_value: number
          triggered_at?: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          alert_message?: string
          current_value?: number
          id?: string
          is_acknowledged?: boolean | null
          player_id?: string
          stat_type?: string
          threshold_value?: number
          triggered_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_alerts_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_objectives: {
        Row: {
          achieved_at: string | null
          competition: string | null
          created_at: string
          created_by: string | null
          current_value: number | null
          deadline: string | null
          description: string | null
          id: string
          is_achieved: boolean | null
          objective_type: string
          player_id: string
          season: string
          target_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          achieved_at?: string | null
          competition?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          deadline?: string | null
          description?: string | null
          id?: string
          is_achieved?: boolean | null
          objective_type: string
          player_id: string
          season: string
          target_value: number
          updated_at?: string
        }
        Update: {
          achieved_at?: string | null
          competition?: string | null
          created_at?: string
          created_by?: string | null
          current_value?: number | null
          deadline?: string | null
          description?: string | null
          id?: string
          is_achieved?: boolean | null
          objective_type?: string
          player_id?: string
          season?: string
          target_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_objectives_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_stats: {
        Row: {
          assists: number | null
          clean_sheets: number | null
          created_at: string
          goals: number | null
          goals_conceded: number | null
          id: string
          interceptions: number | null
          match_id: string | null
          minutes_played: number | null
          pass_accuracy: number | null
          passes_completed: number | null
          player_id: string
          red_cards: number | null
          saves: number | null
          tackles: number | null
          updated_at: string
          yellow_cards: number | null
        }
        ComputedFields: never
        Insert: {
          assists?: number | null
          clean_sheets?: number | null
          created_at?: string
          goals?: number | null
          goals_conceded?: number | null
          id?: string
          interceptions?: number | null
          match_id?: string | null
          minutes_played?: number | null
          pass_accuracy?: number | null
          passes_completed?: number | null
          player_id: string
          red_cards?: number | null
          saves?: number | null
          tackles?: number | null
          updated_at?: string
          yellow_cards?: number | null
        }
        Update: {
          assists?: number | null
          clean_sheets?: number | null
          created_at?: string
          goals?: number | null
          goals_conceded?: number | null
          id?: string
          interceptions?: number | null
          match_id?: string | null
          minutes_played?: number | null
          pass_accuracy?: number | null
          passes_completed?: number | null
          player_id?: string
          red_cards?: number | null
          saves?: number | null
          tackles?: number | null
          updated_at?: string
          yellow_cards?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "player_stats_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_stats_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          age: number | null
          bio: string | null
          biography: string | null
          celebration_image_url: string | null
          created_at: string
          "Date de naissance": string | null
          display_order: number | null
          formation_image_url: string | null
          height: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          jersey_number: number | null
          market_value: number | null
          name: string
          nationality: string | null
          position: string
          position_group_order: number | null
          profile_image_url: string | null
          social_media: Json | null
          squad_type: string
          stats: Json | null
          updated_at: string
          weight: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          bio?: string | null
          biography?: string | null
          celebration_image_url?: string | null
          created_at?: string
          "Date de naissance"?: string | null
          display_order?: number | null
          formation_image_url?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          jersey_number?: number | null
          market_value?: number | null
          name: string
          nationality?: string | null
          position: string
          position_group_order?: number | null
          profile_image_url?: string | null
          social_media?: Json | null
          squad_type?: string
          stats?: Json | null
          updated_at?: string
          weight?: string | null
        }
        Update: {
          age?: number | null
          bio?: string | null
          biography?: string | null
          celebration_image_url?: string | null
          created_at?: string
          "Date de naissance"?: string | null
          display_order?: number | null
          formation_image_url?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          jersey_number?: number | null
          market_value?: number | null
          name?: string
          nationality?: string | null
          position?: string
          position_group_order?: number | null
          profile_image_url?: string | null
          social_media?: Json | null
          squad_type?: string
          stats?: Json | null
          updated_at?: string
          weight?: string | null
        }
        Relationships: []
      }
      poll_options: {
        Row: {
          created_at: string | null
          id: string
          option_text: string
          poll_id: string
          vote_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          option_text: string
          poll_id: string
          vote_count?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          option_text?: string
          poll_id?: string
          vote_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "article_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string | null
          id: string
          option_id: string
          poll_id: string
          user_identifier: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          option_id: string
          poll_id: string
          user_identifier: string
        }
        Update: {
          created_at?: string | null
          id?: string
          option_id?: string
          poll_id?: string
          user_identifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "article_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_leaderboard: {
        Row: {
          best_streak: number | null
          correct_outcomes: number | null
          correct_scores: number | null
          created_at: string | null
          current_streak: number | null
          display_name: string | null
          id: string
          total_points: number | null
          total_predictions: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          created_at?: string | null
          current_streak?: number | null
          display_name?: string | null
          id?: string
          total_points?: number | null
          total_predictions?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          created_at?: string | null
          current_streak?: number | null
          display_name?: string | null
          id?: string
          total_points?: number | null
          total_predictions?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      press_conferences: {
        Row: {
          category: string | null
          conference_date: string
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_published: boolean | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          conference_date: string
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          category?: string | null
          conference_date?: string
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          correct_answer: string
          created_at: string | null
          display_order: number | null
          id: string
          question: string
          quiz_id: string
          wrong_answers: string[]
        }
        ComputedFields: never
        Insert: {
          correct_answer: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          question: string
          quiz_id: string
          wrong_answers: string[]
        }
        Update: {
          correct_answer?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          question?: string
          quiz_id?: string
          wrong_answers?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "article_quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          action: string
          attempts: number | null
          blocked_until: string | null
          first_attempt_at: string | null
          id: string
          identifier: string
          last_attempt_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          attempts?: number | null
          blocked_until?: string | null
          first_attempt_at?: string | null
          id?: string
          identifier: string
          last_attempt_at?: string | null
        }
        Update: {
          action?: string
          attempts?: number | null
          blocked_until?: string | null
          first_attempt_at?: string | null
          id?: string
          identifier?: string
          last_attempt_at?: string | null
        }
        Relationships: []
      }
      season_coaches_archive: {
        Row: {
          age: number | null
          archived_at: string
          bio: string | null
          experience_years: number | null
          id: string
          image_url: string | null
          name: string | null
          nationality: string | null
          original_id: string | null
          role: string | null
          season: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          archived_at?: string
          bio?: string | null
          experience_years?: number | null
          id?: string
          image_url?: string | null
          name?: string | null
          nationality?: string | null
          original_id?: string | null
          role?: string | null
          season: string
        }
        Update: {
          age?: number | null
          archived_at?: string
          bio?: string | null
          experience_years?: number | null
          id?: string
          image_url?: string | null
          name?: string | null
          nationality?: string | null
          original_id?: string | null
          role?: string | null
          season?: string
        }
        Relationships: []
      }
      season_kits_archive: {
        Row: {
          archived_at: string
          description: string | null
          id: string
          image_url: string | null
          original_id: string | null
          price: number | null
          season: string
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          original_id?: string | null
          price?: number | null
          season: string
          title?: string | null
          type?: string | null
        }
        Update: {
          archived_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          original_id?: string | null
          price?: number | null
          season?: string
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      season_live_blog_archive: {
        Row: {
          archived_at: string | null
          content: string | null
          entry_type: string | null
          id: string
          image_url: string | null
          is_important: boolean | null
          match_id: string | null
          minute: number | null
          original_id: string | null
          player_id: string | null
          season: string
          team_side: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          content?: string | null
          entry_type?: string | null
          id?: string
          image_url?: string | null
          is_important?: boolean | null
          match_id?: string | null
          minute?: number | null
          original_id?: string | null
          player_id?: string | null
          season: string
          team_side?: string | null
          title?: string | null
        }
        Update: {
          archived_at?: string | null
          content?: string | null
          entry_type?: string | null
          id?: string
          image_url?: string | null
          is_important?: boolean | null
          match_id?: string | null
          minute?: number | null
          original_id?: string | null
          player_id?: string | null
          season?: string
          team_side?: string | null
          title?: string | null
        }
        Relationships: []
      }
      season_match_absent_players_archive: {
        Row: {
          archived_at: string
          id: string
          match_id: string | null
          original_id: string | null
          player_id: string | null
          player_name: string | null
          reason: string | null
          return_date: string | null
          season: string
          team_type: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          id?: string
          match_id?: string | null
          original_id?: string | null
          player_id?: string | null
          player_name?: string | null
          reason?: string | null
          return_date?: string | null
          season: string
          team_type?: string | null
        }
        Update: {
          archived_at?: string
          id?: string
          match_id?: string | null
          original_id?: string | null
          player_id?: string | null
          player_name?: string | null
          reason?: string | null
          return_date?: string | null
          season?: string
          team_type?: string | null
        }
        Relationships: []
      }
      season_matches_archive: {
        Row: {
          archived_at: string | null
          away_score: number | null
          away_team: string | null
          away_team_logo: string | null
          competition: string | null
          home_score: number | null
          home_team: string | null
          home_team_logo: string | null
          id: string
          match_date: string | null
          match_details: Json | null
          original_id: string | null
          season: string
          status: string | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          away_score?: number | null
          away_team?: string | null
          away_team_logo?: string | null
          competition?: string | null
          home_score?: number | null
          home_team?: string | null
          home_team_logo?: string | null
          id?: string
          match_date?: string | null
          match_details?: Json | null
          original_id?: string | null
          season: string
          status?: string | null
          venue?: string | null
        }
        Update: {
          archived_at?: string | null
          away_score?: number | null
          away_team?: string | null
          away_team_logo?: string | null
          competition?: string | null
          home_score?: number | null
          home_team?: string | null
          home_team_logo?: string | null
          id?: string
          match_date?: string | null
          match_details?: Json | null
          original_id?: string | null
          season?: string
          status?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      season_player_stats_archive: {
        Row: {
          archived_at: string | null
          assists: number | null
          clean_sheets: number | null
          goals: number | null
          goals_conceded: number | null
          id: string
          interceptions: number | null
          match_id: string | null
          minutes_played: number | null
          original_id: string | null
          pass_accuracy: number | null
          passes_completed: number | null
          player_id: string | null
          rating: number | null
          red_cards: number | null
          saves: number | null
          season: string
          tackles: number | null
          yellow_cards: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          assists?: number | null
          clean_sheets?: number | null
          goals?: number | null
          goals_conceded?: number | null
          id?: string
          interceptions?: number | null
          match_id?: string | null
          minutes_played?: number | null
          original_id?: string | null
          pass_accuracy?: number | null
          passes_completed?: number | null
          player_id?: string | null
          rating?: number | null
          red_cards?: number | null
          saves?: number | null
          season: string
          tackles?: number | null
          yellow_cards?: number | null
        }
        Update: {
          archived_at?: string | null
          assists?: number | null
          clean_sheets?: number | null
          goals?: number | null
          goals_conceded?: number | null
          id?: string
          interceptions?: number | null
          match_id?: string | null
          minutes_played?: number | null
          original_id?: string | null
          pass_accuracy?: number | null
          passes_completed?: number | null
          player_id?: string | null
          rating?: number | null
          red_cards?: number | null
          saves?: number | null
          season?: string
          tackles?: number | null
          yellow_cards?: number | null
        }
        Relationships: []
      }
      season_predictions_archive: {
        Row: {
          archived_at: string | null
          best_streak: number | null
          correct_outcomes: number | null
          correct_scores: number | null
          current_streak: number | null
          id: string
          season: string
          total_points: number | null
          total_predictions: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          current_streak?: number | null
          id?: string
          season: string
          total_points?: number | null
          total_predictions?: number | null
          user_id?: string | null
        }
        Update: {
          archived_at?: string | null
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          current_streak?: number | null
          id?: string
          season?: string
          total_points?: number | null
          total_predictions?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      season_press_conferences_archive: {
        Row: {
          archived_at: string
          category: string | null
          conference_date: string | null
          description: string | null
          duration: string | null
          id: string
          original_id: string | null
          season: string
          thumbnail_url: string | null
          title: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          category?: string | null
          conference_date?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          original_id?: string | null
          season: string
          thumbnail_url?: string | null
          title?: string | null
          video_url?: string | null
        }
        Update: {
          archived_at?: string
          category?: string | null
          conference_date?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          original_id?: string | null
          season?: string
          thumbnail_url?: string | null
          title?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      season_statistics: {
        Row: {
          clean_sheets: number | null
          competition: string | null
          created_at: string
          goals_conceded: number | null
          goals_scored: number | null
          id: string
          matches_drawn: number | null
          matches_lost: number | null
          matches_won: number | null
          season: string
          top_assister_id: string | null
          top_scorer_id: string | null
          total_matches: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          clean_sheets?: number | null
          competition?: string | null
          created_at?: string
          goals_conceded?: number | null
          goals_scored?: number | null
          id?: string
          matches_drawn?: number | null
          matches_lost?: number | null
          matches_won?: number | null
          season: string
          top_assister_id?: string | null
          top_scorer_id?: string | null
          total_matches?: number | null
          updated_at?: string
        }
        Update: {
          clean_sheets?: number | null
          competition?: string | null
          created_at?: string
          goals_conceded?: number | null
          goals_scored?: number | null
          id?: string
          matches_drawn?: number | null
          matches_lost?: number | null
          matches_won?: number | null
          season?: string
          top_assister_id?: string | null
          top_scorer_id?: string | null
          total_matches?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_statistics_top_assister_id_fkey"
            columns: ["top_assister_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "season_statistics_top_scorer_id_fkey"
            columns: ["top_scorer_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      season_training_sessions_archive: {
        Row: {
          archived_at: string
          category: string | null
          description: string | null
          duration: string | null
          id: string
          original_id: string | null
          season: string
          thumbnail_url: string | null
          title: string | null
          training_date: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          category?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          original_id?: string | null
          season: string
          thumbnail_url?: string | null
          title?: string | null
          training_date?: string | null
          video_url?: string | null
        }
        Update: {
          archived_at?: string
          category?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          original_id?: string | null
          season?: string
          thumbnail_url?: string | null
          title?: string | null
          training_date?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      season_transfers_archive: {
        Row: {
          archived_at: string
          description: string | null
          from_team: string | null
          from_team_logo: string | null
          id: string
          is_official: boolean | null
          original_id: string | null
          player_id: string | null
          player_image: string | null
          player_name: string | null
          return_date: string | null
          season: string
          to_team: string | null
          to_team_logo: string | null
          transfer_date: string | null
          transfer_fee: string | null
          transfer_type: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string
          description?: string | null
          from_team?: string | null
          from_team_logo?: string | null
          id?: string
          is_official?: boolean | null
          original_id?: string | null
          player_id?: string | null
          player_image?: string | null
          player_name?: string | null
          return_date?: string | null
          season: string
          to_team?: string | null
          to_team_logo?: string | null
          transfer_date?: string | null
          transfer_fee?: string | null
          transfer_type?: string | null
        }
        Update: {
          archived_at?: string
          description?: string | null
          from_team?: string | null
          from_team_logo?: string | null
          id?: string
          is_official?: boolean | null
          original_id?: string | null
          player_id?: string | null
          player_image?: string | null
          player_name?: string | null
          return_date?: string | null
          season?: string
          to_team?: string | null
          to_team_logo?: string | null
          transfer_date?: string | null
          transfer_fee?: string | null
          transfer_type?: string | null
        }
        Relationships: []
      }
      secure_totp_secrets: {
        Row: {
          backup_codes: string[] | null
          backup_codes_encrypted: string[] | null
          created_at: string | null
          encrypted_secret: string
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backup_codes?: string[] | null
          backup_codes_encrypted?: string[] | null
          created_at?: string | null
          encrypted_secret: string
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          backup_codes?: string[] | null
          backup_codes_encrypted?: string[] | null
          created_at?: string | null
          encrypted_secret?: string
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      shop_cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          updated_at: string
          user_id: string
          variant: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          updated_at?: string
          user_id: string
          variant?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
          user_id?: string
          variant?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "shop_products"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_discount_codes: {
        Row: {
          code: string
          created_at: string
          current_uses: number | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_order: number | null
          type: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order?: number | null
          type?: string
          updated_at?: string
          value?: number
        }
        Update: {
          code?: string
          created_at?: string
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order?: number | null
          type?: string
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      shop_order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
          variant: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          quantity?: number
          unit_price?: number
          variant?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          variant?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "shop_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "shop_products"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_orders: {
        Row: {
          created_at: string
          discount_amount: number | null
          discount_code: string | null
          id: string
          payment_intent_id: string | null
          payment_status: string
          shipping_address: Json | null
          status: string
          total_price: number
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_amount?: number | null
          discount_code?: string | null
          id?: string
          payment_intent_id?: string | null
          payment_status?: string
          shipping_address?: Json | null
          status?: string
          total_price?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          discount_amount?: number | null
          discount_code?: string | null
          id?: string
          payment_intent_id?: string | null
          payment_status?: string
          shipping_address?: Json | null
          status?: string
          total_price?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      shop_products: {
        Row: {
          category: string
          compare_price: number | null
          created_at: string
          description: string | null
          features: Json | null
          id: string
          images: Json | null
          is_featured: boolean | null
          is_published: boolean | null
          name: string
          price: number
          slug: string
          stock: number
          supplier: string | null
          updated_at: string
          variants: Json | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          compare_price?: number | null
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          images?: Json | null
          is_featured?: boolean | null
          is_published?: boolean | null
          name: string
          price?: number
          slug: string
          stock?: number
          supplier?: string | null
          updated_at?: string
          variants?: Json | null
        }
        Update: {
          category?: string
          compare_price?: number | null
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          images?: Json | null
          is_featured?: boolean | null
          is_published?: boolean | null
          name?: string
          price?: number
          slug?: string
          stock?: number
          supplier?: string | null
          updated_at?: string
          variants?: Json | null
        }
        Relationships: []
      }
      shop_reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          is_approved: boolean | null
          product_id: string
          rating: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean | null
          product_id: string
          rating: number
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean | null
          product_id?: string
          rating?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "shop_products"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_wishlists: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "shop_products"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content: {
        Row: {
          content_key: string
          content_type: string | null
          content_value: string
          created_at: string
          description: string | null
          id: string
          language: string | null
          section: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_key: string
          content_type?: string | null
          content_value: string
          created_at?: string
          description?: string | null
          id?: string
          language?: string | null
          section: string
          updated_at?: string
        }
        Update: {
          content_key?: string
          content_type?: string | null
          content_value?: string
          created_at?: string
          description?: string | null
          id?: string
          language?: string | null
          section?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_visibility: {
        Row: {
          created_at: string
          display_order: number | null
          id: string
          is_visible: boolean
          parent_key: string | null
          section_key: string
          section_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_visible?: boolean
          parent_key?: string | null
          section_key: string
          section_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_visible?: boolean
          parent_key?: string | null
          section_key?: string
          section_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      social_links: {
        Row: {
          created_at: string
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          platform: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          platform: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          platform?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      sound_settings: {
        Row: {
          auto_language_detection: boolean | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          login_sound_enabled: boolean | null
          login_sound_url_en: string | null
          login_sound_url_fr: string | null
          logout_sound_enabled: boolean | null
          logout_sound_url_en: string | null
          logout_sound_url_fr: string | null
          updated_at: string | null
          volume: number | null
          welcome_sound_enabled: boolean | null
          welcome_sound_url_en: string | null
          welcome_sound_url_fr: string | null
        }
        ComputedFields: never
        Insert: {
          auto_language_detection?: boolean | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          login_sound_enabled?: boolean | null
          login_sound_url_en?: string | null
          login_sound_url_fr?: string | null
          logout_sound_enabled?: boolean | null
          logout_sound_url_en?: string | null
          logout_sound_url_fr?: string | null
          updated_at?: string | null
          volume?: number | null
          welcome_sound_enabled?: boolean | null
          welcome_sound_url_en?: string | null
          welcome_sound_url_fr?: string | null
        }
        Update: {
          auto_language_detection?: boolean | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          login_sound_enabled?: boolean | null
          login_sound_url_en?: string | null
          login_sound_url_fr?: string | null
          logout_sound_enabled?: boolean | null
          logout_sound_url_en?: string | null
          logout_sound_url_fr?: string | null
          updated_at?: string | null
          volume?: number | null
          welcome_sound_enabled?: boolean | null
          welcome_sound_url_en?: string | null
          welcome_sound_url_fr?: string | null
        }
        Relationships: []
      }
      story_display_settings: {
        Row: {
          bar_background: string
          id: string
          ring_size: number
          ring_style: string
          show_floating_rail: boolean
          show_titles: boolean
          updated_at: string
          viewer_backdrop: string
          viewer_fit: string
        }
        ComputedFields: never
        Insert: {
          bar_background?: string
          id?: string
          ring_size?: number
          ring_style?: string
          show_floating_rail?: boolean
          show_titles?: boolean
          updated_at?: string
          viewer_backdrop?: string
          viewer_fit?: string
        }
        Update: {
          bar_background?: string
          id?: string
          ring_size?: number
          ring_style?: string
          show_floating_rail?: boolean
          show_titles?: boolean
          updated_at?: string
          viewer_backdrop?: string
          viewer_fit?: string
        }
        Relationships: []
      }
      story_items: {
        Row: {
          backdrop_blur: number
          backdrop_opacity: number
          caption: string | null
          created_at: string
          display_order: number
          duration_seconds: number
          expires_at: string | null
          id: string
          link_label: string | null
          link_url: string | null
          media_position_x: number
          media_position_y: number
          media_type: string
          media_url: string
          media_zoom: number
          ring_id: string
          scheduled_at: string | null
        }
        ComputedFields: never
        Insert: {
          backdrop_blur?: number
          backdrop_opacity?: number
          caption?: string | null
          created_at?: string
          display_order?: number
          duration_seconds?: number
          expires_at?: string | null
          id?: string
          link_label?: string | null
          link_url?: string | null
          media_position_x?: number
          media_position_y?: number
          media_type?: string
          media_url: string
          media_zoom?: number
          ring_id: string
          scheduled_at?: string | null
        }
        Update: {
          backdrop_blur?: number
          backdrop_opacity?: number
          caption?: string | null
          created_at?: string
          display_order?: number
          duration_seconds?: number
          expires_at?: string | null
          id?: string
          link_label?: string | null
          link_url?: string | null
          media_position_x?: number
          media_position_y?: number
          media_type?: string
          media_url?: string
          media_zoom?: number
          ring_id?: string
          scheduled_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "story_items_ring_id_fkey"
            columns: ["ring_id"]
            isOneToOne: false
            referencedRelation: "story_rings"
            referencedColumns: ["id"]
          },
        ]
      }
      story_playback_events: {
        Row: {
          asset_version: string | null
          attempt: number
          created_at: string
          detail: string | null
          event_type: string
          id: string
          item_id: string | null
          media_url: string | null
          origin: string | null
          page_url: string | null
          ring_id: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          asset_version?: string | null
          attempt?: number
          created_at?: string
          detail?: string | null
          event_type: string
          id?: string
          item_id?: string | null
          media_url?: string | null
          origin?: string | null
          page_url?: string | null
          ring_id?: string | null
          session_id: string
        }
        Update: {
          asset_version?: string | null
          attempt?: number
          created_at?: string
          detail?: string | null
          event_type?: string
          id?: string
          item_id?: string | null
          media_url?: string | null
          origin?: string | null
          page_url?: string | null
          ring_id?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_playback_events_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "story_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_playback_events_ring_id_fkey"
            columns: ["ring_id"]
            isOneToOne: false
            referencedRelation: "story_rings"
            referencedColumns: ["id"]
          },
        ]
      }
      story_progress: {
        Row: {
          client_updated_at: string
          id: string
          is_completed: boolean
          item_id: string
          position_seconds: number
          ring_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_updated_at?: string
          id?: string
          is_completed?: boolean
          item_id: string
          position_seconds?: number
          ring_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_updated_at?: string
          id?: string
          is_completed?: boolean
          item_id?: string
          position_seconds?: number
          ring_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_progress_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "story_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_progress_ring_id_fkey"
            columns: ["ring_id"]
            isOneToOne: false
            referencedRelation: "story_rings"
            referencedColumns: ["id"]
          },
        ]
      }
      story_rings: {
        Row: {
          archived_at: string | null
          cover_url: string | null
          created_at: string
          display_order: number
          expires_at: string | null
          id: string
          is_highlight: boolean
          is_published: boolean
          scheduled_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          cover_url?: string | null
          created_at?: string
          display_order?: number
          expires_at?: string | null
          id?: string
          is_highlight?: boolean
          is_published?: boolean
          scheduled_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          cover_url?: string | null
          created_at?: string
          display_order?: number
          expires_at?: string | null
          id?: string
          is_highlight?: boolean
          is_published?: boolean
          scheduled_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      story_views: {
        Row: {
          completed: boolean
          created_at: string
          duration_ms: number
          id: string
          item_id: string | null
          ring_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          duration_ms?: number
          id?: string
          item_id?: string | null
          ring_id: string
          session_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          duration_ms?: number
          id?: string
          item_id?: string | null
          ring_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "story_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_views_ring_id_fkey"
            columns: ["ring_id"]
            isOneToOne: false
            referencedRelation: "story_rings"
            referencedColumns: ["id"]
          },
        ]
      }
      training_sessions: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_published: boolean | null
          thumbnail_url: string | null
          title: string
          training_date: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          thumbnail_url?: string | null
          title: string
          training_date: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_published?: boolean | null
          thumbnail_url?: string | null
          title?: string
          training_date?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      transfers: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          from_team: string
          from_team_logo: string | null
          id: string
          is_official: boolean | null
          is_published: boolean | null
          player_id: string | null
          player_image: string | null
          player_name: string
          return_date: string | null
          to_team: string
          to_team_logo: string | null
          transfer_date: string | null
          transfer_fee: string | null
          transfer_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          from_team: string
          from_team_logo?: string | null
          id?: string
          is_official?: boolean | null
          is_published?: boolean | null
          player_id?: string | null
          player_image?: string | null
          player_name: string
          return_date?: string | null
          to_team: string
          to_team_logo?: string | null
          transfer_date?: string | null
          transfer_fee?: string | null
          transfer_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          from_team?: string
          from_team_logo?: string | null
          id?: string
          is_official?: boolean | null
          is_published?: boolean | null
          player_id?: string | null
          player_image?: string | null
          player_name?: string
          return_date?: string | null
          to_team?: string
          to_team_logo?: string | null
          transfer_date?: string | null
          transfer_fee?: string | null
          transfer_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfers_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      two_factor_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          session_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          created_at: string | null
          entity_id: string
          entity_type: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          entity_id: string
          entity_type: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean
          link: string | null
          message: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_role_history: {
        Row: {
          changed_by: string
          changed_by_email: string | null
          created_at: string
          id: string
          new_role: Database["public"]["Enums"]["app_role"]
          old_role: Database["public"]["Enums"]["app_role"] | null
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changed_by: string
          changed_by_email?: string | null
          created_at?: string
          id?: string
          new_role: Database["public"]["Enums"]["app_role"]
          old_role?: Database["public"]["Enums"]["app_role"] | null
          reason?: string | null
          user_id: string
        }
        Update: {
          changed_by?: string
          changed_by_email?: string | null
          created_at?: string
          id?: string
          new_role?: Database["public"]["Enums"]["app_role"]
          old_role?: Database["public"]["Enums"]["app_role"] | null
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          duration: number | null
          id: string
          is_published: boolean | null
          published_at: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          duration?: number | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      welcome_popup_settings: {
        Row: {
          button_text: string | null
          created_at: string
          delay_ms: number | null
          features: Json | null
          id: string
          is_enabled: boolean | null
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_text?: string | null
          created_at?: string
          delay_ms?: number | null
          features?: Json | null
          id?: string
          is_enabled?: boolean | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          created_at?: string
          delay_ms?: number | null
          features?: Json | null
          id?: string
          is_enabled?: boolean | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      youtube_videos: {
        Row: {
          category: string | null
          created_at: string
          id: string
          is_featured: boolean | null
          is_live_stream: boolean
          is_published: boolean | null
          stream_url: string | null
          thumbnail_url: string
          title: string
          updated_at: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          is_featured?: boolean | null
          is_live_stream?: boolean
          is_published?: boolean | null
          stream_url?: string | null
          thumbnail_url: string
          title: string
          updated_at?: string
          youtube_url: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          is_featured?: boolean | null
          is_live_stream?: boolean
          is_published?: boolean | null
          stream_url?: string | null
          thumbnail_url?: string
          title?: string
          updated_at?: string
          youtube_url?: string
        }
        Relationships: []
      }
    }
    Views: {
      article_comments_public: {
        Row: {
          article_id: string | null
          content: string | null
          created_at: string | null
          id: string | null
          is_approved: boolean | null
          is_published: boolean | null
          updated_at: string | null
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          article_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          is_published?: boolean | null
          updated_at?: string | null
          user_name?: string | null
        }
        Update: {
          article_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_approved?: boolean | null
          is_published?: boolean | null
          updated_at?: string | null
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_comments_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_leaderboard_public: {
        Row: {
          best_streak: number | null
          correct_outcomes: number | null
          correct_scores: number | null
          created_at: string | null
          current_streak: number | null
          display_name: string | null
          id: string | null
          total_points: number | null
          total_predictions: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          created_at?: string | null
          current_streak?: number | null
          display_name?: string | null
          id?: string | null
          total_points?: number | null
          total_predictions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          best_streak?: number | null
          correct_outcomes?: number | null
          correct_scores?: number | null
          created_at?: string | null
          current_streak?: number | null
          display_name?: string | null
          id?: string | null
          total_points?: number | null
          total_predictions?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      published_flash_news: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author: string | null
          author_handle: string | null
          category: string | null
          content: string | null
          created_at: string | null
          id: string | null
          is_published: boolean | null
          scheduled_at: string | null
          status: string | null
          updated_at: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author?: string | null
          author_handle?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_published?: boolean | null
          scheduled_at?: string | null
          status?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author?: string | null
          author_handle?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          id?: string | null
          is_published?: boolean | null
          scheduled_at?: string | null
          status?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
    }
    Functions: {
      archive_and_reset_season: {
        Args: {
          p_new_season: string
          p_old_season: string
          p_reset_predictions?: boolean
        }
        Returns: Json
      }
      archive_expired_stories: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      check_login_blocked: {
        Args: { p_email: string; p_ip_address?: string }
        Returns: {
          blocked_until: string
          failed_attempts: number
          is_blocked: boolean
        }[]
      }
      check_player_stats_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      check_quiz_answer: {
        Args: { p_answer: string; p_question_id: string }
        Returns: boolean
      }
      check_rate_limit: {
        Args: {
          p_action: string
          p_block_seconds?: number
          p_identifier: string
          p_max_attempts?: number
          p_window_seconds?: number
        }
        Returns: Json
      }
      cleanup_rate_limits: { Args: Record<PropertyKey, never>; Returns: number }
      confirm_newsletter_subscription: {
        Args: { p_confirmation_token: string; p_email: string }
        Returns: boolean
      }
      delete_totp_secret: { Args: { p_user_id: string }; Returns: undefined }
      generate_slug: { Args: { title: string }; Returns: string }
      get_admin_emails: { Args: Record<PropertyKey, never>; Returns: string[] }
      get_article_comment_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          article_id: string
          hidden: number
          total: number
        }[]
      }
      get_article_comments_with_emails: {
        Args: { p_article_id: string }
        Returns: {
          article_id: string
          content: string
          created_at: string
          flagged_reason: string
          id: string
          is_approved: boolean
          is_flagged: boolean
          is_published: boolean
          updated_at: string
          user_email: string
          user_name: string
        }[]
      }
      get_dream_team_by_token: {
        Args: { p_share_token: string }
        Returns: {
          created_at: string
          formation: string
          id: string
          likes_count: number | null
          players: NonNullable<Json>
          share_token: string | null
          team_name: string
          total_budget_used: number | null
          updated_at: string
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "dream_teams"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_encryption_key: { Args: Record<PropertyKey, never>; Returns: string }
      get_live_blog_reactions: {
        Args: { p_match_id: string; p_user_identifier?: string }
        Returns: {
          emoji: string
          entry_id: string
          reacted: boolean
          total: number
        }[]
      }
      get_login_attempts_with_audit: {
        Args: { p_email?: string; p_limit?: number; p_offset?: number }
        Returns: {
          attempted_at: string
          country: string
          device_fingerprint: string
          email: string
          failed_reason: string
          id: string
          ip_address: string
          success: boolean
          user_agent: string
        }[]
      }
      get_moderator_activity_stats: {
        Args: { p_days?: number }
        Returns: {
          articles_published: number
          comments_moderated: number
          flash_news_published: number
          last_action_at: string
          moderator_email: string
          moderator_id: string
          total_actions: number
        }[]
      }
      get_public_integrations: {
        Args: Record<PropertyKey, never>
        Returns: {
          config: Json
          integration_key: string
        }[]
      }
      get_quiz_questions_public: {
        Args: { p_quiz_id: string }
        Returns: {
          answers: string[]
          display_order: number
          id: string
          question: string
        }[]
      }
      get_recent_moderator_actions: {
        Args: { p_limit?: number; p_moderator_id?: string }
        Returns: {
          action_type: string
          created_at: string
          details: Json
          entity_id: string
          entity_title: string
          entity_type: string
          id: string
          moderator_email: string
          moderator_id: string
        }[]
      }
      get_role_history: {
        Args: { p_user_id?: string }
        Returns: {
          changed_by: string
          changed_by_email: string
          created_at: string
          id: string
          new_role: Database["public"]["Enums"]["app_role"]
          old_role: Database["public"]["Enums"]["app_role"]
          reason: string
          user_email: string
          user_id: string
        }[]
      }
      get_story_stats: {
        Args: { p_days?: number }
        Returns: {
          avg_duration_ms: number
          completions: number
          is_highlight: boolean
          ring_id: string
          title: string
          total_duration_ms: number
          unique_viewers: number
          views: number
        }[]
      }
      get_totp_secret: { Args: { p_user_id: string }; Returns: string }
      get_user_email_by_id: { Args: { p_user_id: string }; Returns: string }
      get_users_with_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          role: string
          user_id: string
        }[]
      }
      has_2fa_enrolled: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_totp_enabled: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_verified_2fa: { Args: { _user_id: string }; Returns: boolean }
      has_voted_in_poll: {
        Args: { p_poll_id: string; p_user_identifier: string }
        Returns: boolean
      }
      internal_consume_backup_code: {
        Args: { p_code: string; p_user_id: string }
        Returns: boolean
      }
      internal_get_totp_material: {
        Args: { p_user_id: string }
        Returns: {
          backup_codes: string[]
          secret: string
        }[]
      }
      internal_record_2fa_verification: {
        Args: { p_ttl_minutes?: number; p_user_id: string }
        Returns: string
      }
      internal_record_session_2fa_verification: {
        Args: {
          p_session_id: string
          p_ttl_minutes?: number
          p_user_id: string
        }
        Returns: string
      }
      is_auth_user_identifier: {
        Args: { p_identifier: string }
        Returns: boolean
      }
      is_email_domain_blocked: {
        Args: { p_email: string }
        Returns: {
          domain: string
          is_blocked: boolean
          reason: string
        }[]
      }
      log_admin_action: {
        Args: {
          p_action: string
          p_details?: Json
          p_entity_id?: string
          p_entity_type: string
        }
        Returns: string
      }
      log_login_attempt: {
        Args: {
          p_email: string
          p_ip_address?: string
          p_success: boolean
          p_user_agent?: string
        }
        Returns: undefined
      }
      log_moderator_action: {
        Args: {
          p_action_type: string
          p_details?: Json
          p_entity_id?: string
          p_entity_title?: string
          p_entity_type: string
        }
        Returns: string
      }
      normalize_competition_name: {
        Args: { input_name: string }
        Returns: string
      }
      publish_scheduled_articles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      publish_scheduled_flash_news: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_article_click: {
        Args: {
          p_article_key: string
          p_event_type: string
          p_visitor_id: string
        }
        Returns: undefined
      }
      save_backup_codes: {
        Args: { p_codes: string[]; p_user_id: string }
        Returns: boolean
      }
      save_story_progress: {
        Args: {
          p_client_updated_at: string
          p_is_completed?: boolean
          p_item_id: string
          p_position_seconds: number
          p_ring_id: string
        }
        Returns: boolean
      }
      save_totp_secret: {
        Args: { p_secret: string; p_user_id: string }
        Returns: string
      }
      submit_article_comment: {
        Args: {
          p_article_id: string
          p_content: string
          p_user_email: string
          p_user_name: string
        }
        Returns: string
      }
      subscribe_to_newsletter: {
        Args: { p_email: string; p_subscription_type?: string }
        Returns: string
      }
      toggle_live_blog_reaction: {
        Args: { p_emoji: string; p_entry_id: string; p_user_identifier: string }
        Returns: boolean
      }
      unsubscribe_newsletter: {
        Args: { p_confirmation_token: string; p_email: string }
        Returns: boolean
      }
      update_all_players_ages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_player_objectives_progress: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      user_has_totp: { Args: { p_user_id: string }; Returns: boolean }
      verify_auto_articles_cron_token: {
        Args: { p_token: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "moderator"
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
      app_role: ["admin", "user", "moderator"],
    },
  },
} as const
