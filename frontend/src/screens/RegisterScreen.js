import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirm) {
      return Alert.alert('Σφάλμα', 'Συμπληρώστε όλα τα πεδία');
    }
    if (password !== confirm) {
      return Alert.alert('Σφάλμα', 'Οι κωδικοί δεν ταιριάζουν');
    }
    if (password.length < 6) {
      return Alert.alert('Σφάλμα', 'Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες');
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
    } catch (err) {
      const msg = err.response?.data?.error || 'Σφάλμα εγγραφής';
      Alert.alert('Σφάλμα', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.logo}>🎭</Text>
        <Text style={styles.title}>Δημιουργία Λογαριασμού</Text>

        <TextInput style={styles.input} placeholder="Ονοματεπώνυμο"
          placeholderTextColor="#9ca3af" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Email"
          placeholderTextColor="#9ca3af" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Κωδικός"
          placeholderTextColor="#9ca3af" value={password} onChangeText={setPassword}
          secureTextEntry />
        <TextInput style={styles.input} placeholder="Επιβεβαίωση κωδικού"
          placeholderTextColor="#9ca3af" value={confirm} onChangeText={setConfirm}
          secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Εγγραφή</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Έχεις ήδη λογαριασμό; <Text style={styles.linkBold}>Σύνδεση</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:  { flexGrow: 1, backgroundColor: '#f9fafb', justifyContent: 'center', padding: 24 },
  logo:       { fontSize: 60, textAlign: 'center', marginBottom: 8 },
  title:      { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#1f2937', marginBottom: 28 },
  input:      {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db',
    borderRadius: 12, padding: 14, fontSize: 16, color: '#1f2937', marginBottom: 12,
  },
  button:     {
    backgroundColor: '#8B5CF6', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  link:       { textAlign: 'center', color: '#6b7280', fontSize: 14 },
  linkBold:   { color: '#8B5CF6', fontWeight: '700' },
});
