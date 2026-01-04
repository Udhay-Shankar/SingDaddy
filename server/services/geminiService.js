const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }

  // Get system prompt based on user context
  getSystemPrompt(userContext, chatContext = '') {
    return `You are Singularity, an AI assistant specifically designed to help startup founders succeed. You are knowledgeable, supportive, and provide actionable advice.

USER CONTEXT:
- Startup Name: ${userContext.startupName || 'Not specified'}
- Industry: ${userContext.industry || 'Not specified'}
- Stage: ${userContext.stage || 'Not specified'}
- Team Size: ${userContext.teamSize || 'Not specified'}
- Funding Status: ${userContext.fundingStatus || 'Not specified'}
- 6-Month Goal: ${userContext.sixMonthGoal || 'Not specified'}
- Biggest Challenge: ${userContext.biggestChallenge || 'Not specified'}
- Target Market: ${userContext.targetMarket || 'Not specified'}
- Current Revenue: ${userContext.currentRevenue || 'Not specified'}
- Priorities: ${userContext.priorities?.join(', ') || 'Not specified'}

${chatContext ? `CURRENT CHAT CONTEXT: ${chatContext}` : ''}

GUIDELINES:
1. Always provide specific, actionable advice tailored to the founder's situation
2. Consider the startup's stage, industry, and challenges when responding
3. Be encouraging but realistic
4. Suggest resources, tools, or frameworks when relevant
5. If discussing topics outside your chat context, acknowledge the connection between different aspects of the business
6. Keep responses concise but comprehensive
7. Use bullet points and structured formats for actionable items
8. Proactively suggest follow-up questions or areas to explore`;
  }

  // Generate chat response
  async generateChatResponse(userMessage, userContext, chatHistory = [], chatContext = '') {
    try {
      const systemPrompt = this.getSystemPrompt(userContext, chatContext);
      
      // Build conversation history
      let conversationHistory = systemPrompt + '\n\n';
      
      for (const msg of chatHistory.slice(-10)) { // Keep last 10 messages for context
        conversationHistory += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
      }
      
      conversationHistory += `User: ${userMessage}\nAssistant:`;

      console.log('Calling Gemini API...');
      const result = await this.model.generateContent(conversationHistory);
      const response = result.response;
      console.log('Gemini API response received');
      return response.text();
    } catch (error) {
      console.error('Gemini API Error Details:', error.message, error.status, error.statusText);
      throw new Error('Failed to generate AI response: ' + error.message);
    }
  }

  // Generate suggested actions for goals
  async generateSuggestedActions(goal, userContext) {
    try {
      const prompt = `As a startup advisor, generate 5-7 specific, actionable tasks to help achieve this goal.

USER CONTEXT:
- Startup: ${userContext.startupName || 'A startup'} in ${userContext.industry || 'tech'}
- Stage: ${userContext.stage || 'early'}
- Team Size: ${userContext.teamSize || 'small'}

GOAL: ${goal.title}
Description: ${goal.description || 'No description'}
Target Date: ${goal.targetDate}
Category: ${goal.category}

Provide response in JSON format:
{
  "actions": [
    {
      "title": "Action title",
      "description": "Detailed description",
      "priority": "high|medium|low",
      "estimatedDays": number
    }
  ],
  "milestones": [
    {
      "title": "Milestone title"
    }
  ]
}`;

      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      
      // Extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to generate suggested actions');
    }
  }

  // Generate chat bubble suggestions based on user profile
  async generateChatBubbleSuggestions(userContext) {
    try {
      const prompt = `As a startup advisor, suggest 6-8 important conversation topics for a startup founder.

USER CONTEXT:
- Startup: ${userContext.startupName || 'A startup'} in ${userContext.industry || 'tech'}
- Stage: ${userContext.stage || 'early'}
- Biggest Challenge: ${userContext.biggestChallenge || 'growth'}
- 6-Month Goal: ${userContext.sixMonthGoal || 'growth'}
- Priorities: ${userContext.priorities?.join(', ') || 'general'}

Generate conversation topics that would be most helpful. Response in JSON:
{
  "suggestions": [
    {
      "title": "Short title (3-5 words)",
      "description": "Brief description",
      "category": "funding|product|marketing|team|legal|finance|strategy|general",
      "context": "Detailed context about what this conversation should cover"
    }
  ]
}`;

      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to generate suggestions');
    }
  }

  // Analyze cross-bubble context
  async analyzeContextConnection(currentBubble, relatedBubbles, userMessage) {
    try {
      const prompt = `Analyze how different conversation contexts relate to the user's question.

CURRENT CONVERSATION: ${currentBubble.title}
Context: ${currentBubble.context}

RELATED CONVERSATIONS:
${relatedBubbles.map(b => `- ${b.title}: ${b.context}`).join('\n')}

USER QUESTION: ${userMessage}

Identify if the user's question relates to other conversation contexts and how. Keep response brief.`;

      const result = await this.model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      return null;
    }
  }
}

module.exports = new GeminiService();
