import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { callerPlace, tooMany } from '@/lib/rate-limit';
import { SUPPORT_EMAIL } from '@/lib/site';
import { contactEmail } from '@/lib/account-emails';

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(1).max(5000),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = contactSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Fill in every field and check your email address.' },
        { status: 400 }
      );
    }
    const { name, email, subject, message } = parsed.data;

    if (await tooMany('contact', await callerPlace())) {
      return NextResponse.json({ error: 'You’ve sent a few messages already. Try again in an hour.' }, { status: 429 });
    }

    if (!process.env.RESEND_API_KEY) {
      console.error('[contact] Missing RESEND_API_KEY');
      return NextResponse.json(
        { error: 'Email service is not configured' },
        { status: 500 }
      );
    }

    if (!process.env.EMAIL_FROM) {
      console.error('[contact] Missing EMAIL_FROM');
      return NextResponse.json(
        { error: 'Email service is not configured' },
        { status: 500 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error: sendError } = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: SUPPORT_EMAIL,
      replyTo: email,
      ...contactEmail({ name, email, subject, message }),
    });

    // Resend reports a rejected email here instead of throwing.
    if (sendError) throw sendError;

    return NextResponse.json({ message: 'Message sent successfully' });
  } catch (error: any) {
    console.error('[contact] Error sending contact email', {
      message: error?.message,
      name: error?.name,
      status: error?.status,
      body: error?.response?.data || error
    });
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

