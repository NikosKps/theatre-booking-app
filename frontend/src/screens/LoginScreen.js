import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Συμπληρώστε email και password'); return; }
    setError('');
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(err.response?.data?.error || 'Σφάλμα σύνδεσης');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🎭</Text>
        </View>
        <Text style={styles.appName}>Theatre App</Text>
        <Text style={styles.tagline}>Κρατήσεις θέσεων online</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.formTitle}>Καλώς ήρθατε</Text>
        <Text style={styles.formSub}>Συνδεθείτε για να συνεχίσετε</Text>

        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>⚠️ {error}</Text></View> : null}

        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput style={styles.input} placeholder="email@example.com"
            placeholderTextColor="#a0aec0" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" />
        </View>

        <View style={styles.inputWrapper}>
          <Text style={styles.inputLabel}>Κωδικός</Text>
          <TextInput style={styles.input} placeholder="••••••••"
            placeholderTextColor="#a0aec0" value={password} onChangeText={setPassword} secureTextEntry />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Σύνδεση →</Text>}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ή</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Register')}>
          <Text style={styles.secondaryButtonText}>Δημιουργία νέου λογαριασμού</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#24243e' },
  header:              { backgroundColor: '#302b63', paddingTop: 80, paddingBottom: 48,
                         alignItems: 'center', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  logoCircle:          { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(255,255,255,0.15)',
                         justifyContent: 'center', alignItems: 'center', marginBottom: 12,
                         borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  logoEmoji:           { fontSize: 44 },
  appName:             { fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 4 },
  tagline:             { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  form:                { flex: 1, backgroundColor: '#fff', margin: 20, borderRadius: 24, padding: 24,
                         shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  formTitle:           { fontSize: 22, fontWeight: '800', color: '#1a202c', marginBottom: 4 },
  formSub:             { fontSize: 14, color: '#718096', marginBottom: 24 },
  errorBox:            { backgroundColor: '#fff5f5', borderRadius: 10, padding: 12, marginBottom: 16,
                         borderLeftWidth: 4, borderLeftColor: '#fc8181' },
  errorText:           { color: '#c53030', fontSize: 13 },
  inputWrapper:        { marginBottom: 16 },
  inputLabel:          { fontSize: 13, fontWeight: '600', color: '#4a5568', marginBottom: 6 },
  input:               { backgroundColor: '#f7fafc', borderWidth: 1.5, borderColor: '#e2e8f0',
                         borderRadius: 12, padding: 14, fontSize: 15, color: '#1a202c' },
  button:              { backgroundColor: '#6b46c1', borderRadius: 14, padding: 16, alignItems: 'center',
                         marginTop: 8, shadowColor: '#6b46c1', shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  buttonText:          { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  divider:             { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine:         { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  dividerText:         { color: '#a0aec0', paddingHorizontal: 12, fontSize: 13 },
  secondaryButton:     { borderWidth: 2, borderColor: '#6b46c1', borderRadius: 14, padding: 14, alignItems: 'center' },
  secondaryButtonText: { color: '#6b46c1', fontSize: 15, fontWeight: '700' },
});