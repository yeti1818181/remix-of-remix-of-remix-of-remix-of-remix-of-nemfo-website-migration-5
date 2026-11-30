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
      admin_allowlist: {
        Row: {
          created_at: string
          email: string
          note: string | null
        }
        Insert: {
          created_at?: string
          email: string
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          note?: string | null
        }
        Relationships: []
      }
      banners: {
        Row: {
          accent: string | null
          active: boolean | null
          btn_text: string | null
          builtin_key: string | null
          category: string | null
          created_at: string | null
          description: string | null
          id: number
          image: string | null
          link: string | null
          sort_order: number | null
          subtitle: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          accent?: string | null
          active?: boolean | null
          btn_text?: string | null
          builtin_key?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          image?: string | null
          link?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          accent?: string | null
          active?: boolean | null
          btn_text?: string | null
          builtin_key?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          image?: string | null
          link?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      berita: {
        Row: {
          active: boolean | null
          author: string | null
          category: string | null
          content: string | null
          created_at: string | null
          event_date: string | null
          featured: boolean | null
          id: number
          image: string | null
          location: string | null
          photo_source: string | null
          published_at: string | null
          slug: string | null
          source_name: string | null
          source_url: string | null
          status: string | null
          submitter_email: string | null
          submitter_name: string | null
          summary: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          event_date?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          location?: string | null
          photo_source?: string | null
          published_at?: string | null
          slug?: string | null
          source_name?: string | null
          source_url?: string | null
          status?: string | null
          submitter_email?: string | null
          submitter_name?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          event_date?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          location?: string | null
          photo_source?: string | null
          published_at?: string | null
          slug?: string | null
          source_name?: string | null
          source_url?: string | null
          status?: string | null
          submitter_email?: string | null
          submitter_name?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      community_applications: {
        Row: {
          created_at: string
          email: string
          full_name: string
          hobby: string | null
          id: number
          interest: string
          origin_name: string | null
          origin_type: string | null
          reason: string | null
          whatsapp: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          hobby?: string | null
          id?: number
          interest: string
          origin_name?: string | null
          origin_type?: string | null
          reason?: string | null
          whatsapp: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          hobby?: string | null
          id?: number
          interest?: string
          origin_name?: string | null
          origin_type?: string | null
          reason?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      digital_services: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          featured: boolean | null
          id: number
          image: string | null
          price: number | null
          title: string | null
          updated_at: string | null
          whatsapp: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          price?: number | null
          title?: string | null
          updated_at?: string | null
          whatsapp?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          price?: number | null
          title?: string | null
          updated_at?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      event_tickets: {
        Row: {
          active: boolean | null
          created_at: string | null
          description: string | null
          event_id: number | null
          id: number
          name: string | null
          price: number | null
          quota: number | null
          sale_end: string | null
          sale_start: string | null
          sold: number | null
          sort_order: number | null
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          description?: string | null
          event_id?: number | null
          id?: number
          name?: string | null
          price?: number | null
          quota?: number | null
          sale_end?: string | null
          sale_start?: string | null
          sold?: number | null
          sort_order?: number | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          description?: string | null
          event_id?: number | null
          id?: number
          name?: string | null
          price?: number | null
          quota?: number | null
          sale_end?: string | null
          sale_start?: string | null
          sold?: number | null
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "event_tickets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          active: boolean | null
          allow_voucher: boolean | null
          banner_image: string | null
          category: string | null
          created_at: string | null
          crew_active: boolean | null
          date: string | null
          date_end: string | null
          description: string | null
          featured: boolean | null
          guest_stars: Json | null
          id: number
          image: string | null
          location: string | null
          maps_url: string | null
          menu_items: Json | null
          name: string | null
          organizer: string | null
          organizer_ig: string | null
          payment_info: Json | null
          price: number | null
          prohibited_items: Json | null
          rundown: Json | null
          service_fee_percent: number | null
          slug: string | null
          time_end: string | null
          time_start: string | null
          title: string | null
          transportation_info: Json | null
          updated_at: string | null
          visitors: number | null
        }
        Insert: {
          active?: boolean | null
          allow_voucher?: boolean | null
          banner_image?: string | null
          category?: string | null
          created_at?: string | null
          crew_active?: boolean | null
          date?: string | null
          date_end?: string | null
          description?: string | null
          featured?: boolean | null
          guest_stars?: Json | null
          id?: number
          image?: string | null
          location?: string | null
          maps_url?: string | null
          menu_items?: Json | null
          name?: string | null
          organizer?: string | null
          organizer_ig?: string | null
          payment_info?: Json | null
          price?: number | null
          prohibited_items?: Json | null
          rundown?: Json | null
          service_fee_percent?: number | null
          slug?: string | null
          time_end?: string | null
          time_start?: string | null
          title?: string | null
          transportation_info?: Json | null
          updated_at?: string | null
          visitors?: number | null
        }
        Update: {
          active?: boolean | null
          allow_voucher?: boolean | null
          banner_image?: string | null
          category?: string | null
          created_at?: string | null
          crew_active?: boolean | null
          date?: string | null
          date_end?: string | null
          description?: string | null
          featured?: boolean | null
          guest_stars?: Json | null
          id?: number
          image?: string | null
          location?: string | null
          maps_url?: string | null
          menu_items?: Json | null
          name?: string | null
          organizer?: string | null
          organizer_ig?: string | null
          payment_info?: Json | null
          price?: number | null
          prohibited_items?: Json | null
          rundown?: Json | null
          service_fee_percent?: number | null
          slug?: string | null
          time_end?: string | null
          time_start?: string | null
          title?: string | null
          transportation_info?: Json | null
          updated_at?: string | null
          visitors?: number | null
        }
        Relationships: []
      }
      influencers: {
        Row: {
          active: boolean | null
          bio: string | null
          color: string | null
          color2: string | null
          created_at: string | null
          handle: string | null
          id: number
          instagram: string | null
          location: string | null
          name: string | null
          niches: string[] | null
          photos: string[] | null
          rate: string | null
          rating: number | null
          sort_order: number | null
          tiktok: string | null
          updated_at: string | null
          verified: boolean | null
        }
        Insert: {
          active?: boolean | null
          bio?: string | null
          color?: string | null
          color2?: string | null
          created_at?: string | null
          handle?: string | null
          id?: number
          instagram?: string | null
          location?: string | null
          name?: string | null
          niches?: string[] | null
          photos?: string[] | null
          rate?: string | null
          rating?: number | null
          sort_order?: number | null
          tiktok?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          active?: boolean | null
          bio?: string | null
          color?: string | null
          color2?: string | null
          created_at?: string | null
          handle?: string | null
          id?: number
          instagram?: string | null
          location?: string | null
          name?: string | null
          niches?: string[] | null
          photos?: string[] | null
          rate?: string | null
          rating?: number | null
          sort_order?: number | null
          tiktok?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      kamus_sunda: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          example: string | null
          id: number
          indonesia: string | null
          latin: string | null
          level: string | null
          sunda: string | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          example?: string | null
          id?: number
          indonesia?: string | null
          latin?: string | null
          level?: string | null
          sunda?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          example?: string | null
          id?: number
          indonesia?: string | null
          latin?: string | null
          level?: string | null
          sunda?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      kuliner: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          facilities: string | null
          featured: boolean | null
          google_maps_url: string | null
          hours: string | null
          id: number
          image: string | null
          instagram: string | null
          location: string | null
          maps_embed_url: string | null
          name: string | null
          phone: string | null
          photos: string | null
          price_range: string | null
          rating: number | null
          reservasi_enabled: boolean | null
          slug: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          facilities?: string | null
          featured?: boolean | null
          google_maps_url?: string | null
          hours?: string | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          maps_embed_url?: string | null
          name?: string | null
          phone?: string | null
          photos?: string | null
          price_range?: string | null
          rating?: number | null
          reservasi_enabled?: boolean | null
          slug?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          facilities?: string | null
          featured?: boolean | null
          google_maps_url?: string | null
          hours?: string | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          maps_embed_url?: string | null
          name?: string | null
          phone?: string | null
          photos?: string | null
          price_range?: string | null
          rating?: number | null
          reservasi_enabled?: boolean | null
          slug?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      lomba_pendaftaran: {
        Row: {
          alamat: string
          asal: string | null
          biaya: number | null
          catatan: string | null
          created_at: string
          foto_mime: string
          foto_path: string
          gelombang: number | null
          id: number
          kategori: string
          lomba_slug: string
          musik_mime: string
          musik_nama: string
          musik_path: string
          nama_lengkap: string
          status: string
          updated_at: string
          usia: number
          whatsapp: string
        }
        Insert: {
          alamat: string
          asal?: string | null
          biaya?: number | null
          catatan?: string | null
          created_at?: string
          foto_mime: string
          foto_path: string
          gelombang?: number | null
          id?: number
          kategori: string
          lomba_slug: string
          musik_mime: string
          musik_nama: string
          musik_path: string
          nama_lengkap: string
          status?: string
          updated_at?: string
          usia: number
          whatsapp: string
        }
        Update: {
          alamat?: string
          asal?: string | null
          biaya?: number | null
          catatan?: string | null
          created_at?: string
          foto_mime?: string
          foto_path?: string
          gelombang?: number | null
          id?: number
          kategori?: string
          lomba_slug?: string
          musik_mime?: string
          musik_nama?: string
          musik_path?: string
          nama_lengkap?: string
          status?: string
          updated_at?: string
          usia?: number
          whatsapp?: string
        }
        Relationships: []
      }
      media_archive: {
        Row: {
          id: string
          manifest: Json
          updated_at: string
        }
        Insert: {
          id: string
          manifest: Json
          updated_at?: string
        }
        Update: {
          id?: string
          manifest?: Json
          updated_at?: string
        }
        Relationships: []
      }
      page_content: {
        Row: {
          data: Json
          key: string
          updated_at: string
        }
        Insert: {
          data?: Json
          key: string
          updated_at?: string
        }
        Update: {
          data?: Json
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          active: boolean | null
          color: string | null
          created_at: string | null
          id: number
          name: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          color?: string | null
          created_at?: string | null
          id?: number
          name?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          color?: string | null
          created_at?: string | null
          id?: number
          name?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      partnership_proposals: {
        Row: {
          brand_category: string
          brand_name: string
          budget_range: string | null
          collaboration_types: string
          contact_name: string
          created_at: string
          email: string
          id: number
          message: string | null
          status: string
          whatsapp: string
        }
        Insert: {
          brand_category: string
          brand_name: string
          budget_range?: string | null
          collaboration_types: string
          contact_name: string
          created_at?: string
          email: string
          id?: number
          message?: string | null
          status?: string
          whatsapp: string
        }
        Update: {
          brand_category?: string
          brand_name?: string
          budget_range?: string | null
          collaboration_types?: string
          contact_name?: string
          created_at?: string
          email?: string
          id?: number
          message?: string | null
          status?: string
          whatsapp?: string
        }
        Relationships: []
      }
      penginapan: {
        Row: {
          active: boolean | null
          amenities: string[] | null
          booking_enabled: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          featured: boolean | null
          id: number
          image: string | null
          instagram: string | null
          location: string | null
          name: string | null
          price_per_night: number | null
          rating: number | null
          slug: string | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          amenities?: string[] | null
          booking_enabled?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          name?: string | null
          price_per_night?: number | null
          rating?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          amenities?: string[] | null
          booking_enabled?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          featured?: boolean | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          name?: string | null
          price_per_night?: number | null
          rating?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      perlombaan: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          date: string | null
          description: string | null
          featured: boolean | null
          fee: number | null
          id: number
          image: string | null
          location: string | null
          max_peserta: number | null
          name: string | null
          organizer: string | null
          prize: number | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          featured?: boolean | null
          fee?: number | null
          id?: number
          image?: string | null
          location?: string | null
          max_peserta?: number | null
          name?: string | null
          organizer?: string | null
          prize?: number | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          featured?: boolean | null
          fee?: number | null
          id?: number
          image?: string | null
          location?: string | null
          max_peserta?: number | null
          name?: string | null
          organizer?: string | null
          prize?: number | null
        }
        Relationships: []
      }
      portfolio_events: {
        Row: {
          active: boolean
          badge: string
          builtin_poster: string | null
          category: string
          created_at: string
          end_date: string | null
          id: number
          image_url: string | null
          link: string | null
          location: string
          name: string
          slug: string
          start_date: string
          thumb_url: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          badge?: string
          builtin_poster?: string | null
          category?: string
          created_at?: string
          end_date?: string | null
          id?: number
          image_url?: string | null
          link?: string | null
          location?: string
          name: string
          slug: string
          start_date: string
          thumb_url?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          badge?: string
          builtin_poster?: string | null
          category?: string
          created_at?: string
          end_date?: string | null
          id?: number
          image_url?: string | null
          link?: string | null
          location?: string
          name?: string
          slug?: string
          start_date?: string
          thumb_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      price_list: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          id: number
          item: string | null
          price: number | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          item?: string | null
          price?: number | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: number
          item?: string | null
          price?: number | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          username: string
        }
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          username: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          username?: string
        }
        Relationships: []
      }
      promo_banners: {
        Row: {
          active: boolean | null
          created_at: string | null
          id: number
          image: string | null
          link: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          id?: number
          image?: string | null
          link?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          id?: number
          image?: string | null
          link?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: string | null
        }
        Insert: {
          key: string
          updated_at?: string | null
          value?: string | null
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: string | null
        }
        Relationships: []
      }
      talents: {
        Row: {
          active: boolean | null
          bio: string | null
          category: string | null
          created_at: string | null
          featured: boolean | null
          id: number
          instagram: string | null
          name: string | null
          photo: string | null
          role: string | null
          sort_order: number | null
          tagline: string | null
          tags: string[] | null
          updated_at: string | null
          verified: boolean | null
          wa: string | null
        }
        Insert: {
          active?: boolean | null
          bio?: string | null
          category?: string | null
          created_at?: string | null
          featured?: boolean | null
          id?: number
          instagram?: string | null
          name?: string | null
          photo?: string | null
          role?: string | null
          sort_order?: number | null
          tagline?: string | null
          tags?: string[] | null
          updated_at?: string | null
          verified?: boolean | null
          wa?: string | null
        }
        Update: {
          active?: boolean | null
          bio?: string | null
          category?: string | null
          created_at?: string | null
          featured?: boolean | null
          id?: number
          instagram?: string | null
          name?: string | null
          photo?: string | null
          role?: string | null
          sort_order?: number | null
          tagline?: string | null
          tags?: string[] | null
          updated_at?: string | null
          verified?: boolean | null
          wa?: string | null
        }
        Relationships: []
      }
      team_access_roles: {
        Row: {
          role: string
          user_id: string
        }
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      team_base_prices: {
        Row: {
          category: string
          created_at: string
          details: string
          id: string
          item: string
          notes: string
          price: number | null
          sort_order: number
          unit: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          details?: string
          id?: string
          item: string
          notes?: string
          price?: number | null
          sort_order?: number
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          details?: string
          id?: string
          item?: string
          notes?: string
          price?: number | null
          sort_order?: number
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_certificates: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          id: string
          issued_on: string | null
          issuer: string
          person_id: string
          title: string
        }
        Insert: {
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          issued_on?: string | null
          issuer?: string
          person_id: string
          title: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          issued_on?: string | null
          issuer?: string
          person_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_certificates_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_client_packages: {
        Row: {
          access_hash: string
          active: boolean
          client: string
          created_at: string
          facilities: Json
          id: string
          name: string
          options: Json
          pax: number
          total: number
        }
        Insert: {
          access_hash: string
          active?: boolean
          client: string
          created_at?: string
          facilities?: Json
          id?: string
          name: string
          options?: Json
          pax: number
          total: number
        }
        Update: {
          access_hash?: string
          active?: boolean
          client?: string
          created_at?: string
          facilities?: Json
          id?: string
          name?: string
          options?: Json
          pax?: number
          total?: number
        }
        Relationships: []
      }
      team_documents: {
        Row: {
          category: string
          created_at: string
          file_name: string
          file_path: string
          id: string
          title: string
        }
        Insert: {
          category?: string
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      team_events: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          location: string
          notes: string
          person_id: string | null
          starts_at: string
          title: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          location?: string
          notes?: string
          person_id?: string | null
          starts_at: string
          title: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          location?: string
          notes?: string
          person_id?: string | null
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_events_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_kpis: {
        Row: {
          actual: number
          created_at: string
          id: string
          period: string
          person_id: string | null
          target: number
          title: string
          unit: string
        }
        Insert: {
          actual?: number
          created_at?: string
          id?: string
          period: string
          person_id?: string | null
          target?: number
          title: string
          unit?: string
        }
        Update: {
          actual?: number
          created_at?: string
          id?: string
          period?: string
          person_id?: string | null
          target?: number
          title?: string
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_kpis_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          active: boolean
          created_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_messages: {
        Row: {
          author: string
          body: string
          created_at: string
          id: string
        }
        Insert: {
          author: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          author?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      team_payroll: {
        Row: {
          allowance: number
          base_amount: number
          created_at: string
          deduction: number
          id: string
          notes: string
          paid_on: string | null
          period: string
          person_id: string
          status: string
        }
        Insert: {
          allowance?: number
          base_amount?: number
          created_at?: string
          deduction?: number
          id?: string
          notes?: string
          paid_on?: string | null
          period: string
          person_id: string
          status?: string
        }
        Update: {
          allowance?: number
          base_amount?: number
          created_at?: string
          deduction?: number
          id?: string
          notes?: string
          paid_on?: string | null
          period?: string
          person_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_payroll_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_people: {
        Row: {
          created_at: string
          id: string
          joined_on: string | null
          name: string
          position: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          joined_on?: string | null
          name: string
          position?: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_on?: string | null
          name?: string
          position?: string
          status?: string
        }
        Relationships: []
      }
      team_private_details: {
        Row: {
          address: string
          birth_date: string | null
          created_at: string
          email: string
          id: string
          notes: string
          phone: string
        }
        Insert: {
          address?: string
          birth_date?: string | null
          created_at?: string
          email?: string
          id: string
          notes?: string
          phone?: string
        }
        Update: {
          address?: string
          birth_date?: string | null
          created_at?: string
          email?: string
          id?: string
          notes?: string
          phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_private_details_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_tasks: {
        Row: {
          created_at: string
          description: string
          due_on: string | null
          id: string
          person_id: string | null
          priority: string
          status: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string
          due_on?: string | null
          id?: string
          person_id?: string | null
          priority?: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          due_on?: string | null
          id?: string
          person_id?: string | null
          priority?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_tasks_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "team_people"
            referencedColumns: ["id"]
          },
        ]
      }
      team_worksheet_backups: {
        Row: {
          created_at: string
          id: string
          payload: Json
          reason: string
        }
        Insert: {
          created_at?: string
          id?: string
          payload: Json
          reason: string
        }
        Update: {
          created_at?: string
          id?: string
          payload?: Json
          reason?: string
        }
        Relationships: []
      }
      team_worksheet_settings: {
        Row: {
          data: Json
          id: string
          updated_at: string
        }
        Insert: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      transportasi: {
        Row: {
          active: boolean | null
          asal: string | null
          created_at: string | null
          description: string | null
          frekuensi: string | null
          id: number
          jam: string | null
          kode: string | null
          name: string | null
          tarif: number | null
          tujuan: string | null
          type: string | null
          updated_at: string | null
          via: string | null
        }
        Insert: {
          active?: boolean | null
          asal?: string | null
          created_at?: string | null
          description?: string | null
          frekuensi?: string | null
          id?: number
          jam?: string | null
          kode?: string | null
          name?: string | null
          tarif?: number | null
          tujuan?: string | null
          type?: string | null
          updated_at?: string | null
          via?: string | null
        }
        Update: {
          active?: boolean | null
          asal?: string | null
          created_at?: string | null
          description?: string | null
          frekuensi?: string | null
          id?: number
          jam?: string | null
          kode?: string | null
          name?: string | null
          tarif?: number | null
          tujuan?: string | null
          type?: string | null
          updated_at?: string | null
          via?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      vouchers: {
        Row: {
          active: boolean | null
          applicable_type: string | null
          code: string | null
          created_at: string | null
          description: string | null
          discount_type: string | null
          discount_value: number | null
          expiry_date: string | null
          id: number
          kuliner_id: number | null
          min_purchase: number | null
          mitra_id: number | null
          required_points: number | null
          title: string | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          active?: boolean | null
          applicable_type?: string | null
          code?: string | null
          created_at?: string | null
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          expiry_date?: string | null
          id?: number
          kuliner_id?: number | null
          min_purchase?: number | null
          mitra_id?: number | null
          required_points?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          applicable_type?: string | null
          code?: string | null
          created_at?: string | null
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          expiry_date?: string | null
          id?: number
          kuliner_id?: number | null
          min_purchase?: number | null
          mitra_id?: number | null
          required_points?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      wisata: {
        Row: {
          active: boolean | null
          category: string | null
          created_at: string | null
          description: string | null
          entry_fee: number | null
          facilities: string | null
          google_maps_url: string | null
          id: number
          image: string | null
          instagram: string | null
          location: string | null
          maps_embed_url: string | null
          name: string | null
          opening_hours: string | null
          partner: boolean | null
          phone: string | null
          photos: string | null
          rating: number | null
          slug: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          entry_fee?: number | null
          facilities?: string | null
          google_maps_url?: string | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          maps_embed_url?: string | null
          name?: string | null
          opening_hours?: string | null
          partner?: boolean | null
          phone?: string | null
          photos?: string | null
          rating?: number | null
          slug?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          entry_fee?: number | null
          facilities?: string | null
          google_maps_url?: string | null
          id?: number
          image?: string | null
          instagram?: string | null
          location?: string | null
          maps_embed_url?: string | null
          name?: string | null
          opening_hours?: string | null
          partner?: boolean | null
          phone?: string | null
          photos?: string | null
          rating?: number | null
          slug?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      yearbook_photo_submissions: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          mime_type: string
          sender_name: string
          status: string
          storage_path: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          mime_type: string
          sender_name?: string
          status?: string
          storage_path: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          mime_type?: string
          sender_name?: string
          status?: string
          storage_path?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      capture_team_worksheet_backup: {
        Args: { reason_text: string }
        Returns: string
      }
      create_team_worksheet_backup: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hidden_portfolio_event_keys: { Args: never; Returns: string[] }
      is_team_manager: { Args: never; Returns: boolean }
      is_team_member: { Args: never; Returns: boolean }
      open_team_client_package: {
        Args: { code: string }
        Returns: {
          client: string
          facilities: Json
          id: string
          name: string
          options: Json
          pax: number
          total: number
        }[]
      }
      restore_team_worksheet_backup: {
        Args: { document: Json }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
