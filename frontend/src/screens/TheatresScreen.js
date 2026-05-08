import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl
} from 'react-native';
import { theatreService } from '../services/api';

const THEATRE_COLORS = ['#6b46c1', '#2b6cb0', '#276749', '#c05621', '#97266d'];
const THEATRE_EMOJIS = ['🏛️', '🎪', '🎭', '🏟️', '🎬'];

export default function TheatresScreen({ navigation }) {
  const [theatres,   setTheatres]   = useState([]);
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTheatres = useCallback(async (searchTerm = '') => {
    try {
      const { data } = await theatreService.getAll(searchTerm ? { search: searchTerm } : {});
      setTheatres(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchTheatres(); }, []);

  const renderItem = ({ item, index }) => {
    const color = THEATRE_COLORS[index % THEATRE_COLORS.length];
    const emoji = THEATRE_EMOJIS[index % THEATRE_EMOJIS.length];
    return (
      <TouchableOpacity style={styles.card}
        onPress={() => navigation.navigate('Shows', { theatreId: item.theatre_id, theatreName: item.name })}>
        <View style={[styles.cardBanner, { backgroundColor: color }]}>
          <Text style={styles.cardBannerEmoji}>{emoji}</Text>
          <View style={styles.cardBannerOverlay} />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardLocation}>📍 {item.location}</Text>
          {item.description && <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>}
          <View style={styles.cardFooter}>
            <Text style={styles.cardCta}>Δείτε παραστάσεις →</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>🎭 Θέατρα</Text>
        <View style={styles.searchRow}>
          <TextInput style={styles.searchInput} placeholder="Αναζήτηση θεάτρου..."
            placeholderTextColor="#a0aec0" value={search} onChangeText={setSearch}
            onSubmitEditing={() => fetchTheatres(search)} returnKeyType="search" />
          <TouchableOpacity style={styles.searchBtn} onPress={() => fetchTheatres(search)}>
            <Text style={styles.searchBtnText}>🔍</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6b46c1" style={{ marginTop: 60 }} />
      ) : (
        <FlatList data={theatres} keyExtractor={(item) => String(item.theatre_id)}
          renderItem={renderItem} contentContainerStyle={{ padding: 16 }}
          refreshControl={<RefreshControl refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchTheatres(search); }} tintColor="#6b46c1" />}
          ListEmptyComponent={<Text style={styles.empty}>Δεν βρέθηκαν θέατρα</Text>} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f0f4ff' },
  headerBar:        { backgroundColor: '#302b63', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 16 },
  headerTitle:      { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 12 },
  searchRow:        { flexDirection: 'row', gap: 8 },
  searchInput:      { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12,
                      padding: 12, fontSize: 14, color: '#fff', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  searchBtn:        { backgroundColor: '#6b46c1', borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center' },
  searchBtnText:    { fontSize: 18 },
  card:             { backgroundColor: '#fff', borderRadius: 20, marginBottom: 16,
                      shadowColor: '#6b46c1', shadowOpacity: 0.1, shadowRadius: 10, elevation: 4, overflow: 'hidden' },
  cardBanner:       { height: 120, justifyContent: 'center', alignItems: 'center' },
  cardBannerEmoji:  { fontSize: 56 },
  cardBannerOverlay:{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.1)' },
  cardBody:         { padding: 16 },
  cardTitle:        { fontSize: 18, fontWeight: '800', color: '#1a202c', marginBottom: 4 },
  cardLocation:     { fontSize: 13, color: '#718096', marginBottom: 6 },
  cardDesc:         { fontSize: 13, color: '#a0aec0', lineHeight: 18, marginBottom: 10 },
  cardFooter:       { borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  cardCta:          { color: '#6b46c1', fontWeight: '700', fontSize: 13 },
  empty:            { textAlign: 'center', color: '#a0aec0', marginTop: 60, fontSize: 16 },
});
