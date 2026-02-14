import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { CyberCard, CyberButton, CyberInput } from '../ui/CyberComponents';
import { getAllStudents, getCharacterById, createTradeRequest } from '../../firebase/services';

const CreateTradeModal = ({ isOpen, onClose, currentUser, onTradeCreated }) => {
  const [step, setStep] = useState(1);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Load character details for inventory
  const [inventoryWithDetails, setInventoryWithDetails] = useState([]);
  const [targetInventoryWithDetails, setTargetInventoryWithDetails] = useState([]);

  useEffect(() => {
    if (isOpen) {
      loadStudents();
      loadInventoryDetails();
      resetModal();
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedStudent) {
      loadTargetInventory();
    }
  }, [selectedStudent]);

  const resetModal = () => {
    setStep(1);
    setSelectedOffer(null);
    setSelectedStudent(null);
    setSelectedRequest(null);
    setSearchQuery('');
    setError('');
    setSuccess(false);
  };

  const loadStudents = async () => {
    try {
      const allStudents = await getAllStudents();
      // Filter out current user
      const filtered = allStudents.filter(s => s.id !== currentUser.id);
      setStudents(filtered);
    } catch (err) {
      console.error('Error loading students:', err);
      setError('ไม่สามารถโหลดข้อมูลนักเรียนได้');
    }
  };

  const loadInventoryDetails = async () => {
    try {
      if (!currentUser.inventory || currentUser.inventory.length === 0) {
        setInventoryWithDetails([]);
        return;
      }

      const details = await Promise.all(
        currentUser.inventory.map(async (item) => {
          const char = await getCharacterById(item.charId);
          return { ...item, character: char };
        })
      );
      setInventoryWithDetails(details);
    } catch (err) {
      console.error('Error loading inventory:', err);
    }
  };

  const loadTargetInventory = async () => {
    try {
      if (!selectedStudent.inventory || selectedStudent.inventory.length === 0) {
        setTargetInventoryWithDetails([]);
        return;
      }

      const details = await Promise.all(
        selectedStudent.inventory.map(async (item) => {
          const char = await getCharacterById(item.charId);
          return { ...item, character: char };
        })
      );
      setTargetInventoryWithDetails(details);
    } catch (err) {
      console.error('Error loading target inventory:', err);
    }
  };

  const handleCreateTrade = async () => {
    try {
      setLoading(true);
      setError('');

      await createTradeRequest(
        currentUser.id,
        selectedStudent.id,
        selectedOffer.charId,
        selectedRequest.charId
      );

      setSuccess(true);
      setTimeout(() => {
        onTradeCreated();
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Error creating trade:', err);
      setError(err.message || 'ไม่สามารถสร้างคำขอแลกเปลี่ยนได้');
    } finally {
      setLoading(false);
    }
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

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.studentId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter target inventory to only show same rarity as selected offer
  const filteredTargetInventory = selectedOffer
    ? targetInventoryWithDetails.filter(item => item.character?.rarity === selectedOffer.character?.rarity)
    : targetInventoryWithDetails;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-cyber-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <CyberCard className="relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl text-neon-blue uppercase">สร้างคำขอแลกเปลี่ยน</h2>
                <div className="font-mono text-sm text-white/60 mt-1">
                  ขั้นตอนที่ {step} จาก 4
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="flex gap-2 mb-6">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded transition-colors ${s <= step ? 'bg-neon-blue' : 'bg-white/10'
                    }`}
                />
              ))}
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="font-mono text-sm text-red-400">{error}</div>
              </motion.div>
            )}

            {/* Success Message */}
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-4 bg-green-500/10 border border-green-500 rounded flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div className="font-mono text-sm text-green-400">ส่งคำขอแลกเปลี่ยนสำเร็จแล้ว!</div>
              </motion.div>
            )}

            {/* Step 1: Select Character to Offer */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="font-display text-lg text-white uppercase">เลือกตัวละครที่คุณต้องการเสนอ</div>
                {inventoryWithDetails.length === 0 ? (
                  <div className="text-center py-12 text-white/40 font-mono">
                    คุณยังไม่มีตัวละครสำหรับแลกเปลี่ยน
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {inventoryWithDetails.map((item) => (
                      <motion.div
                        key={item.charId}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setSelectedOffer(item);
                          setStep(2);
                        }}
                        className={`cursor-pointer relative aspect-[3/4] rounded overflow-hidden border-2 transition-colors ${selectedOffer?.charId === item.charId
                            ? 'border-neon-blue'
                            : 'border-white/10 hover:border-neon-blue/50'
                          }`}
                      >
                        <img
                          src={item.character?.imageUrl}
                          alt={item.character?.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <div className={`font-display text-xs ${getRarityColor(item.character?.rarity)} mb-1`}>
                            {getRarityStars(item.character?.rarity)}
                          </div>
                          <div className="font-display text-sm text-white truncate">
                            {item.character?.name}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Select Student */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="font-display text-lg text-white uppercase">เลือกนักเรียนที่ต้องการแลกเปลี่ยนด้วย</div>
                <CyberInput
                  placeholder="ค้นหาด้วยชื่อหรือรหัสนักเรียน..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-4"
                />
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredStudents.map((student) => (
                    <motion.div
                      key={student.id}
                      whileHover={{ x: 5 }}
                      onClick={() => {
                        setSelectedStudent(student);
                        setStep(3);
                      }}
                      className={`p-4 border rounded cursor-pointer transition-colors ${selectedStudent?.id === student.id
                          ? 'border-neon-blue bg-neon-blue/10'
                          : 'border-white/10 hover:border-neon-blue/50 bg-cyber-dark/50'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-display text-white">{student.name}</div>
                          <div className="font-mono text-sm text-white/60">{student.studentId}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-xs text-white/40">ของสะสม</div>
                          <div className="font-display text-neon-blue">{student.inventory?.length || 0}</div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {filteredStudents.length === 0 && (
                    <div className="text-center py-12 text-white/40 font-mono">
                      ไม่พบรายชื่อนักเรียน
                    </div>
                  )}
                </div>
                <div className="flex justify-between pt-4">
                  <CyberButton variant="secondary" onClick={() => setStep(1)}>
                    ย้อนกลับ
                  </CyberButton>
                </div>
              </div>
            )}

            {/* Step 3: Select Character to Request */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="font-display text-lg text-white uppercase">
                  เลือกตัวละครที่คุณต้องการแลกเปลี่ยน
                  {selectedOffer && (
                    <span className="text-sm text-white/60 ml-2">
                      (ระดับความหายากเดียวกัน: {getRarityStars(selectedOffer.character?.rarity)})
                    </span>
                  )}
                </div>
                {filteredTargetInventory.length === 0 ? (
                  <div className="text-center py-12 text-white/40 font-mono">
                    {selectedStudent?.name} ไม่มีตัวละครในระดับความหายากที่ตรงกัน
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {filteredTargetInventory.map((item) => (
                      <motion.div
                        key={item.charId}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setSelectedRequest(item);
                          setStep(4);
                        }}
                        className={`cursor-pointer relative aspect-[3/4] rounded overflow-hidden border-2 transition-colors ${selectedRequest?.charId === item.charId
                            ? 'border-neon-pink'
                            : 'border-white/10 hover:border-neon-pink/50'
                          }`}
                      >
                        <img
                          src={item.character?.imageUrl}
                          alt={item.character?.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <div className={`font-display text-xs ${getRarityColor(item.character?.rarity)} mb-1`}>
                            {getRarityStars(item.character?.rarity)}
                          </div>
                          <div className="font-display text-sm text-white truncate">
                            {item.character?.name}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
                <div className="flex justify-between pt-4">
                  <CyberButton variant="secondary" onClick={() => setStep(2)}>
                    ย้อนกลับ
                  </CyberButton>
                </div>
              </div>
            )}

            {/* Step 4: Confirm Trade */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="font-display text-lg text-white uppercase text-center">ยืนยันการแลกเปลี่ยน</div>

                <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
                  {/* Your Offer */}
                  <div className="space-y-2">
                    <div className="text-center font-mono text-sm text-neon-blue uppercase">คุณเสนอ</div>
                    <div className="relative aspect-[3/4] rounded overflow-hidden border-2 border-neon-blue">
                      <img
                        src={selectedOffer?.character?.imageUrl}
                        alt={selectedOffer?.character?.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className={`font-display text-sm ${getRarityColor(selectedOffer?.character?.rarity)} mb-1`}>
                          {getRarityStars(selectedOffer?.character?.rarity)}
                        </div>
                        <div className="font-display text-white">
                          {selectedOffer?.character?.name}
                        </div>
                        <div className="font-mono text-xs text-white/60 capitalize">
                          {selectedOffer?.character?.theme}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex items-center justify-center">
                    <motion.div
                      animate={{ x: [0, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <ArrowRight className="w-8 h-8 text-neon-blue" />
                    </motion.div>
                  </div>

                  {/* Your Request */}
                  <div className="space-y-2">
                    <div className="text-center font-mono text-sm text-neon-pink uppercase">คุณต้องการ</div>
                    <div className="relative aspect-[3/4] rounded overflow-hidden border-2 border-neon-pink">
                      <img
                        src={selectedRequest?.character?.imageUrl}
                        alt={selectedRequest?.character?.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className={`font-display text-sm ${getRarityColor(selectedRequest?.character?.rarity)} mb-1`}>
                          {getRarityStars(selectedRequest?.character?.rarity)}
                        </div>
                        <div className="font-display text-white">
                          {selectedRequest?.character?.name}
                        </div>
                        <div className="font-mono text-xs text-white/60 capitalize">
                          {selectedRequest?.character?.theme}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-neon-blue/10 border border-neon-blue/30 rounded p-4">
                  <div className="font-mono text-sm text-white/80">
                    <div className="mb-2">แลกเปลี่ยนกับ: <span className="text-neon-pink">{selectedStudent?.name}</span></div>
                    <div className="text-xs text-white/60">
                      • ทั้งสองตัวละครต้องมีความหายากระดับเดียวกัน<br />
                      • ไม่สามารถยกเลิกได้เมื่อการแลกเปลี่ยนเสร็จสมบูรณ์<br />
                      • นักเรียนอีกฝ่ายต้องกดยอมรับคำขอแลกเปลี่ยนของคุณ
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <CyberButton variant="secondary" onClick={() => setStep(3)}>
                    ย้อนกลับ
                  </CyberButton>
                  <CyberButton
                    variant="primary"
                    onClick={handleCreateTrade}
                    disabled={loading || success}
                  >
                    {loading ? 'กำลังสร้าง...' : 'ส่งคำขอแลกเปลี่ยน'}
                  </CyberButton>
                </div>
              </div>
            )}
          </CyberCard>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CreateTradeModal;
