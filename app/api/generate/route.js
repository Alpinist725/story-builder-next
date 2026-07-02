import { NextResponse } from 'next/server'
import { generateStory } from '@/lib/openai'
import { saveStory } from '@/lib/db'

export async function POST(request) {
  try {
    const body = await request.json()
    const { character_name, theme, setting, age_group, character_trait, story_length, userId } = body

    if (!character_name || !theme || !setting || !userId) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const story = await generateStory({
      character_name,
      theme,
      setting,
      age_group: age_group || 'preschool',
      character_trait: character_trait || 'brave',
      story_length: story_length || 'medium'
    })

    try {
      const saved = await saveStory(story, body, userId)
      return NextResponse.json({ success: true, story, id: saved.id, created_at: saved.created_at })
    } catch (e) {
      return NextResponse.json({
        success: true,
        story,
        id: Date.now(),
        created_at: new Date().toISOString()
      })
    }
  } catch (error) {
    console.error('Story generation error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate story', details: error.message },
      { status: 500 }
    )
  }
}
