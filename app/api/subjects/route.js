import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const subjects = await prisma.subject.findMany({
      where: { userId: parseInt(session.user.id) },
      orderBy: { createdAt: 'asc' }
    })
    return NextResponse.json(subjects)
  } catch (error) {
    console.error('GET subjects error:', error)
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    if (!body.name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 })

    // Check duplicate
    const existing = await prisma.subject.findFirst({
      where: { name: body.name.trim(), userId: parseInt(session.user.id) }
    })
    if (existing) return NextResponse.json({ error: 'Subject already exists' }, { status: 400 })

    const subject = await prisma.subject.create({
      data: {
        name: body.name.trim(),
        color: body.color || '#1a5c38',
        userId: parseInt(session.user.id)
      }
    })
    return NextResponse.json(subject, { status: 201 })
  } catch (error) {
    console.error('POST subject error:', error)
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
  }
}