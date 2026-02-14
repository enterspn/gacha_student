import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, CheckCircle, XCircle, Ban, History } from 'lucide-react';
import { CyberCard } from '../ui/CyberComponents';
import { getTradeHistory, getCharacterById } from '../../firebase/services';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';

const TradeHistory = ({ studentId }) => {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTrade, setExpandedTrade] = useState(null);

  useEffect(() => {
    loadTradeHistory();
  }, [studentId]);

  const loadTradeHistory = async () => {
    try {
      setLoading(true);
      const history = await getTradeHistory(studentId, 20);

      // Load character and student details for each trade
      const tradesWithDetails = await Promise.all(
        history.map(async (trade) => {
          const [offeredChar, requestedChar, fromStudent, toStudent] = await Promise.all([
            getCharacterById(trade.offeredCharId),
            getCharacterById(trade.requestedCharId),
            getStudentByDocId(trade.fromStudentId),
            getStudentByDocId(trade.toStudentId)
          ]);

          return {
            ...trade,
            offeredChar,
            requestedChar,
            fromStudent,
            toStudent
          };
        })
      );

      setTrades(tradesWithDetails);
    } catch (error) {
      console.error('Error loading trade history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStudentByDocId = async (docId) => {
    const docRef = doc(db, 'students', docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 5: return 'text-neon-yellow';
      case 4: return 'text-neon-purple';
      case 3: return 'text-slate-400';
      default: return 'text-white';
    }
  };

  const getRarityStars = (rarity) => {
    return '★'.repeat(rarity);
  };

  const getStatusConfig = (status) => {
    const configs = {
      accepted: {
        icon: CheckCircle,
        text: 'สำเร็จแล้ว',
        color: 'text-green-400',
        bgColor: 'bg-green-400/10',
        borderColor: 'border-green-400/30'
      },
      rejected: {
        icon: XCircle,
        text: 'ปฏิเสธแล้ว',
        color: 'text-red-400',
        bgColor: 'bg-red-400/10',
        borderColor: 'border-red-400/30'
      },
      cancelled: {
        icon: Ban,
        text: 'ยกเลิกแล้ว',
        color: 'text-slate-400',
        bgColor: 'bg-slate-400/10',
        borderColor: 'border-slate-400/30'
      }
    };
    return configs[status] || configs.cancelled;
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('th-TH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <CyberCard key={i} className="animate-pulse">
            <div className="h-24 bg-white/5 rounded"></div>
          </CyberCard>
        ))}
      </div>
    );
  }

  if (trades.length === 0) {
    return (
      <CyberCard className="text-center py-12">
        <History className="w-12 h-12 text-white/20 mx-auto mb-4" />
        <div className="font-display text-lg text-white/40 uppercase">ไม่มีประวัติการแลกเปลี่ยน</div>
        <div className="font-mono text-sm text-white/30 mt-2">
          ประวัติการแลกเปลี่ยนที่เสร็จสมบูรณ์ ปฏิเสธ หรือยกเลิก จะปรากฏที่นี่
        </div>
      </CyberCard>
    );
  }

  return (
    <div className="space-y-4">
      {trades.map((trade) => {
        const statusConfig = getStatusConfig(trade.status);
        const StatusIcon = statusConfig.icon;
        const isSent = trade.type === 'sent';
        const isExpanded = expandedTrade === trade.id;
        const partner = isSent ? trade.toStudent : trade.fromStudent;

        return (
          <motion.div
            key={trade.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <CyberCard
              className={`cursor-pointer hover:border-neon-blue/50 transition-all ${isExpanded ? 'border-neon-blue/50' : ''
                }`}
              onClick={() => setExpandedTrade(isExpanded ? null : trade.id)}
            >
              {/* Compact View */}
              <div className="flex items-center justify-between gap-4">
                {/* Status Badge */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded ${statusConfig.bgColor} border ${statusConfig.borderColor}`}>
                  <StatusIcon className={`w-4 h-4 ${statusConfig.color}`} />
                  <span className={`font-mono text-xs uppercase ${statusConfig.color}`}>
                    {statusConfig.text}
                  </span>
                </div>

                {/* Trade Summary */}
                <div className="flex-1 flex items-center gap-3">
                  {/* Offered Character Thumbnail */}
                  <div className="relative w-12 h-16 rounded overflow-hidden border border-white/10">
                    <img
                      src={trade.offeredChar?.imageUrl}
                      alt={trade.offeredChar?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <ArrowLeftRight className="w-4 h-4 text-neon-blue flex-shrink-0" />

                  {/* Requested Character Thumbnail */}
                  <div className="relative w-12 h-16 rounded overflow-hidden border border-white/10">
                    <img
                      src={trade.requestedChar?.imageUrl}
                      alt={trade.requestedChar?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Partner Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm text-white/60">
                      {isSent ? 'ถึง:' : 'จาก:'}{' '}
                      <span className={isSent ? 'text-neon-pink' : 'text-neon-blue'}>
                        {partner?.name}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-white/40">
                      {formatDate(trade.updatedAt || trade.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Expand Indicator */}
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-white/40"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </div>

              {/* Expanded View */}
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-white/10"
                >
                  <div className="grid grid-cols-2 gap-6">
                    {/* Offered Character Details */}
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-white/40 uppercase">
                        {isSent ? 'คุณเสนอ' : 'อีกฝ่ายเสนอ'}
                      </div>
                      <div className="relative aspect-[3/4] rounded overflow-hidden border border-white/10">
                        <img
                          src={trade.offeredChar?.imageUrl}
                          alt={trade.offeredChar?.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <div className={`font-display text-sm ${getRarityColor(trade.offeredChar?.rarity)} mb-1`}>
                            {getRarityStars(trade.offeredChar?.rarity)}
                          </div>
                          <div className="font-display text-white">
                            {trade.offeredChar?.name}
                          </div>
                          <div className="font-mono text-xs text-white/60 capitalize">
                            {trade.offeredChar?.theme}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Requested Character Details */}
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-white/40 uppercase">
                        {isSent ? 'คุณต้องการ' : 'อีกฝ่ายต้องการ'}
                      </div>
                      <div className="relative aspect-[3/4] rounded overflow-hidden border border-white/10">
                        <img
                          src={trade.requestedChar?.imageUrl}
                          alt={trade.requestedChar?.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <div className={`font-display text-sm ${getRarityColor(trade.requestedChar?.rarity)} mb-1`}>
                            {getRarityStars(trade.requestedChar?.rarity)}
                          </div>
                          <div className="font-display text-white">
                            {trade.requestedChar?.name}
                          </div>
                          <div className="font-mono text-xs text-white/60 capitalize">
                            {trade.requestedChar?.theme}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Trade Details */}
                  <div className="mt-4 p-3 bg-white/5 rounded space-y-1 font-mono text-xs">
                    <div className="flex justify-between text-white/60">
                      <span>คู่ค้า:</span>
                      <span className="text-white">{partner?.name} ({partner?.studentId})</span>
                    </div>
                    <div className="flex justify-between text-white/60">
                      <span>สร้างเมื่อ:</span>
                      <span className="text-white">{formatDate(trade.createdAt)}</span>
                    </div>
                    {trade.completedAt && (
                      <div className="flex justify-between text-white/60">
                        <span>สำเร็จเมื่อ:</span>
                        <span className="text-white">{formatDate(trade.completedAt)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-white/60">
                      <span>สถานะ:</span>
                      <span className={statusConfig.color}>{statusConfig.text}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </CyberCard>
          </motion.div>
        );
      })}
    </div>
  );
};

export default TradeHistory;
