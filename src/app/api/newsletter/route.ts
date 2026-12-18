import { NextRequest, NextResponse } from 'next/server';
import { saveSiteLead } from '@/lib/site-lead';
import { readVisitorIp } from '@/lib/visitor-ip';

/**
 * Inscription à la newsletter du site : enregistrée dans le CRM TriggerFlow
 * (fiche prospect + note « Inscription newsletter », sans notification).
 */

interface NewsletterBody {
  email: string;
  honeypot?: string;
  locale?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: NewsletterBody = await request.json();
    const { email, honeypot, locale = 'fr' } = body;

    // Honeypot check — if filled, silently reject
    if (honeypot) {
      return NextResponse.json({ success: true });
    }

    // Email validation
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'invalid_email' },
        { status: 400 }
      );
    }

    const saved = await saveSiteLead(
      { email: email.trim().toLowerCase(), goal: 'newsletter', source: 'newsletter', locale: locale === 'en' ? 'en' : 'fr' },
      readVisitorIp(request),
    );

    if (saved.ok) {
      return NextResponse.json({ success: true });
    }

    // Jamais l'adresse dans le journal : seulement la nature de l'échec.
    console.error('[newsletter] Inscription NON enregistrée dans TriggerFlow:', saved.reason, saved.status ?? '');

    // En développement sans backend configuré, on laisse passer pour ne pas bloquer le travail sur le
    // formulaire. En production, un succès sans enregistrement masquerait la panne.
    if (saved.reason === 'not_configured' && process.env.NODE_ENV !== 'production') {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: saved.reason === 'not_configured' ? 'not_configured' : 'api_error' },
      { status: saved.reason === 'not_configured' ? 503 : 500 }
    );
  } catch (error) {
    console.error('[newsletter] Error:', error);
    return NextResponse.json(
      { success: false, error: 'server_error' },
      { status: 500 }
    );
  }
}
