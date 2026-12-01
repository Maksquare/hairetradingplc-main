import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import {
  deleteFileFromCpanelStorage,
  saveFileToCpanelStorage,
} from '@/lib/cpanel-storage';
import {
  DEFAULT_SECTION_MEDIA,
  extractHeroSliderSlides,
  getSectionMediaDefinition,
  HeroSliderSlide,
  isValidSectionImageKey,
  mergeSectionMedia,
  SectionImageKey,
  SectionMediaMap,
} from '@/lib/section-media';

function revalidateSiteSectionPaths() {
  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/products');
  revalidatePath('/contact');
  revalidatePath('/admin/sections');
  revalidatePath('/admin/settings');
}

function buildSectionMediaPayload(
  mediaMap: SectionMediaMap,
  sliderSlides: HeroSliderSlide[]
): Record<string, unknown> {
  return {
    ...mediaMap,
    hero_slider_slides: sliderSlides,
  };
}

function isUrlReferencedElsewhere(
  mediaMap: SectionMediaMap,
  sliderSlides: HeroSliderSlide[],
  targetUrl: string,
  excludedKey?: SectionImageKey,
  excludedSlideId?: string
): boolean {
  for (const [key, slot] of Object.entries(mediaMap)) {
    if (key !== excludedKey && slot?.imageUrl === targetUrl) {
      return true;
    }
  }
  for (const slide of sliderSlides) {
    if (slide.id !== excludedSlideId && slide.imageUrl === targetUrl) {
      return true;
    }
  }
  return false;
}

