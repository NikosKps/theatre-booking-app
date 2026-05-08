import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Modal
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { reservationService } from '../services/api';

export default function ReservationsScreen() {
  const [reservations,  setReservations]  = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [refreshing,    setRefreshing]    = useState(false);
  const [filter,        setFilter]        = useState('confirmed');
  const [cancelModal,   setCancelModal]   = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [successModal,  setSuccessModal]  = useState(false);
  const [clearModal,    setClearModal]    = useState(false);

  useFocusEffect(useCallback(() => { fetchReservations(); }, [filter]));

  const fetchReservations = async () => {
    try {
      const { data } = await reservationService.getMyReservations(filter);
      const grouped = data.reduce((acc, r) => {
        const key = `${r.showtime_id}`;
        if (!acc[key]) acc[key] = { ...r, seats: [] };
        acc[key].seats.push({
          seat_id: r.seat_id, seat_row: r.seat_row, seat_number: r.seat_number,
          category: r.category, price: r.price, reservation_id: r.reservation_id
        });
        return acc;
      }, {});
      setReservations(Object.values(grouped));
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  const openCancelModal = (item) => {
    setCancelModal(item);
    setSelectedSeats(item.seats.map(s => s.seat_id)); // all ticked = all kept
  };

  const toggleSeatSelection = (seat_id) => {
    setSelectedSeats(prev =>
      prev.includes(seat_id) ? prev.filter(id => id !== seat_id) : [...prev, seat_id]
    );
  };

  const handleCancel = async () => {
    const seatsToCancel = cancelModal.seats
      .filter(s => !selectedSeats.includes(s.seat_id))
      .map(s => s.seat_id);
    if (seatsToCancel.length === 0) {
      alert("Ξετικάρετε τουλάχιστον μία θέση για ακύρωση");
      return;
    }
    try {
      await reservationService.cancel(cancelModal.seats[0].reservation_id, seatsToCancel);
      setCancelModal(null);
      setSelectedSeats([]);
      setSuccessModal(true);
      fetchReservations();
    } catch (err) {
      setCancelModal(null);
      alert(err.response?.data?.error || 'Αποτυχία ακύρωσης');
    }
  };

  const handleClearHistory = async () => {
    try {
      await reservationService.clearCancelled();
      setClearModal(false);
      fetchReservations();
    } catch (err) {
      setClearModal(false);
      alert('Σφάλμα κατά τον καθαρισμό');
    }
  };

  const isFuture = (d, t) => {
    const dateStr = typeof d === 'string' ? d.substring(0, 10) : new Date(d).toISOString().substring(0, 10);
    return new Date(`${dateStr}T${t}`) > new Date();
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('el-GR', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
  });

  const categoryColor = (cat) => cat === 'vip' ? '#f6ad55' : cat === 'balcony' ? '#63b3ed' : '#68d391';

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={[styles.cardAccent, { backgroundColor: item.status === 'confirmed' ? '#6b46c1' : '#a0aec0' }]} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.showTitle} numberOfLines={1}>{item.show_title}</Text>
          <View style={[styles.statusBadge, item.status === 'confirmed' ? styles.statusActive : styles.statusCancelled]}>
            <Text style={styles.statusText}>{item.status === 'confirmed' ? '✓ Ενεργή' : '✗ Ακυρωμένη'}</Text>
          </View>
        </View>
        <Text style={styles.infoText}>🏛️ {item.theatre_name}</Text>
        <Text style={styles.infoText}>📅 {formatDate(item.show_date)}</Text>
        <Text style={styles.infoText}>🕗 {item.show_time?.substring(0,5)}</Text>
        <View style={styles.seatsRow}>
          {item.seats.map(s => (
            <View key={s.seat_id} style={[styles.seatChip,
              { backgroundColor: categoryColor(s.category) + '33', borderColor: categoryColor(s.category) }]}>
              <Text style={styles.seatChipText}>{s.seat_row}{s.seat_number}</Text>
            </View>
          ))}
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.totalPrice}>
            €{item.seats.reduce((sum, s) => sum + parseFloat(s.price), 0).toFixed(2)}
          </Text>
          {item.status === 'confirmed' && isFuture(item.show_date, item.show_time) && (
            <TouchableOpacity style={styles.cancelBtn} onPress={() => openCancelModal(item)}>
              <Text style={styles.cancelBtnText}>Ακύρωση</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <View style={styles.titleRow}>
          <Text style={styles.headerTitle}>🎟️ Κρατήσεις μου</Text>
          {filter === 'cancelled' && reservations.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={() => setClearModal(true)}>
              <Text style={styles.clearBtnText}>🗑️ Καθαρισμός</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.tabs}>
          {['confirmed', 'cancelled'].map(f => (
            <TouchableOpacity key={f} style={[styles.tab, filter === f && styles.tabActive]}
              onPress={() => { setFilter(f); setLoading(true); }}>
              <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>
                {f === 'confirmed' ? 'Ενεργές' : 'Ακυρωμένες'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6b46c1" style={{ marginTop: 60 }} />
      ) : (
        <FlatList data={reservations} keyExtractor={(item) => String(item.showtime_id)}
          renderItem={renderItem} contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchReservations(); }} tintColor="#6b46c1" />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>{filter === 'confirmed' ? '🎟️' : '📭'}</Text>
              <Text style={styles.emptyText}>
                {filter === 'confirmed' ? 'Δεν έχετε ενεργές κρατήσεις' : 'Δεν υπάρχουν ακυρωμένες κρατήσεις'}
              </Text>
            </View>
          } />
      )}

      {/* Cancel Modal */}
      <Modal transparent visible={!!cancelModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEmoji}>⚠️</Text>
            <Text style={styles.modalTitle}>Ακύρωση Κράτησης</Text>
            <Text style={styles.modalSubtitle}>Ξετικάρετε τις θέσεις που θέλετε να ακυρώσετε:</Text>
            <View style={styles.seatGrid}>
              {cancelModal?.seats.map(s => {
                const isSelected = selectedSeats.includes(s.seat_id);
                return (
                  <TouchableOpacity key={s.seat_id}
                    style={[styles.seatOption, isSelected && styles.seatOptionSelected]}
                    onPress={() => toggleSeatSelection(s.seat_id)}>
                    <Text style={[styles.seatOptionText, isSelected && styles.seatOptionTextSelected]}>
                      {s.seat_row}{s.seat_number}
                    </Text>
                    <Text style={[styles.seatOptionPrice, isSelected && styles.seatOptionTextSelected]}>
                      €{s.price}
                    </Text>
                    {isSelected && <Text style={styles.seatCheck}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.selectAllRow}>
              <TouchableOpacity onPress={() => setSelectedSeats(cancelModal?.seats.map(s => s.seat_id) || [])}>  {/* keep all */}
                <Text style={styles.selectAllText}>Επιλογή όλων</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setSelectedSeats([])}>
                <Text style={styles.selectAllText}>Καμία</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.selectedCount}>{cancelModal?.seats.length - selectedSeats.length} θέση(εις) προς ακύρωση</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancel}
                onPress={() => { setCancelModal(null); setSelectedSeats([]); }}>
                <Text style={styles.modalCancelText}>Πίσω</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, selectedSeats.length === cancelModal?.seats.length && styles.modalConfirmDisabled]}
                onPress={handleCancel} disabled={selectedSeats.length === cancelModal?.seats.length}>
                <Text style={styles.modalConfirmText}>Ακύρωση →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal transparent visible={successModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEmoji}>✅</Text>
            <Text style={styles.modalTitle}>Ακυρώθηκε!</Text>
            <Text style={styles.modalText}>Οι θέσεις ακυρώθηκαν επιτυχώς.</Text>
            <TouchableOpacity style={styles.modalConfirm} onPress={() => setSuccessModal(false)}>
              <Text style={styles.modalConfirmText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Clear History Modal */}
      <Modal transparent visible={clearModal} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEmoji}>🗑️</Text>
            <Text style={styles.modalTitle}>Καθαρισμός Ιστορικού</Text>
            <Text style={styles.modalText}>Θέλετε να διαγράψετε όλες τις ακυρωμένες κρατήσεις;</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setClearModal(false)}>
                <Text style={styles.modalCancelText}>Όχι</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={handleClearHistory}>
                <Text style={styles.modalConfirmText}>Διαγραφή</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:             { flex: 1, backgroundColor: '#f0f4ff' },
  headerBar:             { backgroundColor: '#302b63', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  titleRow:              { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle:           { fontSize: 22, fontWeight: '800', color: '#fff' },
  clearBtn:              { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10,
                           paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  clearBtnText:          { color: '#fff', fontSize: 12, fontWeight: '600' },
  tabs:                  { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 4 },
  tab:                   { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center' },
  tabActive:             { backgroundColor: '#fff' },
  tabText:               { fontWeight: '600', color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  tabTextActive:         { color: '#6b46c1' },
  card:                  { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, flexDirection: 'row',
                           overflow: 'hidden', shadowColor: '#6b46c1', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  cardAccent:            { width: 6 },
  cardContent:           { flex: 1, padding: 16 },
  cardHeader:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  showTitle:             { fontSize: 16, fontWeight: '800', color: '#1a202c', flex: 1, marginRight: 8 },
  statusBadge:           { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusActive:          { backgroundColor: '#c6f6d5' },
  statusCancelled:       { backgroundColor: '#fed7d7' },
  statusText:            { fontSize: 11, fontWeight: '700', color: '#1a202c' },
  infoText:              { fontSize: 13, color: '#718096', marginBottom: 3 },
  seatsRow:              { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, marginBottom: 10 },
  seatChip:              { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  seatChipText:          { fontSize: 12, fontWeight: '700', color: '#1a202c' },
  cardFooter:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                           borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  totalPrice:            { fontSize: 18, fontWeight: '800', color: '#6b46c1' },
  cancelBtn:             { backgroundColor: '#fff5f5', borderWidth: 1.5, borderColor: '#fc8181',
                           borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  cancelBtnText:         { color: '#c53030', fontWeight: '700', fontSize: 13 },
  emptyContainer:        { alignItems: 'center', marginTop: 80 },
  emptyEmoji:            { fontSize: 48, marginBottom: 12 },
  emptyText:             { color: '#a0aec0', fontSize: 15, textAlign: 'center' },
  overlay:               { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal:                 { backgroundColor: '#fff', borderRadius: 24, padding: 24, width: 340, alignItems: 'center' },
  modalEmoji:            { fontSize: 40, marginBottom: 8 },
  modalTitle:            { fontSize: 20, fontWeight: '800', color: '#1a202c', marginBottom: 4 },
  modalSubtitle:         { fontSize: 13, color: '#718096', marginBottom: 16 },
  modalText:             { fontSize: 14, color: '#718096', textAlign: 'center', marginBottom: 20 },
  seatGrid:              { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 },
  seatOption:            { width: 70, borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 12,
                           padding: 10, alignItems: 'center', backgroundColor: '#f7fafc' },
  seatOptionSelected:    { borderColor: '#6b46c1', backgroundColor: '#f3e8ff' },
  seatOptionText:        { fontSize: 14, fontWeight: '700', color: '#4a5568' },
  seatOptionTextSelected:{ color: '#6b46c1' },
  seatOptionPrice:       { fontSize: 11, color: '#a0aec0', marginTop: 2 },
  seatCheck:             { fontSize: 12, color: '#6b46c1', fontWeight: '800' },
  selectAllRow:          { flexDirection: 'row', gap: 20, marginBottom: 8 },
  selectAllText:         { color: '#6b46c1', fontWeight: '600', fontSize: 13 },
  selectedCount:         { fontSize: 13, color: '#718096', marginBottom: 16 },
  modalButtons:          { flexDirection: 'row', gap: 10, width: '100%' },
  modalCancel:           { flex: 1, backgroundColor: '#f7fafc', borderRadius: 12, padding: 14,
                           alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  modalCancelText:       { color: '#4a5568', fontWeight: '700' },
  modalConfirm:          { flex: 1, backgroundColor: '#6b46c1', borderRadius: 12, padding: 14, alignItems: 'center' },
  modalConfirmDisabled:  { backgroundColor: '#a0aec0' },
  modalConfirmText:      { color: '#fff', fontWeight: '700' },
});