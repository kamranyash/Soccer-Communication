import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { callerPlace, tooMany } from '@/lib/rate-limit';
import { SUPPORT_EMAIL } from '@/lib/site';

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(1).max(5000),
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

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

    if (await tooMany('contact', callerPlace())) {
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
      reply_to: email,
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap; background: #f5f5f5; padding: 15px; border-radius: 5px;">${escapeHtml(message)}</p>
        </div>
      `,
      text: `
New Contact Form Submission

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
      `,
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

