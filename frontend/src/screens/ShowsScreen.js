import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { showService } from '../services/api';

const SHOW_COLORS = ['#44337a', '#1a365d', '#1c4532', '#652b19', '#521b41'];

export default function ShowsScreen({ route, navigation }) {
  const { theatreId, theatreName } = route.params || {};
  const [shows,   setShows]   = useState([]);
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: theatreName || 'Παραστάσεις' });
    fetchShows();
  }, []);

  const fetchShows = async (searchTerm = '') => {
    setLoading(true);
    try {
      const params = {};
      if (theatreId)  params.theatreId = theatreId;
      if (searchTerm) params.title = searchTerm;
      const { data } = await showService.getAll(params);
      setShows(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const ratingColor = (r) => r === '18+' ? '#fc8181' : r === '12+' ? '#f6ad55' : '#68d391';

  const renderItem = ({ item, index }) => (
    <TouchableOpacity style={styles.card}
      onPress={() => navigation.navigate('ShowDetail', { showId: item.show_id })}>
      <View style={[styles.cardLeft, { backgroundColor: SHOW_COLORS[index % SHOW_COLORS.length] }]}>
        <Text style={styles.cardEmoji}>🎬</Text>
      </View>
      <View style={styles.cardRight}>
        <View style={styles.cardTopRow}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.ratingBadge, { backgroundColor: ratingColor(item.age_rating) }]}>
            <Text style={styles.ratingText}>{item.age_rating || 'ALL'}</Text>
          </View>
        </View>
        <Text style={styles.theatreName}>🏛️ {item.theatre_name}</Text>
        <Text style={styles.duration}>⏱️ {item.duration} λεπτά</Text>
        {item.description && <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>}
        <View style={styles.bookRow}>
          <Text style={styles.bookCta}>Κράτηση θέσης →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput style={styles.searchInput} placeholder="Αναζήτηση παράστασης..."
          placeholderTextColor="#a0aec0" value={search} onChangeText={setSearch}
          onSubmitEditing={() => fetchShows(search)} returnKeyType="search" />
        <TouchableOpacity style={styles.searchBtn} onPress={() => fetchShows(search)}>
          <Text>🔍</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#6b46c1" style={{ marginTop: 40 }} />
      ) : (
        <FlatList data={shows} keyExtractor={(item) => String(item.show_id)}
          renderItem={renderItem} contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>Δεν βρέθηκαν παραστάσεις</Text>} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#f0f4ff' },
  searchRow:   { flexDirection: 'row', padding: 16, gap: 8, backgroundColor: '#fff',
                 borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  searchInput: { flex: 1, backgroundColor: '#f7fafc', borderWidth: 1.5, borderColor: '#e2e8f0',
                 borderRadius: 12, padding: 12, fontSize: 14, color: '#1a202c' },
  searchBtn:   { backgroundColor: '#6b46c1', borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center' },
  card:        { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, flexDirection: 'row',
                 overflow: 'hidden', shadowColor: '#6b46c1', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  cardLeft:    { width: 80, justifyContent: 'center', alignItems: 'center' },
  cardEmoji:   { fontSize: 32 },
  cardRight:   { flex: 1, padding: 14 },
  cardTopRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle:   { fontSize: 16, fontWeight: '800', color: '#1a202c', flex: 1, marginRight: 8 },
  ratingBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  ratingText:  { color: '#1a202c', fontSize: 10, fontWeight: '800' },
  theatreName: { fontSize: 12, color: '#718096', marginBottom: 2 },
  duration:    { fontSize: 12, color: '#718096', marginBottom: 6 },
  desc:        { fontSize: 12, color: '#a0aec0', lineHeight: 16, marginBottom: 8 },
  bookRow:     { borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 8 },
  bookCta:     { color: '#6b46c1', fontWeight: '700', fontSize: 12 },
  empty:       { textAlign: 'center', color: '#a0aec0', marginTop: 60, fontSize: 15 },
});
