import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Modal
} from 'react-native';
import { seatService, reservationService, showtimeService } from '../services/api';

export default function SeatsScreen({ route, navigation }) {
  const { showtimeId } = route.params;
  const [seats,     setSeats]     = useState([]);
  const [showtime,  setShowtime]  = useState(null);
  const [selected,  setSelected]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [booking,   setBooking]   = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [seatsRes, stRes] = await Promise.all([
        seatService.getAvailable(showtimeId),
        showtimeService.getById(showtimeId),
      ]);
      setSeats(seatsRes.data);
      setShowtime(stRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seat) => {
    if (seat.availability === 'reserved') return;
    setSelected(prev =>
      prev.includes(seat.seat_id)
        ? prev.filter(id => id !== seat.seat_id)
        : [...prev, seat.seat_id]
    );
  };

  const totalPrice = () => {
    return seats
      .filter(s => selected.includes(s.seat_id))
      .reduce((sum, s) => sum + parseFloat(s.price), 0)
      .toFixed(2);
  };

  const handleBook = () => {
    if (selected.length === 0) {
      setErrorMsg('Επιλέξτε τουλάχιστον μία θέση');
      return;
    }
    setModalVisible(true);
  };

  const confirmBook = async () => {
    setModalVisible(false);
    setBooking(true);
    try {
      await reservationService.create(showtimeId, selected);
      setSuccessVisible(true);
    } catch (err) {
      const msg = err.response?.data?.error || 'Σφάλμα κράτησης';
      setErrorMsg(msg);
      loadData();
    } finally {
      setBooking(false);
    }
  };

  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.seat_row]) acc[seat.seat_row] = [];
    acc[seat.seat_row].push(seat);
    return acc;
  }, {});

  const seatColor = (seat) => {
    if (seat.availability === 'reserved')         return '#d1d5db';
    if (selected.includes(seat.seat_id))          return '#8B5CF6';
    if (seat.category === 'vip')                  return '#fbbf24';
    if (seat.category === 'balcony')              return '#60a5fa';
    return '#d1fae5';
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#8B5CF6" style={{ flex: 1, marginTop: 80 }} />;
  }

  return (
    <View style={styles.container}>
      {/* Showtime info */}
      {showtime && (
        <View style={styles.infoBar}>
          <Text style={styles.infoText}>
            {showtime.show_title} | {new Date(showtime.show_date).toLocaleDateString('el-GR')} {showtime.show_time?.substring(0,5)}
          </Text>
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        {[
          { color: '#d1fae5', label: 'Standard' },
          { color: '#fbbf24', label: 'VIP' },
          { color: '#60a5fa', label: 'Εξώστης' },
          { color: '#8B5CF6', label: 'Επιλεγμένη' },
          { color: '#d1d5db', label: 'Κρατημένη' },
        ].map(l => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: l.color }]} />
            <Text style={styles.legendLabel}>{l.label}</Text>
          </View>
        ))}
      </View>

      {/* Stage */}
      <View style={styles.stage}>
        <Text style={styles.stageText}>🎭 ΣΚΗΝΗ</Text>
      </View>

      {/* Error message */}
      {errorMsg ? (
        <View style={styles.errorBar}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity onPress={() => setErrorMsg('')}>
            <Text style={styles.errorClose}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}>
        {Object.entries(seatsByRow).map(([row, rowSeats]) => (
          <View key={row} style={styles.row}>
            <Text style={styles.rowLabel}>{row}</Text>
            {rowSeats.map(seat => (
              <TouchableOpacity
                key={seat.seat_id}
                style={[styles.seat, { backgroundColor: seatColor(seat) }]}
                onPress={() => toggleSeat(seat)}
                disabled={seat.availability === 'reserved'}
              >
                <Text style={styles.seatNum}>{seat.seat_number}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.selectedCount}>{selected.length} θέση(εις) επιλεγμένες</Text>
          <Text style={styles.total}>Σύνολο: €{totalPrice()}</Text>
        </View>
        <TouchableOpacity
          style={[styles.bookBtn, selected.length === 0 && styles.bookBtnDisabled]}
          onPress={handleBook}
          disabled={booking || selected.length === 0}
        >
          {booking
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.bookBtnText}>Κράτηση</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Confirmation Modal */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Επιβεβαίωση Κράτησης</Text>
            <Text style={styles.modalText}>
              {selected.length} θέση(εις){'\n'}
              Σύνολο: <Text style={styles.modalPrice}>€{totalPrice()}</Text>
            </Text>
            <Text style={styles.modalSub}>Θέλετε να προχωρήσετε;</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Άκυρο</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={confirmBook}>
                <Text style={styles.confirmBtnText}>Κράτηση ✓</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal transparent visible={successVisible} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.modalTitle}>Επιτυχία!</Text>
            <Text style={styles.modalText}>Η κράτησή σας ολοκληρώθηκε!</Text>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => { setSuccessVisible(false); navigation.navigate('Reservations'); }}
            >
              <Text style={styles.confirmBtnText}>Δείτε τις Κρατήσεις →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#f9fafb' },
  infoBar:       { backgroundColor: '#8B5CF6', padding: 10, alignItems: 'center' },
  infoText:      { color: '#fff', fontSize: 13, fontWeight: '600' },
  legend:        { flexDirection: 'row', flexWrap: 'wrap', padding: 10, gap: 6, backgroundColor: '#fff' },
  legendItem:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot:     { width: 12, height: 12, borderRadius: 3 },
  legendLabel:   { fontSize: 11, color: '#374151' },
  stage:         { backgroundColor: '#e5e7eb', margin: 16, borderRadius: 8, padding: 8, alignItems: 'center' },
  stageText:     { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  errorBar:      { backgroundColor: '#fee2e2', flexDirection: 'row', justifyContent: 'space-between',
                   alignItems: 'center', padding: 10, marginHorizontal: 16, borderRadius: 8, marginBottom: 8 },
  errorText:     { color: '#ef4444', fontSize: 13, fontWeight: '600' },
  errorClose:    { color: '#ef4444', fontSize: 16, fontWeight: 'bold' },
  row:           { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  rowLabel:      { width: 24, fontSize: 13, fontWeight: '700', color: '#374151', textAlign: 'center' },
  seat:          { width: 38, height: 38, borderRadius: 6, margin: 2, justifyContent: 'center', alignItems: 'center' },
  seatNum:       { fontSize: 11, fontWeight: '600', color: '#1f2937' },
  bottomBar:     { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff',
                   padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb',
                   flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectedCount: { fontSize: 14, color: '#374151', fontWeight: '600' },
  total:         { fontSize: 18, color: '#8B5CF6', fontWeight: '800' },
  bookBtn:       { backgroundColor: '#8B5CF6', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  bookBtnDisabled: { backgroundColor: '#d1d5db' },
  bookBtnText:   { color: '#fff', fontWeight: '700', fontSize: 15 },
  // Modal
  overlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal:         { backgroundColor: '#fff', borderRadius: 20, padding: 28, width: 320, alignItems: 'center',
                   shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20 },
  successIcon:   { fontSize: 48, marginBottom: 8 },
  modalTitle:    { fontSize: 20, fontWeight: '800', color: '#1f2937', marginBottom: 12 },
  modalText:     { fontSize: 16, color: '#4b5563', textAlign: 'center', lineHeight: 26, marginBottom: 6 },
  modalPrice:    { color: '#8B5CF6', fontWeight: '800' },
  modalSub:      { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  modalButtons:  { flexDirection: 'row', gap: 12 },
  cancelBtn:     { flex: 1, backgroundColor: '#f3f4f6', borderRadius: 12, padding: 14, alignItems: 'center' },
  cancelBtnText: { color: '#374151', fontWeight: '700' },
  confirmBtn:    { flex: 1, backgroundColor: '#8B5CF6', borderRadius: 12, padding: 14, alignItems: 'center' },
  confirmBtnText:{ color: '#fff', fontWeight: '700' },
});