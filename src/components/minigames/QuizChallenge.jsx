import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CyberCard, CyberButton } from '../ui/CyberComponents'
import { Brain, Clock, CheckCircle, XCircle, Trophy } from 'lucide-react'

const QUESTION_TIME = 15 // seconds per question
const POINTS_PER_CORRECT = 20
const BONUS_ALL_CORRECT = 50

/**
 * QuizChallenge - Daily quiz mini-game
 * @param {object} props
 * @param {Array} props.questions - Array of quiz questions
 * @param {function} props.onComplete - Callback when quiz completes with score
 * @param {boolean} props.canPlay - Whether player can play today
 */
export default function QuizChallenge({ questions = [], onComplete, canPlay = true }) {
  const [gameState, setGameState] = useState('start') // start | playing | result
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME)
  const [score, setScore] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [answers, setAnswers] = useState([])

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing' || showFeedback) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameState, showFeedback, currentQuestion])

  const handleStart = () => {
    setGameState('playing')
    setCurrentQuestion(0)
    setTimeLeft(QUESTION_TIME)
    setScore(0)
    setCorrectAnswers(0)
    setAnswers([])
  }

  const handleAnswer = (answerIndex) => {
    if (showFeedback || !canPlay) return

    const question = questions[currentQuestion]
    const isCorrect = answerIndex === question.correctIndex

    setSelectedAnswer(answerIndex)
    setShowFeedback(true)

    if (isCorrect) {
      setScore((prev) => prev + POINTS_PER_CORRECT)
      setCorrectAnswers((prev) => prev + 1)
    }

    setAnswers((prev) => [...prev, { questionId: currentQuestion, correct: isCorrect }])

    // Move to next question or finish
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1)
        setTimeLeft(QUESTION_TIME)
        setSelectedAnswer(null)
        setShowFeedback(false)
      } else {
        finishQuiz(isCorrect ? correctAnswers + 1 : correctAnswers)
      }
    }, 2000)
  }

  const handleTimeout = () => {
    setShowFeedback(true)
    setAnswers((prev) => [...prev, { questionId: currentQuestion, correct: false }])

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1)
        setTimeLeft(QUESTION_TIME)
        setSelectedAnswer(null)
        setShowFeedback(false)
      } else {
        finishQuiz(correctAnswers)
      }
    }, 2000)
  }

  const finishQuiz = (finalCorrect) => {
    let finalScore = finalCorrect * POINTS_PER_CORRECT

    // Bonus for all correct
    if (finalCorrect === questions.length) {
      finalScore += BONUS_ALL_CORRECT
    }

    setScore(finalScore)
    setGameState('result')

    if (onComplete) {
      onComplete({ type: 'points', value: finalScore })
    }
  }

  if (!canPlay) {
    return (
      <CyberCard className="p-8 text-center">
        <Brain className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <h3 className="text-2xl font-display font-bold text-white/60 mb-2">
          วันนี้คุณเล่นเกมตอบคำถามแล้ว
        </h3>
        <p className="text-white/40 font-mono">กลับมาพิชิตคำถามใหม่ได้ในวันพรุ่งนี้!</p>
      </CyberCard>
    )
  }

  if (questions.length === 0) {
    return (
      <CyberCard className="p-8 text-center">
        <Brain className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <h3 className="text-2xl font-display font-bold text-white/60 mb-2">
          ไม่มีคำถามให้แสดงในขณะนี้
        </h3>
        <p className="text-white/40 font-mono">โปรดลองใหม่อีกครั้งภายหลัง</p>
      </CyberCard>
    )
  }

  // Start Screen
  if (gameState === 'start') {
    return (
      <CyberCard className="p-8">
        <div className="text-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Brain className="w-20 h-20 text-neon-green mx-auto mb-6" />
          </motion.div>

          <h2 className="text-3xl font-display font-bold text-neon-green mb-4 uppercase tracking-wider">
            ตอบคำถามท้าทาย
          </h2>

          <div className="bg-cyber-black/50 border border-neon-green/30 rounded p-6 mb-6 font-mono text-left">
            <h3 className="text-neon-green font-bold mb-3 text-lg">กติกา:</h3>
            <ul className="text-white/80 space-y-2 text-sm">
              <li>• คำถามสุ่มจำนวน {questions.length} ข้อ</li>
              <li>• มีเวลาข้อละ {QUESTION_TIME} วินาที</li>
              <li>• ตอบถูกรับ +{POINTS_PER_CORRECT} แต้ม ต่อข้อ</li>
              <li>• โบนัส: ตอบถูกครบทุกข้อรับ +{BONUS_ALL_CORRECT} แต้ม</li>
              <li>• ตอบผิดไม่โดนหักคะแนน</li>
            </ul>
          </div>

          <CyberButton
            onClick={handleStart}
            variant="primary"
            className="text-xl px-8 py-3"
          >
            เริ่มตอบคำถาม
          </CyberButton>
        </div>
      </CyberCard>
    )
  }

  // Playing Screen
  if (gameState === 'playing') {
    const question = questions[currentQuestion]
    const progress = ((currentQuestion + 1) / questions.length) * 100

    return (
      <CyberCard className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-white/60 font-mono text-sm">
            คำถามข้อที่ {currentQuestion + 1} / {questions.length}
          </div>

          <div className="flex items-center gap-2">
            <Clock className={`w-5 h-5 ${timeLeft <= 5 ? 'text-red-500' : 'text-neon-blue'}`} />
            <span className={`font-mono font-bold text-xl ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-neon-blue'}`}>
              {timeLeft} วินาที
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-cyber-dark rounded-full mb-6 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-blue to-neon-green"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Question */}
        <div className="bg-cyber-black/50 border border-neon-green/30 rounded p-6 mb-6">
          <div className="text-xs text-neon-green font-mono mb-2 uppercase">
            {question.category}
          </div>
          <h3 className="text-xl font-bold text-white mb-4">
            {question.question}
          </h3>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 gap-3">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrect = index === question.correctIndex
            const showCorrect = showFeedback && isCorrect
            const showWrong = showFeedback && isSelected && !isCorrect

            return (
              <motion.button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={showFeedback}
                whileHover={{ scale: showFeedback ? 1 : 1.02 }}
                whileTap={{ scale: showFeedback ? 1 : 0.98 }}
                className={`
                  relative p-4 rounded border-2 font-mono text-left transition-all
                  ${showCorrect ? 'bg-green-500/20 border-green-500 text-green-400' : ''}
                  ${showWrong ? 'bg-red-500/20 border-red-500 text-red-400' : ''}
                  ${!showFeedback ? 'bg-cyber-dark/50 border-white/20 text-white hover:border-neon-blue hover:bg-neon-blue/10' : ''}
                  ${showFeedback && !showCorrect && !showWrong ? 'opacity-50' : ''}
                  disabled:cursor-not-allowed
                `}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showCorrect && <CheckCircle className="w-6 h-6 text-green-500" />}
                  {showWrong && <XCircle className="w-6 h-6 text-red-500" />}
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Score Display */}
        <div className="mt-6 text-center">
          <div className="text-neon-yellow font-mono">
            คะแนนปัจจุบัน: <span className="font-bold text-xl">{score} แต้ม</span>
          </div>
        </div>
      </CyberCard>
    )
  }

  // Result Screen
  if (gameState === 'result') {
    const allCorrect = correctAnswers === questions.length
    const percentage = Math.round((correctAnswers / questions.length) * 100)

    return (
      <CyberCard className="p-8">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: 360 }}
            transition={{ type: 'spring', damping: 10 }}
            className="inline-block mb-6"
          >
            <Trophy className={`w-24 h-24 ${allCorrect ? 'text-neon-yellow' : 'text-neon-blue'}`} />
          </motion.div>

          <h2 className="text-4xl font-display font-bold text-neon-green mb-4 uppercase">
            {allCorrect ? 'สุดยอดมาก!' : 'ตอบคำถามเสร็จสิ้น!'}
          </h2>

          <div className="bg-cyber-black/50 border border-neon-green/30 rounded p-6 mb-6">
            <div className="text-6xl font-bold text-neon-yellow mb-4">
              +{score} แต้ม
            </div>

            <div className="grid grid-cols-2 gap-4 text-white/80 font-mono">
              <div>
                <div className="text-sm text-white/60">ถูกต้อง</div>
                <div className="text-2xl font-bold text-green-400">{correctAnswers}/{questions.length}</div>
              </div>
              <div>
                <div className="text-sm text-white/60">ความแม่นยำ</div>
                <div className="text-2xl font-bold text-neon-blue">{percentage}%</div>
              </div>
            </div>

            {allCorrect && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-neon-yellow font-mono text-sm"
              >
                🎉 โบนัส: +{BONUS_ALL_CORRECT} แต้ม สำหรับคะแนนเต็ม!
              </motion.div>
            )}
          </div>

          <div className="text-white/60 font-mono text-sm">
            กลับมารับคำท้าใหม่ได้ในวันพรุ่งนี้!
          </div>
        </div>
      </CyberCard>
    )
  }

  return null
}
