import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// ✅ Latest API Version ব্যবহার করুন
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia' as any,
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { amount, currency, transactionId } = body

    console.log('📥 Creating payment intent:', { amount, currency, transactionId })

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    // ✅ Payment Intent তৈরি করুন
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: currency || 'usd',
      metadata: {
        transactionId: transactionId || 'unknown',
      },
      // ✅ automatic_payment_methods যোগ করুন
      automatic_payment_methods: {
        enabled: true,
      },
    })

    console.log('✅ Payment intent created:', paymentIntent.id)

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error: any) {
    console.error('❌ Error creating payment intent:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create payment intent' },
      { status: 500 }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}