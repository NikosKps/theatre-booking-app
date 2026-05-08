import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, useState } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [showLogout, setShowLogout] = React.useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role === 'admin' ? '👑 Διαχειριστής' : '🎭 Χρήστης'}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <InfoRow icon="👤" label="Ονοματεπώνυμο" value={user?.name} />
        <InfoRow icon="📧" label="Email" value={user?.email} />
        <InfoRow icon="🔐" label="Ρόλος" value={user?.role === 'admin' ? 'Διαχειριστής' : 'Χρήστης'} last />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => setShowLogout(true)}>
        <Text style={styles.logoutBtnText}>🚪 Αποσύνδεση</Text>
      </TouchableOpacity>

      <Modal transparent visible={showLogout} animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalEmoji}>👋</Text>
            <Text style={styles.modalTitle}>Αποσύνδεση</Text>
            <Text style={styles.modalText}>Είστε σίγουροι ότι θέλετε να αποσυνδεθείτε;</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowLogout(false)}>
                <Text style={styles.modalCancelText}>Όχι</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={logout}>
                <Text style={styles.modalConfirmText}>Αποσύνδεση</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const InfoRow = ({ icon, label, value, last }) => (
  <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f0f4ff' },
  header:          { backgroundColor: '#302b63', paddingTop: 60, paddingBottom: 30, alignItems: 'center',
                     borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  avatar:          { width: 90, height: 90, borderRadius: 45, backgroundColor: '#6b46c1',
                     justifyContent: 'center', alignItems: 'center', marginBottom: 12,
                     borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  avatarText:      { fontSize: 36, color: '#fff', fontWeight: '800' },
  name:            { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  email:           { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 10 },
  roleBadge:       { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  roleText:        { color: '#fff', fontSize: 13, fontWeight: '600' },
  infoCard:        { backgroundColor: '#fff', borderRadius: 20, margin: 16, padding: 8,
                     shadowColor: '#6b46c1', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  infoRow:         { flexDirection: 'row', alignItems: 'center', padding: 14 },
  infoRowBorder:   { borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  infoIcon:        { fontSize: 18, marginRight: 12 },
  infoLabel:       { fontSize: 14, color: '#718096', flex: 1 },
  infoValue:       { fontSize: 14, fontWeight: '700', color: '#1a202c' },
  logoutBtn:       { backgroundColor: '#fff', borderWidth: 2, borderColor: '#fc8181', borderRadius: 16,
                     padding: 16, alignItems: 'center', marginHorizontal: 16 },
  logoutBtnText:   { color: '#c53030', fontWeight: '800', fontSize: 15 },
  overlay:         { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal:           { backgroundColor: '#fff', borderRadius: 24, padding: 28, width: 300, alignItems: 'center' },
  modalEmoji:      { fontSize: 40, marginBottom: 12 },
  modalTitle:      { fontSize: 20, fontWeight: '800', color: '#1a202c', marginBottom: 8 },
  modalText:       { fontSize: 14, color: '#718096', textAlign: 'center', marginBottom: 20 },
  modalButtons:    { flexDirection: 'row', gap: 10, width: '100%' },
  modalCancel:     { flex: 1, backgroundColor: '#f7fafc', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  modalCancelText: { color: '#4a5568', fontWeight: '700' },
  modalConfirm:    { flex: 1, backgroundColor: '#c53030', borderRadius: 12, padding: 14, alignItems: 'center' },
  modalConfirmText:{ color: '#fff', fontWeight: '700' },
});
