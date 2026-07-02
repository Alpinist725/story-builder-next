import { NextResponse } from 'next/server'
import { getStories, deleteAllStories } from '@/lib/db'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    if (!userId) return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 })
    const stories = await getStories(userId)
    return NextResponse.json({ success: true, stories })
  } catch (error) {
    console.error('Error fetching stories:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch stories' }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json()
    const { userId } = body
    if (!userId) return NextResponse.json({ success: false, error: 'User ID required' }, { status: 400 })
    await deleteAllStories(userId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting stories:', error)
    return NextResponse.json({ success: false, error: 'Failed to delete stories' }, { status: 500 })
  }
}
