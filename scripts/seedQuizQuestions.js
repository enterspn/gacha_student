import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, writeBatch } from 'firebase/firestore'

// Firebase config (same as in src/firebase/config.js)
const firebaseConfig = {
  apiKey: "AIzaSyDqVxPqJLqJZqJZqJZqJZqJZqJZqJZqJZq",
  authDomain: "classroom-legends.firebaseapp.com",
  projectId: "classroom-legends",
  storageBucket: "classroom-legends.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const QUESTIONS = [
  // Math Questions
  {
    question: '12 × 12 = ?',
    options: ['124', '144', '132', '156'],
    correctIndex: 1,
    category: 'math',
    points: 20
  },
  {
    question: 'พื้นที่สี่เหลี่ยมจัตุรัสด้านละ 5 ซม. = ?',
    options: ['20 ตร.ซม.', '25 ตร.ซม.', '10 ตร.ซม.', '15 ตร.ซม.'],
    correctIndex: 1,
    category: 'math',
    points: 20
  },
  {
    question: '50 ÷ 5 + 10 = ?',
    options: ['15', '20', '25', '30'],
    correctIndex: 1,
    category: 'math',
    points: 20
  },
  {
    question: 'ถ้า x + 7 = 15 แล้ว x = ?',
    options: ['6', '7', '8', '9'],
    correctIndex: 2,
    category: 'math',
    points: 20
  },
  {
    question: 'ปริมาตรของลูกบาศก์ด้านละ 3 ซม. = ?',
    options: ['9 ลบ.ซม.', '18 ลบ.ซม.', '27 ลบ.ซม.', '36 ลบ.ซม.'],
    correctIndex: 2,
    category: 'math',
    points: 20
  },

  // Science Questions
  {
    question: 'ดาวเคราะห์ดวงใดใหญ่ที่สุดในระบบสุริยะ?',
    options: ['ดาวเสาร์', 'ดาวพฤหัสบดี', 'ดาวยูเรนัส', 'ดาวเนปจูน'],
    correctIndex: 1,
    category: 'science',
    points: 20
  },
  {
    question: 'น้ำเดือดที่อุณหภูมิกี่องศาเซลเซียส?',
    options: ['90°C', '95°C', '100°C', '110°C'],
    correctIndex: 2,
    category: 'science',
    points: 20
  },
  {
    question: 'สัตว์ชนิดใดเป็นสัตว์เลือดอุ่น?',
    options: ['งู', 'ปลา', 'นก', 'กบ'],
    correctIndex: 2,
    category: 'science',
    points: 20
  },
  {
    question: 'แสงอาทิตย์ใช้เวลากี่นาทีในการเดินทางมาถึงโลก?',
    options: ['5 นาที', '8 นาที', '12 นาที', '15 นาที'],
    correctIndex: 1,
    category: 'science',
    points: 20
  },
  {
    question: 'ธาตุใดมีสัญลักษณ์ว่า "O"?',
    options: ['ออกซิเจน', 'โอโซน', 'ทองคำ', 'เงิน'],
    correctIndex: 0,
    category: 'science',
    points: 20
  },

  // Thai Language Questions
  {
    question: '"กรุงเทพมหานคร" เป็นเมืองหลวงของประเทศอะไร?',
    options: ['ไทย', 'ลาว', 'กัมพูชา', 'เมียนมา'],
    correctIndex: 0,
    category: 'thai',
    points: 20
  },
  {
    question: 'คำว่า "สวัสดี" มีความหมายว่าอะไร?',
    options: ['ลาก่อน', 'ขอบคุณ', 'สวัสดี/ทักทาย', 'ขอโทษ'],
    correctIndex: 2,
    category: 'thai',
    points: 20
  },
  {
    question: 'ประเทศไทยมีกี่จังหวัด?',
    options: ['75', '76', '77', '78'],
    correctIndex: 2,
    category: 'thai',
    points: 20
  },
  {
    question: 'สัตว์ประจำชาติไทยคืออะไร?',
    options: ['เสือ', 'ช้าง', 'ม้า', 'ควาย'],
    correctIndex: 1,
    category: 'thai',
    points: 20
  },

  // English Questions
  {
    question: 'What is the past tense of "go"?',
    options: ['goed', 'went', 'gone', 'going'],
    correctIndex: 1,
    category: 'english',
    points: 20
  },
  {
    question: 'Which word means "ใหญ่" in English?',
    options: ['Small', 'Big', 'Tall', 'Short'],
    correctIndex: 1,
    category: 'english',
    points: 20
  },
  {
    question: 'How do you spell the number "8"?',
    options: ['Eight', 'Eigt', 'Eigth', 'Eihgt'],
    correctIndex: 0,
    category: 'english',
    points: 20
  },
  {
    question: 'What is the opposite of "hot"?',
    options: ['Warm', 'Cool', 'Cold', 'Freeze'],
    correctIndex: 2,
    category: 'english',
    points: 20
  },

  // Fun/Pop Culture Questions
  {
    question: 'ตัวละครใดเป็นตัวเอกของ One Piece?',
    options: ['Naruto', 'Goku', 'Luffy', 'Ichigo'],
    correctIndex: 2,
    category: 'fun',
    points: 20
  },
  {
    question: 'ใครเป็นนักฟุตบอลที่ได้ Ballon d\'Or มากที่สุด?',
    options: ['Ronaldo', 'Messi', 'Neymar', 'Mbappé'],
    correctIndex: 1,
    category: 'fun',
    points: 20
  },
  {
    question: 'Pokemon ตัวแรกที่ Ash ได้รับคือตัวไหน?',
    options: ['Charmander', 'Squirtle', 'Pikachu', 'Bulbasaur'],
    correctIndex: 2,
    category: 'fun',
    points: 20
  },
  {
    question: 'ในเกม Minecraft บล็อกที่แข็งที่สุดคืออะไร?',
    options: ['Diamond', 'Obsidian', 'Bedrock', 'Netherite'],
    correctIndex: 2,
    category: 'fun',
    points: 20
  },
  {
    question: 'ทีมฟุตบอลใดชนะ World Cup 2022?',
    options: ['ฝรั่งเศส', 'บราซิล', 'อาร์เจนตินา', 'เยอรมนี'],
    correctIndex: 2,
    category: 'fun',
    points: 20
  },
  {
    question: 'ในอนิเมะ Demon Slayer ดาบของ Tanjiro เป็นสีอะไร?',
    options: ['สีแดง', 'สีน้ำเงิน', 'สีเขียว', 'สีดำ'],
    correctIndex: 3,
    category: 'fun',
    points: 20
  },
  {
    question: 'เกม Among Us มีกี่สีให้เลือก?',
    options: ['10', '12', '15', '18'],
    correctIndex: 1,
    category: 'fun',
    points: 20
  }
]

async function seedQuizQuestions() {
  console.log('🎯 Starting quiz questions seed...')
  
  try {
    const batch = writeBatch(db)
    const col = collection(db, 'quiz_questions')
    
    for (let i = 0; i < QUESTIONS.length; i++) {
      const question = QUESTIONS[i]
      const docRef = doc(col, `q${i + 1}`)
      batch.set(docRef, {
        ...question,
        createdAt: new Date().toISOString()
      })
    }
    
    await batch.commit()
    
    console.log(`✅ Successfully seeded ${QUESTIONS.length} quiz questions!`)
    console.log('📊 Categories:')
    console.log(`   - Math: ${QUESTIONS.filter(q => q.category === 'math').length}`)
    console.log(`   - Science: ${QUESTIONS.filter(q => q.category === 'science').length}`)
    console.log(`   - Thai: ${QUESTIONS.filter(q => q.category === 'thai').length}`)
    console.log(`   - English: ${QUESTIONS.filter(q => q.category === 'english').length}`)
    console.log(`   - Fun: ${QUESTIONS.filter(q => q.category === 'fun').length}`)
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding quiz questions:', error)
    process.exit(1)
  }
}

seedQuizQuestions()
