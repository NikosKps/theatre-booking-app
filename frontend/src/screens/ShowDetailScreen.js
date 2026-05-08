import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { showService, showtimeService } from '../services/api';

export default function ShowDetailScreen({ route, navigation }) {
  const { showId } = route.params;
  const [show,      setShow]      = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selected,  setSelected]  = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [showRes, stRes] = await Promise.all([
        showService.getById(showId),
        showtimeService.getByShow(showId),
      ]);
      setShow(showRes.data);
      setShowtimes(stRes.data);
      navigation.setOptions({ title: showRes.data.title });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('el-GR', { weekday: 'short', day: '2-digit', month: 'short' });
  };

  const formatTime = (timeStr) => timeStr.substring(0, 5); // HH:mm

  if (loading) {
    return <ActivityIndicator size="large" color="#8B5CF6" style={{ flex: 1, marginTop: 80 }} />;
  }

  if (!show) {
    return <Text style={styles.error}>Η παράσταση δεν βρέθηκε</Text>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      {/* Show info */}
      <View style={styles.header}>
        <Text style={styles.title}>{show.title}</Text>
        <Text style={styles.sub}>🏛️ {show.theatre_name}</Text>
        <Text style={styles.sub}>📍 {show.theatre_location}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.badge}>⏱️ {show.duration} λεπτά</Text>
          <Text style={[styles.badge, { backgroundColor: '#f3e8ff', color: '#7c3aed' }]}>
            {show.age_rating || 'ALL'}
          </Text>
        </View>
        {show.description && (
          <Text style={styles.desc}>{show.description}</Text>
        )}
      </View>

      {/* Showtimes */}
      <Text style={styles.sectionTitle}>Διαθέσιμες Ημερομηνίες</Text>

      {showtimes.length === 0 ? (
        <Text style={styles.empty}>Δεν υπάρχουν διαθέσιμες ημερομηνίες</Text>
      ) : (
        showtimes.map((st) => (
          <TouchableOpacity
            key={st.showtime_id}
            style={[styles.showtimeCard, selected === st.showtime_id && styles.showtimeCardSelected]}
            onPress={() => setSelected(st.showtime_id)}
          >
            <Text style={[styles.stDate, selected === st.showtime_id && styles.stTextSelected]}>
              📅 {formatDate(st.show_date)}
            </Text>
            <Text style={[styles.stTime, selected === st.showtime_id && styles.stTextSelected]}>
              🕗 {formatTime(st.show_time)}
            </Text>
            {selected === st.showtime_id && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))
      )}

      {selected && (
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('Seats', { showtimeId: selected })}
        >
          <Text style={styles.bookBtnText}>Επιλογή Θέσεων →</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#f9fafb' },
  header:      { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20,
                 shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  title:       { fontSize: 22, fontWeight: '800', color: '#1f2937', marginBottom: 8 },
  sub:         { fontSize: 14, color: '#6b7280', marginBottom: 3 },
  infoRow:     { flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 10 },
  badge:       { backgroundColor: '#f3f4f6', color: '#374151', paddingHorizontal: 10,
                 paddingVertical: 4, borderRadius: 8, fontSize: 13, fontWeight: '600' },
  desc:        { fontSize: 14, color: '#4b5563', lineHeight: 20, marginTop: 4 },
  sectionTitle:{ fontSize: 18, fontWeight: '700', color: '#1f2937', marginBottom: 12 },
  showtimeCard:{ backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10,
                 flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                 borderWidth: 2, borderColor: 'transparent',
                 shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  showtimeCardSelected: { borderColor: '#8B5CF6', backgroundColor: '#f3e8ff' },
  stDate:      { fontSize: 15, color: '#374151', fontWeight: '600' },
  stTime:      { fontSize: 15, color: '#6b7280' },
  stTextSelected: { color: '#7c3aed' },
  checkmark:   { fontSize: 18, color: '#8B5CF6', fontWeight: 'bold' },
  bookBtn:     { backgroundColor: '#8B5CF6', borderRadius: 14, padding: 16,
                 alignItems: 'center', marginTop: 16 },
  bookBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  empty:       { textAlign: 'center', color: '#9ca3af', marginTop: 20, fontSize: 15 },
  error:       { textAlign: 'center', color: '#ef4444', marginTop: 80, fontSize: 16 },
});
