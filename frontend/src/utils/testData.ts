// Test data loader for MindDaily app
// Email: test@gmail.com | Password: 123456

export const loadTestData = () => {
  // Test user credentials
  const testUser = {
    email: 'test@gmail.com',
    password: '123456',
    name: 'Test User',
    role: 'User',
    id: 'test-user-001'
  };

  // Store test user
  localStorage.setItem('currentUser', JSON.stringify(testUser));

  // Sample journal entries
  const sampleJournalEntries = [
    {
      id: 'journal-001',
      date: new Date('2025-09-16'),
      title: 'Gratitude',
      content: 'Today I felt grateful for my supportive family. It\'s amazing how much strength I draw from knowing they\'re there for me. Even on difficult days, their love reminds me of what truly matters. I spent some quiet time reflecting on all the little moments of kindness I received today.',
      mood: 'excellent',
      tags: ['gratitude', 'family', 'reflection'],
      isLocked: false,
      createdAt: new Date('2025-09-16T09:30:00'),
      updatedAt: new Date('2025-09-16T09:30:00')
    },
    {
      id: 'journal-002',
      date: new Date('2025-09-17'),
      title: 'Stressful Day',
      content: 'Workload was overwhelming, but I managed to complete everything. There were moments when I felt like I was drowning in tasks, but I took some deep breaths and prioritized what needed to be done first. By the end of the day, I felt accomplished despite the stress. Sometimes we\'re stronger than we think.',
      mood: 'difficult',
      tags: ['work', 'stress', 'accomplishment', 'resilience'],
      isLocked: false,
      createdAt: new Date('2025-09-17T18:45:00'),
      updatedAt: new Date('2025-09-17T18:45:00')
    },
    {
      id: 'journal-003',
      date: new Date('2025-09-18'),
      title: 'Peaceful Evening',
      content: 'Had a wonderfully peaceful evening reading by the window. The rain against the glass created such a soothing soundtrack. I finished a chapter of my favorite book and felt completely present in the moment. These quiet moments are becoming so precious to me.',
      mood: 'good',
      tags: ['peace', 'reading', 'mindfulness', 'self-care'],
      isLocked: false,
      createdAt: new Date('2025-09-18T20:15:00'),
      updatedAt: new Date('2025-09-18T20:15:00')
    }
  ];

  // Sample breakdown entries
  const sampleBreakdownEntries = [
    {
      id: 'breakdown-001',
      scenario: 'panic_attack',
      content: 'Heart racing, couldn\'t focus for 10 minutes. Everything felt overwhelming and I couldn\'t catch my breath. Used the 4-7-8 breathing technique and it helped me calm down gradually. Writing this down helps me process what happened.',
      intensity: 'high',
      timestamp: new Date('2025-09-15T14:20:00'),
      voiceNote: 'placeholder_audio_1.mp3',
      copingUsed: ['Breathing', 'Voice Note', 'Writing']
    },
    {
      id: 'breakdown-002',
      scenario: 'anxiety_spike',
      content: 'Felt anxious before my meeting, breathing exercises helped. The anticipation was worse than the actual event. I\'m learning to recognize these patterns and use my tools before the anxiety gets too intense.',
      intensity: 'moderate',
      timestamp: new Date('2025-09-17T10:30:00'),
      voiceNote: 'placeholder_audio_2.mp3',
      copingUsed: ['Breathing', 'Voice Note']
    },
    {
      id: 'breakdown-003',
      scenario: 'overwhelming_stress',
      content: 'Everything felt like too much today. Work deadlines, personal commitments, and just the general pressure of life. I took a step back and used the grounding technique to bring myself back to the present moment.',
      intensity: 'moderate',
      timestamp: new Date('2025-09-18T16:45:00'),
      copingUsed: ['Grounding', 'Writing']
    }
  ];

  // Sample mood check entries
  const sampleMoodEntries = [
    {
      id: 'mood-001',
      date: '2025-09-16',
      overallMood: 'grateful',
      energyLevel: 8,
      stressLevel: 3,
      sleepQuality: 'good',
      gratitude: 'Grateful for family support and a peaceful day',
      challenges: 'Minor work stress but nothing overwhelming',
      selfCare: ['Reading', 'Meditation'],
      suggestions: ['Continue mindfulness practice', 'Schedule more family time']
    },
    {
      id: 'mood-002',
      date: '2025-09-17',
      overallMood: 'stressed',
      energyLevel: 6,
      stressLevel: 7,
      sleepQuality: 'fair',
      gratitude: 'Grateful for completing all my work tasks',
      challenges: 'Heavy workload and tight deadlines',
      selfCare: ['Exercise', 'Music'],
      suggestions: ['Take regular breaks', 'Practice stress management techniques']
    },
    {
      id: 'mood-003',
      date: '2025-09-18',
      overallMood: 'content',
      energyLevel: 7,
      stressLevel: 4,
      sleepQuality: 'excellent',
      gratitude: 'Peaceful evening and good rest',
      challenges: 'Some lingering work thoughts',
      selfCare: ['Reading', 'Rest', 'Nature'],
      suggestions: ['Maintain evening routine', 'Continue reading practice']
    }
  ];

  // Store all test data
  localStorage.setItem('journalEntries', JSON.stringify(sampleJournalEntries));
  localStorage.setItem('breakdownEntries', JSON.stringify(sampleBreakdownEntries));
  localStorage.setItem('moodEntries', JSON.stringify(sampleMoodEntries));

  console.log('✅ Test data loaded successfully!');
  console.log('🔑 Test Account: test@gmail.com | Password: 123456');
  
  return {
    user: testUser,
    journalEntries: sampleJournalEntries,
    breakdownEntries: sampleBreakdownEntries,
    moodEntries: sampleMoodEntries
  };
};

// Auto-load test data on first app load
export const initializeTestData = () => {
  const hasTestData = localStorage.getItem('testDataLoaded');
  if (!hasTestData) {
    loadTestData();
    localStorage.setItem('testDataLoaded', 'true');
  }
};