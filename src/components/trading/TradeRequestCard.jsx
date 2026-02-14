import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Check, X, Clock, CheckCircle, XCircle, Ban } from 'lucide-react';
import { CyberCard, CyberButton } from '../ui/CyberComponents';
import { getCharacterById, getStudent } from '../../firebase/services';

const TradeRequestCard = ({ trade, onAccept, onReject, onCancel, currentUserId }) => {
  const [offeredChar, setOfferedChar] = useState(null);
  const [requestedChar, setRequestedChar] = useState(null);
  const [fromStudent, setFromStudent] = useState(null);
  const [toStudent, setToStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTradeDetails();
  }, [trade]);

  const loadTradeDetails = async () => {
    try {
      setLoading(true);
      const [offered, requested, from, to] = await Promise.all([
        getCharacterById(trade.offeredCharId),
        getCharacterById(trade.requestedCharId),
        getStudentByDocId(trade.fromStudentId),
        getStudentByDocId(trade.toStudentId)
      ]);

      setOfferedChar(offered);
      setRequestedChar(requested);
      setFromStudent(from);
      setToStudent(to);
    } catch (error) {
      console.error('Error loading trade details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStudentByDocId = async (docId) => {
    // Get student by document ID
    const { getDoc, doc } = await import('firebase/firestore');
    const { db } = await import('../../firebase/config');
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

  const getStatusBadge = () => {
    const badges = {
      pending: { icon: Clock, text: 'รอดำเนินการ', color: 'text-neon-blue border-neon-blue' },
      accepted: { icon: CheckCircle, text: 'ยอมรับแล้ว', color: 'text-green-400 border-green-400' },
      rejected: { icon: XCircle, text: 'ปฏิเสธแล้ว', color: 'text-red-400 border-red-400' },
      cancelled: { icon: Ban, text: 'ยกเลิกแล้ว', color: 'text-slate-400 border-slate-400' }
    };

    const badge = badges[trade.status] || badges.pending;
    const Icon = badge.icon;

    return (
      <div className={`flex items-center gap-2 px-3 py-1 border ${badge.color} rounded-sm font-mono text-xs uppercase`}>
        <Icon className="w-3 h-3" />
        {badge.text}
      </div>
    );
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'เมื่อสักครู่';
    if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
    if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
    if (diffDays < 7) return `${diffDays} วันที่แล้ว`;
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <CyberCard className="animate-pulse">
        <div className="h-48 bg-white/5 rounded"></div>
      </CyberCard>
    );
  }

  if (!offeredChar || !requestedChar || !fromStudent || !toStudent) {
    return (
      <CyberCard>
        <div className="text-red-400 font-mono text-sm">เกิดข้อผิดพลาดในการโหลดข้อมูลการแลกเปลี่ยน</div>
      </CyberCard>
    );
  }

  const isSent = trade.type === 'sent';
  const isReceived = trade.type === 'received';
  const isPending = trade.status === 'pending';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <CyberCard className="hover:border-neon-blue/50 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="font-mono text-sm text-white/60">
            {isSent ? (
              <>ถึง: <span className="text-neon-pink">{toStudent.name}</span></>
            ) : (
              <>จาก: <span className="text-neon-blue">{fromStudent.name}</span></>
            )}
          </div>
          {getStatusBadge()}
        </div>

        {/* Trade Preview */}
        <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center mb-4">
          {/* Offered Character */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-white/40 uppercase">
              {isSent ? 'คุณเสนอ' : 'อีกฝ่ายเสนอ'}
            </div>
            <div className="relative aspect-[3/4] rounded overflow-hidden border border-white/10 group">
              <img
                src={offeredChar.imageUrl}
                alt={offeredChar.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2">
                <div className={`font-display text-xs ${getRarityColor(offeredChar.rarity)} mb-1`}>
                  {getRarityStars(offeredChar.rarity)}
                </div>
                <div className="font-display text-sm text-white truncate">
                  {offeredChar.name}
                </div>
                <div className="font-mono text-xs text-white/60 capitalize">
                  {offeredChar.theme}
                </div>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex items-center justify-center">
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-neon-blue"
            >
              <ArrowLeftRight className="w-6 h-6" />
            </motion.div>
          </div>

          {/* Requested Character */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-white/40 uppercase">
              {isSent ? 'คุณต้องการ' : 'อีกฝ่ายต้องการ'}
            </div>
            <div className="relative aspect-[3/4] rounded overflow-hidden border border-white/10 group">
              <img
                src={requestedChar.imageUrl}
                alt={requestedChar.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2">
                <div className={`font-display text-xs ${getRarityColor(requestedChar.rarity)} mb-1`}>
                  {getRarityStars(requestedChar.rarity)}
                </div>
                <div className="font-display text-sm text-white truncate">
                  {requestedChar.name}
                </div>
                <div className="font-mono text-xs text-white/60 capitalize">
                  {requestedChar.theme}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="font-mono text-xs text-white/40">
            {formatTimestamp(trade.createdAt)}
          </div>

          {/* Action Buttons */}
          {isPending && (
            <div className="flex gap-2">
              {isReceived && (
                <>
                  <CyberButton
                    variant="primary"
                    onClick={() => onAccept(trade.id)}
                    className="text-xs px-4 py-1"
                  >
                    <Check className="w-4 h-4 inline mr-1" />
                    ยอมรับ
                  </CyberButton>
                  <CyberButton
                    variant="danger"
                    onClick={() => onReject(trade.id)}
                    className="text-xs px-4 py-1"
                  >
                    <X className="w-4 h-4 inline mr-1" />
                    ปฏิเสธ
                  </CyberButton>
                </>
              )}
              {isSent && (
                <CyberButton
                  variant="danger"
                  onClick={() => onCancel(trade.id)}
                  className="text-xs px-4 py-1"
                >
                  <X className="w-4 h-4 inline mr-1" />
                  ยกเลิก
                </CyberButton>
              )}
            </div>
          )}
        </div>
      </CyberCard>
    </motion.div>
  );
};

export default TradeRequestCard;
