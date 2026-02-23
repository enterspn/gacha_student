import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, ArrowLeftRight, Info, Loader2, RefreshCw } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import CyberpunkLayout from '../components/layout/CyberpunkLayout';
import { CyberCard, CyberButton } from '../components/ui/CyberComponents';
import { useAuth } from '../contexts/AuthContext';
import TradeRequestCard from '../components/trading/TradeRequestCard';
import CreateTradeModal from '../components/trading/CreateTradeModal';
import TradeHistory from '../components/trading/TradeHistory';
import {
  getTradeRequests,
  acceptTrade,
  rejectTrade,
  cancelTrade,
  getStudentTradeNotifications,
  markStudentTradeNotificationsRead
} from '../firebase/services';

export default function TradingPage() {
  const { user, refreshUser } = useAuth();
  const [pendingTrades, setPendingTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'history'
  const [refreshing, setRefreshing] = useState(false);
  const [newTradeNotifications, setNewTradeNotifications] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadPendingTrades();
      loadTradeNotifications();
    }
  }, [user?.id]);

  const loadTradeNotifications = async () => {
    try {
      const notifs = await getStudentTradeNotifications(user.id);
      setNewTradeNotifications(notifs);
      if (notifs.length > 0) {
        await markStudentTradeNotificationsRead(user.id);
      }
    } catch (error) {
      console.error('Error loading trade notifications:', error);
    }
  };

  const loadPendingTrades = async () => {
    try {
      setLoading(true);
      const trades = await getTradeRequests(user.id);
      setPendingTrades(trades);
    } catch (error) {
      console.error('Error loading trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPendingTrades();
    await refreshUser();
    setRefreshing(false);
  };

  const handleAcceptTrade = async (tradeId) => {
    try {
      const result = await acceptTrade(tradeId);
      if (result.success) {
        await loadPendingTrades();
        await refreshUser();
      }
    } catch (error) {
      console.error('Error accepting trade:', error);
      alert(error.message || 'ไม่สามารถยอมรับการแลกเปลี่ยนได้');
    }
  };

  const handleRejectTrade = async (tradeId) => {
    try {
      await rejectTrade(tradeId);
      await loadPendingTrades();
    } catch (error) {
      console.error('Error rejecting trade:', error);
      alert('ไม่สามารถปฏิเสธการแลกเปลี่ยนได้');
    }
  };

  const handleCancelTrade = async (tradeId) => {
    try {
      await cancelTrade(tradeId);
      await loadPendingTrades();
    } catch (error) {
      console.error('Error cancelling trade:', error);
      alert('ไม่สามารถยกเลิกการแลกเปลี่ยนได้');
    }
  };

  const handleTradeCreated = async () => {
    await loadPendingTrades();
    setIsModalOpen(false);
  };

  const receivedTrades = pendingTrades.filter(t => t.type === 'received');
  const sentTrades = pendingTrades.filter(t => t.type === 'sent');

  return (
    <>
      <Navbar />
      <CyberpunkLayout>
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="flex items-center justify-center gap-3">
              <ArrowLeftRight className="w-10 h-10 text-neon-blue" />
              <h1 className="font-display text-5xl text-white uppercase tracking-wider">
                ศูนย์แลกเปลี่ยน
              </h1>
            </div>
            <p className="font-mono text-white/60 max-w-2xl mx-auto">
              แลกเปลี่ยนตัวละครกับนักเรียนคนอื่น (ต้องอยู่ในระดับความหายากเดียวกันเท่านั้น)
            </p>
          </motion.div>

          {/* Action Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col sm:flex-row gap-4 items-center justify-between"
          >
            <div className="flex gap-2">
              <CyberButton
                variant={activeTab === 'pending' ? 'primary' : 'secondary'}
                onClick={() => setActiveTab('pending')}
                className="text-sm"
              >
                คำขอที่รอดำเนินการ
                {pendingTrades.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-neon-blue/20 rounded-full text-xs">
                    {pendingTrades.length}
                  </span>
                )}
              </CyberButton>
              <CyberButton
                variant={activeTab === 'history' ? 'primary' : 'secondary'}
                onClick={() => setActiveTab('history')}
                className="text-sm"
              >
                ประวัติการแลกเปลี่ยน
              </CyberButton>
            </div>

            <div className="flex gap-2">
              <CyberButton
                variant="secondary"
                onClick={handleRefresh}
                disabled={refreshing}
                className="text-sm"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </CyberButton>
              <CyberButton
                variant="primary"
                onClick={() => setIsModalOpen(true)}
                className="text-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                เริ่มการแลกเปลี่ยน
              </CyberButton>
            </div>
          </motion.div>

          {/* New Trade Notification Banner */}
          {newTradeNotifications.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-neon-pink/10 border border-neon-pink/40 flex items-center gap-3"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-neon-pink animate-pulse flex-shrink-0" />
              <p className="font-mono text-sm text-neon-pink">
                มีคำขอแลกเปลี่ยนใหม่ {newTradeNotifications.length} รายการ จากเพื่อนนักเรียน — ตรวจสอบด้านล่างได้เลย
              </p>
            </motion.div>
          )}

          {/* Trade Rules Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <CyberCard className="bg-neon-blue/5 border-neon-blue/30">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-neon-blue flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <div className="font-display text-neon-blue uppercase text-sm">กฎการแลกเปลี่ยน</div>
                  <div className="font-mono text-xs text-white/70 space-y-1">
                    <div>• ตัวละครที่แลกเปลี่ยนต้องอยู่ในระดับเดียวกันเท่านั้น (3★, 4★, หรือ 5★)</div>
                    <div>• ทั้งสองฝ่ายต้องมีตัวละครที่ต้องการนำมาแลกเปลี่ยน</div>
                    <div>• การแลกเปลี่ยนต้องมีการกดยืนยันจากผู้รับคำขอ</div>
                    <div>• เมื่อการแลกเปลี่ยนเสร็จสิ้นแล้ว จะไม่สามารถยกเลิกได้</div>
                    <div>• คุณสามารถยกเลิกคำขอที่ส่งไปได้ ก่อนที่อีกฝ่ายจะกดยืนยัน</div>
                  </div>
                </div>
              </div>
            </CyberCard>
          </motion.div>

          {/* Content */}
          {activeTab === 'pending' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-8"
            >
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-neon-blue animate-spin" />
                </div>
              ) : (
                <>
                  {/* Received Trades */}
                  {receivedTrades.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="font-display text-xl text-neon-pink uppercase">
                          คำขอที่ได้รับ
                        </div>
                        <div className="px-3 py-1 bg-neon-pink/20 border border-neon-pink rounded-full font-mono text-xs text-neon-pink">
                          {receivedTrades.length}
                        </div>
                      </div>
                      <div className="grid gap-4">
                        {receivedTrades.map((trade) => (
                          <TradeRequestCard
                            key={trade.id}
                            trade={trade}
                            onAccept={handleAcceptTrade}
                            onReject={handleRejectTrade}
                            onCancel={handleCancelTrade}
                            currentUserId={user.id}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sent Trades */}
                  {sentTrades.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="font-display text-xl text-neon-blue uppercase">
                          คำขอที่ส่งไป
                        </div>
                        <div className="px-3 py-1 bg-neon-blue/20 border border-neon-blue rounded-full font-mono text-xs text-neon-blue">
                          {sentTrades.length}
                        </div>
                      </div>
                      <div className="grid gap-4">
                        {sentTrades.map((trade) => (
                          <TradeRequestCard
                            key={trade.id}
                            trade={trade}
                            onAccept={handleAcceptTrade}
                            onReject={handleRejectTrade}
                            onCancel={handleCancelTrade}
                            currentUserId={user.id}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Empty State */}
                  {pendingTrades.length === 0 && (
                    <CyberCard className="text-center py-20">
                      <ArrowLeftRight className="w-16 h-16 text-white/20 mx-auto mb-4" />
                      <div className="font-display text-2xl text-white/40 uppercase mb-2">
                        ไม่มีคำขอที่รอดำเนินการ
                      </div>
                      <div className="font-mono text-sm text-white/30 mb-6">
                        เริ่มสร้างคำขอแลกเปลี่ยนเพื่อสะสมตัวละครกันเถอะ
                      </div>
                      <CyberButton
                        variant="primary"
                        onClick={() => setIsModalOpen(true)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        เริ่มการแลกเปลี่ยน
                      </CyberButton>
                    </CyberCard>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* Trade History Tab */}
          {activeTab === 'history' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <TradeHistory studentId={user?.id} />
            </motion.div>
          )}
        </div>
      </CyberpunkLayout>

      {/* Create Trade Modal */}
      <CreateTradeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentUser={user}
        onTradeCreated={handleTradeCreated}
      />
    </>
  );
}
