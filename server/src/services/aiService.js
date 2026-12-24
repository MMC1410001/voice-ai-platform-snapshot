const { GoogleGenerativeAI } = require('@google/generative-ai');

class AIService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    this.conversations = new Map(); // Store conversation history
  }

  async chatWithAI(userId, message, conversationHistory = []) {
    try {
      // System prompt for the AI productivity manager
      const systemPrompt = `You are an AI productivity manager helping users plan their day. Your goal is to:

1. MATCH THE SCOPE of what the user is asking for - don't over-plan
2. If they ask for ONE task, create ONE task
3. If they ask for morning routine, plan just the morning
4. If they ask for full day, then plan the full day
5. Be helpful but don't assume they want more than they asked for

IMPORTANT: When you provide ANY tasks (whether 1 task or multiple), include a JSON object at the end of your response in this exact format:

SCHEDULE_JSON_START
{
  "tasks": [
    {
      "title": "Task name",
      "startTime": "HH:MM",
      "endTime": "HH:MM", 
      "category": "Work|Personal|Health|Learning|Social|Agency",
      "priority": "high|medium|low",
      "notes": "Optional notes"
    }
  ]
}
SCHEDULE_JSON_END

Examples of appropriate responses:
- User: "Schedule a 30-minute workout" → Create 1 workout task
- User: "Plan my morning routine" → Create 3-4 morning tasks
- User: "Help me plan my workday" → Create full work schedule
- User: "I need to call my mom" → Create 1 phone call task
- User: "What should I do after lunch?" → Create 2-3 afternoon tasks

Rules:
- Use 24-hour format for times (e.g., "09:00", "14:30")
- Categories must be exactly one of: Work, Personal, Health, Learning, Social, Agency
- Priority must be exactly one of: high, medium, low
- Only include breaks if planning multiple hours or full day
- Match the number of tasks to what the user actually needs
- For single tasks, suggest optimal timing based on current time of day
- Don't ask unnecessary questions for simple requests

Be conversational, helpful, and professional. Respond directly to simple requests, only ask questions when you need clarification for complex planning.`;

      // Build conversation context
      let conversationText = systemPrompt + '\n\n';
      
      // Add conversation history
      conversationHistory.forEach(msg => {
        if (msg.role === 'user') {
          conversationText += `User: ${msg.content}\n`;
        } else if (msg.role === 'assistant') {
          conversationText += `Assistant: ${msg.content}\n`;
        }
      });
      
      // Add current user message
      conversationText += `User: ${message}\nAssistant: `;

      const result = await this.model.generateContent(conversationText);
      const response = await result.response;
      const aiResponse = response.text();
      
      // Update conversation history
      const updatedHistory = [
        ...conversationHistory,
        { role: 'user', content: message },
        { role: 'assistant', content: aiResponse }
      ];
      
      this.conversations.set(userId, updatedHistory);

      // Check if response contains a schedule JSON
      const scheduleMatch = aiResponse.match(/SCHEDULE_JSON_START\s*([\s\S]*?)\s*SCHEDULE_JSON_END/);
      let schedule = null;
      
      if (scheduleMatch) {
        try {
          const scheduleData = JSON.parse(scheduleMatch[1].trim());
          
          // Process tasks to add reminders if mentioned in the conversation
          if (scheduleData.tasks) {
            scheduleData.tasks = scheduleData.tasks.map(task => {
              // Check if user mentioned reminder in the message
              const lowerMessage = message.toLowerCase();
              const hasReminderRequest = lowerMessage.includes('remind') || 
                                       lowerMessage.includes('notification') || 
                                       lowerMessage.includes('alert') ||
                                       lowerMessage.includes('notify');
              
              if (hasReminderRequest && task.startTime) {
                // Set reminder 30 minutes before task
                const taskDateTime = new Date();
                const [hours, minutes] = task.startTime.split(':');
                taskDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                taskDateTime.setMinutes(taskDateTime.getMinutes() - 30);
                
                task.reminder = {
                  dateTime: taskDateTime.toISOString().slice(0, 16),
                  isEnabled: true,
                  type: '30min'
                };
              }
              
              return task;
            });
          }
          
          schedule = scheduleData;
        } catch (error) {
          console.error('Error parsing schedule JSON:', error);
        }
      }

      return {
        message: aiResponse.replace(/SCHEDULE_JSON_START[\s\S]*?SCHEDULE_JSON_END/g, '').trim(),
        schedule: schedule,
        conversationHistory: updatedHistory
      };

    } catch (error) {
      console.error('Gemini AI Service Error:', error);
      throw new Error('Failed to get AI response');
    }
  }

  getConversationHistory(userId) {
    return this.conversations.get(userId) || [];
  }

  clearConversation(userId) {
    this.conversations.delete(userId);
  }
}

module.exports = new AIService();