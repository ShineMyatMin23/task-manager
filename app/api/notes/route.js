import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const notes = await prisma.note.findMany({
      where: { userId: parseInt(session.user.id) },
      orderBy: { updatedAt: 'desc' }
    })
    return NextResponse.json(notes)
  } catch (error) {
    console.error('GET notes error:', error)
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    if (!body.title) return NextResponse.json({ error: 'Title is required' }, { status: 400 })

    const note = await prisma.note.create({
      data: {
        title: body.title,
        content: body.content || '',
        subject: body.subject || '',
        tags: body.tags || '',
        userId: parseInt(session.user.id)
      }
    })
    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    console.error('POST note error:', error)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}