async function fetchCurrentSectionState(): Promise<{
  mediaMap: SectionMediaMap;
  sliderSlides: HeroSliderSlide[];
  missingColumnError?: string;
}> {
  const { data, error } = await supabaseAdmin
    .from('site_settings')
    .select('id, section_media')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    if (
      error.message?.includes('section_media') ||
      error.code === '42703' ||
      error.code === 'PGRST204'
    ) {
      return {
        mediaMap: mergeSectionMedia(undefined),
        sliderSlides: [],
        missingColumnError:
          'Column site_settings.section_media is not yet created in Supabase. Run the updated supabase/seed.sql in your Supabase SQL Editor first.',
      };
    }
    throw error;
  }

  return {
    mediaMap: mergeSectionMedia(data?.section_media),
    sliderSlides: extractHeroSliderSlides(data?.section_media),
  };
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawKey = (formData.get('sectionKey') as string | null)?.trim() || '';

    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const { mediaMap: currentMedia, sliderSlides, missingColumnError } =
      await fetchCurrentSectionState();
    if (missingColumnError) {
      return NextResponse.json({ error: missingColumnError }, { status: 400 });
    }

    // ---- Custom Hero Slider Slide Upload Flow ----
    if (rawKey === 'hero_slider_slide') {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const saved = await saveFileToCpanelStorage(
        buffer,
        file.name,
        file.type,
        'products'
      );

      const title =
        (formData.get('title') as string | null)?.trim() ||
        file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim() ||
        'Featured Showcase';
      const badge =
        (formData.get('badge') as string | null)?.trim() || 'Hero Slider Feature';
      const alt =
        (formData.get('alt') as string | null)?.trim() || `${title} packaging visual`;
      const linkUrl =
        (formData.get('linkUrl') as string | null)?.trim() || '/products';

      const newSlide: HeroSliderSlide = {
        id: `slide-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
        imageUrl: saved.relativePath,
        alt,
        title,
        badge,
        linkUrl,
      };

      const nextSlides = [...sliderSlides, newSlide];
      const nextPayload = buildSectionMediaPayload(currentMedia, nextSlides);

      const { error: upsertErr } = await supabaseAdmin
        .from('site_settings')
        .upsert(
          {
            id: 'default',
            section_media: nextPayload,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (upsertErr) {
        await deleteFileFromCpanelStorage(saved.relativePath);
        throw upsertErr;
      }

      await supabaseAdmin.from('audit_logs').insert({
        user_id: admin.id === 'local-dev-admin' ? null : admin.id,
        user_name: admin.fullName,
        action: 'HERO_SLIDER_IMAGE_ADDED',
        entity_type: 'SITE_SETTINGS',
        entity_id: newSlide.id,
        details: `Added hero slider slide "${newSlide.title}" -> ${saved.relativePath}`,
      });

      revalidateSiteSectionPaths();

      return NextResponse.json({
        success: true,
        slide: newSlide,
        heroSliderSlides: nextSlides,
        sectionMedia: currentMedia,
      });
    }

    // ---- Named Section Slot Upload Flow ----
    if (!isValidSectionImageKey(rawKey)) {
      return NextResponse.json({ error: 'Invalid website section key.' }, { status: 400 });
    }

    const def = getSectionMediaDefinition(rawKey);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const saved = await saveFileToCpanelStorage(
      buffer,
      file.name,
      file.type,
      def.uploadCategory
    );

    const existingSlot = currentMedia[rawKey];
    const incomingAlt = (formData.get('alt') as string | null)?.trim();
    const incomingBadge = (formData.get('badge') as string | null)?.trim();
    const incomingTitle = (formData.get('title') as string | null)?.trim();
    const incomingDescription = (formData.get('description') as string | null)?.trim();

    const nextSlot = {
      imageUrl: saved.relativePath,
      alt: incomingAlt || existingSlot.alt || def.label,
      ...(def.supportsCopy
        ? {
            badge: incomingBadge || existingSlot.badge,
            title: incomingTitle || existingSlot.title,
            description: incomingDescription || existingSlot.description,
          }
        : {}),
    };

    const nextMedia: SectionMediaMap = {
      ...currentMedia,
      [rawKey]: nextSlot,
    };

    const { error: upsertErr } = await supabaseAdmin
      .from('site_settings')
      .upsert(
        {
          id: 'default',
          section_media: buildSectionMediaPayload(nextMedia, sliderSlides),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (upsertErr) {
      await deleteFileFromCpanelStorage(saved.relativePath);
      throw upsertErr;
    }

    const prevUrl = existingSlot.imageUrl;
    if (
      prevUrl &&
      prevUrl !== def.defaultImageUrl &&
      prevUrl !== saved.relativePath &&
      !isUrlReferencedElsewhere(nextMedia, sliderSlides, prevUrl, rawKey)
    ) {
      await deleteFileFromCpanelStorage(prevUrl);
    }

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'SECTION_IMAGE_UPLOADED',
      entity_type: 'SITE_SETTINGS',
      entity_id: rawKey,
      details: `Updated section "${rawKey}" image -> ${saved.relativePath}`,
    });

    revalidateSiteSectionPaths();

    return NextResponse.json({
      success: true,
      sectionKey: rawKey,
      slot: nextSlot,
      publicUrl: saved.publicUrl,
      sectionMedia: nextMedia,
    });
  } catch (err: unknown) {
    console.error('Section Image Upload Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Section image upload failed.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const body = await req.json();
    const { mediaMap: currentMedia, sliderSlides, missingColumnError } =
      await fetchCurrentSectionState();
    if (missingColumnError) {
      return NextResponse.json({ error: missingColumnError }, { status: 400 });
    }

    // ---- Reorder Custom Hero Slider Slides ----
    if (body?.action === 'reorder_slider' && Array.isArray(body.orderedIds)) {
      const idSet = body.orderedIds.filter((id: unknown): id is string => typeof id === 'string');
      const byId = new Map(sliderSlides.map((s) => [s.id, s]));
      const nextSlides = idSet
        .map((id: string) => byId.get(id))
        .filter((s: HeroSliderSlide | undefined): s is HeroSliderSlide => Boolean(s));

      // Append any remaining slides not listed in orderedIds just in case
      for (const slide of sliderSlides) {
        if (!nextSlides.some((s: HeroSliderSlide) => s.id === slide.id)) {
          nextSlides.push(slide);
        }
      }

      const { error: upsertErr } = await supabaseAdmin
        .from('site_settings')
        .upsert(
          {
            id: 'default',
            section_media: buildSectionMediaPayload(currentMedia, nextSlides),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (upsertErr) throw upsertErr;
      revalidateSiteSectionPaths();

      return NextResponse.json({ success: true, heroSliderSlides: nextSlides });
    }

    // ---- Update Custom Hero Slider Slide Text/Link ----
    if (body?.action === 'update_slider_slide' && body?.slide?.id) {
      const incoming = body.slide as Partial<HeroSliderSlide>;
      const nextSlides = sliderSlides.map((s) =>
        s.id === incoming.id
          ? {
              ...s,
              title: incoming.title?.trim() || s.title,
              badge: incoming.badge?.trim() || s.badge,
              alt: incoming.alt?.trim() || s.alt,
              linkUrl: incoming.linkUrl?.trim() || s.linkUrl,
            }
          : s
      );

      const { error: upsertErr } = await supabaseAdmin
        .from('site_settings')
        .upsert(
          {
            id: 'default',
            section_media: buildSectionMediaPayload(currentMedia, nextSlides),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (upsertErr) throw upsertErr;
      revalidateSiteSectionPaths();

      return NextResponse.json({ success: true, heroSliderSlides: nextSlides });
    }

    // ---- Update Named Section Text/Copy ----
    const rawKey = typeof body?.sectionKey === 'string' ? body.sectionKey.trim() : '';
    if (!isValidSectionImageKey(rawKey)) {
      return NextResponse.json({ error: 'Invalid website section key.' }, { status: 400 });
    }

    const def = getSectionMediaDefinition(rawKey);
    const existingSlot = currentMedia[rawKey];
    const nextSlot = {
      ...existingSlot,
      alt:
        typeof body?.alt === 'string' && body.alt.trim()
          ? body.alt.trim()
          : existingSlot.alt,
      ...(def.supportsCopy
        ? {
            badge:
              typeof body?.badge === 'string' && body.badge.trim()
                ? body.badge.trim()
                : existingSlot.badge,
            title:
              typeof body?.title === 'string' && body.title.trim()
                ? body.title.trim()
                : existingSlot.title,
            description:
              typeof body?.description === 'string' && body.description.trim()
                ? body.description.trim()
                : existingSlot.description,
          }
        : {}),
    };

    const nextMedia: SectionMediaMap = {
      ...currentMedia,
      [rawKey]: nextSlot,
    };

    const { error: upsertErr } = await supabaseAdmin
      .from('site_settings')
      .upsert(
        {
          id: 'default',
          section_media: buildSectionMediaPayload(nextMedia, sliderSlides),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (upsertErr) throw upsertErr;

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'SECTION_MEDIA_TEXT_UPDATED',
      entity_type: 'SITE_SETTINGS',
      entity_id: rawKey,
      details: `Updated text/alt for section "${rawKey}"`,
    });

    revalidateSiteSectionPaths();

    return NextResponse.json({
      success: true,
      sectionKey: rawKey,
      slot: nextSlot,
      sectionMedia: nextMedia,
    });
  } catch (err: unknown) {
    console.error('Section Text Update Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Section update failed.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const url = new URL(req.url);
    const slideId = url.searchParams.get('slideId')?.trim() || '';
    const rawKey = url.searchParams.get('key')?.trim() || '';

    const { mediaMap: currentMedia, sliderSlides, missingColumnError } =
      await fetchCurrentSectionState();
    if (missingColumnError) {
      return NextResponse.json({ error: missingColumnError }, { status: 400 });
    }

    // ---- Delete Custom Hero Slider Slide ----
    if (slideId) {
      const target = sliderSlides.find((s) => s.id === slideId);
      if (!target) {
        return NextResponse.json({ error: 'Slider image not found.' }, { status: 404 });
      }

      const nextSlides = sliderSlides.filter((s) => s.id !== slideId);
      const { error: upsertErr } = await supabaseAdmin
        .from('site_settings')
        .upsert(
          {
            id: 'default',
            section_media: buildSectionMediaPayload(currentMedia, nextSlides),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

      if (upsertErr) throw upsertErr;

      if (!isUrlReferencedElsewhere(currentMedia, nextSlides, target.imageUrl, undefined, slideId)) {
        await deleteFileFromCpanelStorage(target.imageUrl);
      }

      await supabaseAdmin.from('audit_logs').insert({
        user_id: admin.id === 'local-dev-admin' ? null : admin.id,
        user_name: admin.fullName,
        action: 'HERO_SLIDER_IMAGE_DELETED',
        entity_type: 'SITE_SETTINGS',
        entity_id: slideId,
        details: `Deleted hero slider slide ${target.imageUrl}`,
      });

      revalidateSiteSectionPaths();

      return NextResponse.json({
        success: true,
        heroSliderSlides: nextSlides,
      });
    }

    // ---- Reset Named Section Slot ----
    if (!isValidSectionImageKey(rawKey)) {
      return NextResponse.json({ error: 'Invalid website section key.' }, { status: 400 });
    }

    const def = getSectionMediaDefinition(rawKey);
    const existingSlot = currentMedia[rawKey];
    const defaultSlot = { ...DEFAULT_SECTION_MEDIA[rawKey] };
    const nextMedia: SectionMediaMap = {
      ...currentMedia,
      [rawKey]: defaultSlot,
    };

    const { error: upsertErr } = await supabaseAdmin
      .from('site_settings')
      .upsert(
        {
          id: 'default',
          section_media: buildSectionMediaPayload(nextMedia, sliderSlides),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (upsertErr) throw upsertErr;

    const prevUrl = existingSlot.imageUrl;
    if (
      prevUrl &&
      prevUrl !== def.defaultImageUrl &&
      !isUrlReferencedElsewhere(nextMedia, sliderSlides, prevUrl, rawKey)
    ) {
      await deleteFileFromCpanelStorage(prevUrl);
    }

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'SECTION_IMAGE_RESET',
      entity_type: 'SITE_SETTINGS',
      entity_id: rawKey,
      details: `Reset section "${rawKey}" to default`,
    });

    revalidateSiteSectionPaths();

    return NextResponse.json({
      success: true,
      sectionKey: rawKey,
      slot: defaultSlot,
      sectionMedia: nextMedia,
    });
  } catch (err: unknown) {
    console.error('Section Reset Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Section reset failed.' },
      { status: 500 }
    );
  }
}
