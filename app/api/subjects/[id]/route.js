import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function DELETE(request, context) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await context.params
    const subject = await prisma.subject.findFirst({
      where: { id: parseInt(id), userId: parseInt(session.user.id) }
    })
    if (!subject) return NextResponse.json({ error: 'Subject not found' }, { status: 404 })

    // Remove subject from notes that use it
    await prisma.note.updateMany({
      where: { userId: parseInt(session.user.id), subject: subject.name },
      data: { subject: '' }
    })

    await prisma.subject.delete({ where: { id: parseInt(id) } })
    return NextResponse.json({ message: 'Subject deleted' })
  } catch (error) {
    console.error('DELETE subject error:', error)
    return NextResponse.json({ error: 'Failed to delete subject' }, { status: 500 })
  }
}