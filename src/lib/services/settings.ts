import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import {
  DEFAULT_SECTION_MEDIA,
  extractHeroSliderSlides,
  HeroSliderSlide,
  mergeSectionMedia,
  SectionMediaMap,
} from '@/lib/section-media';

export interface SiteSettingsDto {
  companyName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutExcerpt: string;
  qualityPhilosophy: string;
  phone: string;
  email: string;
  address: string;
  businessHours: string;
  serviceAreas: string;
  officialNotice?: string | null;
  socialLinkedin?: string | null;
  socialTelegram?: string | null;
  socialFacebook?: string | null;
  showWhyWorkWithUs: boolean;
  showQualitySection: boolean;
  showLeadership: boolean;
  sectionMedia: SectionMediaMap;
  heroSliderSlides: HeroSliderSlide[];
}

export const DEFAULT_SETTINGS: SiteSettingsDto = {
  companyName: 'Haire Trading PLC',
  tagline: 'Food Ingredients & Baking Formulations Made in Ethiopia',
  heroHeadline: 'Trusted Baking Ingredients Manufactured & Packed in Ethiopia',
  heroSubheadline:
    'Producing SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker’s Dry Yeast, SUNMIX Bread Improver, and 100% Pure SUM Corn Starch for commercial bakeries, retailers, and households.',
  aboutExcerpt:
    'Haire Trading PLC (ሀይሬ ትሬዲንግ ኃ/የተ/የግ/ማ) is an Ethiopian food-ingredient manufacturer and packer based in Addis Ababa, supplying bakeries, distributors, and retail markets with consistent baking essentials.',
  qualityPhilosophy:
    'Every Haire Trading PLC product is manufactured and packed in protective, moisture-barrier packaging to preserve active strength and shelf stability. As printed on our packaging, our baking formulations are free from alcohol, animal meat, and animal derivatives.',
  phone: '+251 930 12 69 69 / +251 930 33 69 69',
  email: 'inquiries@hairetrading.com [Company to confirm]',
  address: 'Addis Ababa, Ethiopia [Exact street address to be confirmed]',
  businessHours: 'Monday – Friday: 8:30 AM – 5:30 PM (EAT) | Saturday: 8:30 AM – 1:00 PM',
  serviceAreas: 'Addis Ababa and commercial distribution across Ethiopia',
  officialNotice: null,
  showWhyWorkWithUs: false, // Hidden until verified claims are confirmed
  showQualitySection: true,
  showLeadership: false,
  sectionMedia: DEFAULT_SECTION_MEDIA,
  heroSliderSlides: [],
};

export async function getSiteSettings(): Promise<SiteSettingsDto> {
  if (!isSupabaseConfigured) {
    return DEFAULT_SETTINGS;
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (error || !data) {
      return DEFAULT_SETTINGS;
    }

    return {
      companyName: data.company_name || DEFAULT_SETTINGS.companyName,
      tagline: data.tagline || DEFAULT_SETTINGS.tagline,
      heroHeadline: data.hero_headline || DEFAULT_SETTINGS.heroHeadline,
      heroSubheadline: data.hero_subheadline || DEFAULT_SETTINGS.heroSubheadline,
      aboutExcerpt: data.about_excerpt || DEFAULT_SETTINGS.aboutExcerpt,
      qualityPhilosophy: data.quality_philosophy || DEFAULT_SETTINGS.qualityPhilosophy,
      phone: data.phone || DEFAULT_SETTINGS.phone,
      email: data.email || DEFAULT_SETTINGS.email,
      address: data.address || DEFAULT_SETTINGS.address,
      businessHours: data.business_hours || DEFAULT_SETTINGS.businessHours,
      serviceAreas: data.service_areas || DEFAULT_SETTINGS.serviceAreas,
      officialNotice: data.official_notice,
      socialLinkedin: data.social_linkedin,
      socialTelegram: data.social_telegram,
      socialFacebook: data.social_facebook,
      showWhyWorkWithUs: data.show_why_work_with_us ?? false,
      showQualitySection: data.show_quality_section ?? true,
      showLeadership: data.show_leadership ?? false,
      sectionMedia: mergeSectionMedia(data.section_media),
      heroSliderSlides: extractHeroSliderSlides(data.section_media),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
