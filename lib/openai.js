const OpenAI = require('openai');

// Story templates config
const STORY_TEMPLATES = {
  toddler: {
    age_range: "2-4 years",
    sentence_length: "short",
    vocabulary: "simple",
    themes: ["animals", "colors", "shapes", "family", "friends"]
  },
  preschool: {
    age_range: "4-6 years",
    sentence_length: "medium",
    vocabulary: "basic",
    themes: ["adventure", "friendship", "learning", "nature", "imagination"]
  },
  early_reader: {
    age_range: "6-8 years",
    sentence_length: "longer",
    vocabulary: "expanded",
    themes: ["mystery", "magic", "school", "sports", "science"]
  }
};

// Fallback template-based story generation
function generateStoryTemplate(character, theme, setting) {
  const stories = {
    adventure: `Once upon a time, there was a brave child named ${character}.

${character} lived near a magical ${setting}. One sunny day, ${character} decided to explore.

In the ${setting}, ${character} found a friendly animal who needed help.

${character} was kind and helped the animal find its way home.

The animal was so happy! They became best friends forever.

The End.`,

    friendship: `This is a story about ${character}, a wonderful friend.

${character} loved to play in the ${setting} every day.

One day, ${character} met someone new who looked lonely.

${character} smiled and said, "Would you like to play with me?"

They played together and had so much fun!

Now ${character} has a new best friend.

The End.`,

    learning: `Meet ${character}, a curious child who loved to learn!

One day in the ${setting}, ${character} discovered something amazing.

${character} asked lots of questions and learned new things.

"Learning is fun!" said ${character} with a big smile.

${character} couldn't wait to learn more tomorrow.

The End.`,

    animals: `${character} loved animals more than anything!

One day in the ${setting}, ${character} met a special animal friend.

The animal showed ${character} how to play and have fun.

${character} learned that animals are amazing friends.

They promised to visit each other every day.

The End.`,

    magic: `${character} discovered something magical in the ${setting}!

Sparkles and stars appeared all around ${character}.

With a wave and a wish, magic happened!

${character} used the magic to help others and spread joy.

The magic will always be in ${character}'s heart.

The End.`,

    space: `${character} dreamed of exploring the ${setting}!

One night, ${character} flew up to the stars.

Amazing planets and friendly aliens said hello!

${character} learned that space is full of wonders.

Back home, ${character} looked up and smiled at the stars.

The End.`
  };

  return stories[theme] || stories.adventure;
}

// Generate story using OpenAI
async function generateStory({ character_name, theme, setting, age_group, character_trait, story_length }) {
  const ageConfig = STORY_TEMPLATES[age_group] || STORY_TEMPLATES.preschool;

  const lengthInstructions = {
    short: "Write a story with EXACTLY 12-15 paragraphs. Each paragraph MUST be 4-5 sentences long. This is approximately 800-1000 words.",
    medium: "Write a story with EXACTLY 18-22 paragraphs. Each paragraph MUST be 5-6 sentences long. This is approximately 1200-1500 words.",
    long: "Write a story with EXACTLY 25-30 paragraphs. Each paragraph MUST be 6-7 sentences long. This is approximately 1800-2200 words."
  };

  const prompt = `Write an engaging and thoughtful children's story for ${ageConfig.age_range} old children.

Story Details:
- Main character: ${character_name} (who is ${character_trait})
- Theme: ${theme}
- Setting: ${setting}
- Sentence length: ${ageConfig.sentence_length}
- Vocabulary level: ${ageConfig.vocabulary}
- Story length: ${lengthInstructions[story_length] || lengthInstructions.medium}

CRITICAL LENGTH REQUIREMENT: This story MUST be LONG and DETAILED. Do NOT write a short story. Follow the paragraph count exactly.

Requirements:
- Create a rich, immersive narrative with vivid descriptions
- Develop the character's personality and emotions throughout the story
- Include meaningful dialogue that reveals character
- Build tension and excitement with a clear story arc (introduction, rising action, climax, falling action, resolution)
- Show the character's ${character_trait} trait through their actions and decisions
- Include sensory details (what they see, hear, feel, smell, taste)
- Add moments of reflection or learning
- Create memorable supporting characters or creatures
- Describe the ${setting} in rich detail
- Use age-appropriate language while being descriptive and engaging
- Each paragraph should be separated by a blank line
- End with "The End."
- Make the story feel complete and satisfying
- DO NOT RUSH THE STORY - take your time to develop the plot fully

Write a captivating, LONG story now:`;

  if (!process.env.OPENAI_API_KEY) {
    return generateStoryTemplate(character_name, theme, setting);
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an award-winning children's author known for creating deeply engaging, thoughtful stories that captivate young readers. Your stories have rich character development, vivid imagery, and meaningful themes that resonate with children and parents alike. You craft narratives that are both entertaining and emotionally resonant. You ALWAYS write LONG, DETAILED stories with many paragraphs. You NEVER write short stories."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.9,
      max_tokens: 4000
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return generateStoryTemplate(character_name, theme, setting);
  }
}

module.exports = { generateStory };
