import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  ScrollView, ActivityIndicator, Alert, SafeAreaView, Modal 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../api';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function App() {
  const router = useRouter();
  const params = useLocalSearchParams(); 
  const isEditing = !!params.id;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [fullName, setFullName] = useState(params.fullName as string || '');
  const [kraPin, setKraPin] = useState(params.kraPin as string || '');
  const [month, setMonth] = useState(params.month as string || '');
  const [grossSalary, setGrossSalary] = useState(params.grossSalary as string || '');
  
  const [breakdown, setBreakdown] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const validateKraPin = (pin: string) => {
    const regex = /^[AP]\d{9}[A-Z]$/;
    return regex.test(pin);
  };

  // Auto-calculate if editing a draft with a salary
  useEffect(() => {
    if (isEditing && grossSalary) {
      handleCalculate(true);
    }
  }, []);

  const handleCalculate = async (silent = false) => {
    if (!grossSalary || isNaN(Number(grossSalary))) {
      if (!silent) {
        if (typeof window !== 'undefined') window.alert("Please enter a valid gross salary.");
        else Alert.alert("Error", "Please enter a valid gross salary.");
      }
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grossSalary: Number(grossSalary) })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to calculate");
      
      setBreakdown(data);
      if (!silent) setStep(3); 
    } catch (error) {
      if (!silent) {
        if (typeof window !== 'undefined') window.alert("Could not connect to server.");
        else Alert.alert("API Error", "Could not connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  };

  const saveReturn = async (status: 'Draft' | 'Submitted') => {
    const salaryToSave = grossSalary ? Number(grossSalary) : 0;
    setLoading(true);
    
    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `${API_URL}/api/returns/${params.id}` : `${API_URL}/api/returns`;

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          kraPin,
          month,
          grossSalary: salaryToSave,
          status: status // If they submit, it changes to 'Submitted'
        })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      setModalMessage(status === 'Submitted' ? 'Return Submitted Successfully!' : (isEditing ? 'Draft Updated Successfully!' : 'Draft Saved Successfully!'));
      setModalVisible(true);
      
    } catch (error: any) {
      if (typeof window !== 'undefined') window.alert(`Error: ${error.message}`);
      else Alert.alert("Error", error.message || "Failed to save return.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = (action: 'new' | 'list') => {
    setModalVisible(false);
    setStep(1); 
    setFullName(''); setKraPin(''); setMonth(''); setGrossSalary(''); setBreakdown(null);

    if (action === 'list') {
      // Force a refresh of the list by replacing the route
      router.replace('/'); 
    } else if (action === 'new' && isEditing) {
      router.replace('/create'); 
    }
  };

  // --- STEP 1 ---
  if (step === 1) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Ionicons name="document-text-outline" size={40} color="#C8102E" />
            <Text style={styles.title}>{isEditing ? 'Edit Details' : 'Taxpayer Details'}</Text>
          </View>
          
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} placeholder="e.g. John Doe" value={fullName} onChangeText={setFullName} />

          <Text style={styles.label}>KRA PIN</Text>
          <TextInput 
            style={[styles.input, kraPin.length > 0 && !validateKraPin(kraPin) && styles.inputError]} 
            placeholder="e.g. A123456789B" 
            value={kraPin} 
            onChangeText={setKraPin}
            autoCapitalize="characters"
          />
          {kraPin.length > 0 && !validateKraPin(kraPin) && (
            <Text style={styles.errorText}>Invalid format. Must be A/P, 9 digits, Capital letter.</Text>
          )}

          <Text style={styles.label}>Month</Text>
          <TextInput style={styles.input} placeholder="e.g. January 2024" value={month} onChangeText={setMonth} />

          <TouchableOpacity 
            style={[styles.button, (!fullName || !validateKraPin(kraPin) || !month) && styles.buttonDisabled]} 
            onPress={() => setStep(2)}
            disabled={!fullName || !validateKraPin(kraPin) || !month}
          >
            <Text style={styles.buttonText}>Next: Salary</Text>
          </TouchableOpacity>

          {/* Only show Save Draft on Step 1 if it's a NEW return */}
          {!isEditing && (
            <TouchableOpacity 
              style={[styles.outlineButton, (!fullName || !validateKraPin(kraPin) || !month) && styles.outlineButtonDisabled]} 
              onPress={() => saveReturn('Draft')}
              disabled={!fullName || !validateKraPin(kraPin) || !month || loading}
            >
              {loading ? <ActivityIndicator color="#C8102E" /> : <Text style={styles.outlineButtonText}>Save as Draft</Text>}
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // --- STEP 2 ---
  if (step === 2) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Ionicons name="cash-outline" size={40} color="#C8102E" />
            <Text style={styles.title}>Monthly Gross Salary</Text>
          </View>

          <Text style={styles.label}>Gross Salary (KES)</Text>
          <TextInput style={styles.input} placeholder="e.g. 85000" keyboardType="numeric" value={grossSalary} onChangeText={setGrossSalary} />

          <TouchableOpacity style={styles.button} onPress={() => handleCalculate(false)}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Calculate PAYE</Text>}
          </TouchableOpacity>

          {/* Only show Save Draft on Step 2 if it's a NEW return */}
          {!isEditing && (
            <TouchableOpacity 
              style={[styles.outlineButton, (!grossSalary) && styles.outlineButtonDisabled]} 
              onPress={() => saveReturn('Draft')}
              disabled={!grossSalary || loading}
            >
              {loading ? <ActivityIndicator color="#C8102E" /> : <Text style={styles.outlineButtonText}>Save as Draft</Text>}
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.textButton} onPress={() => setStep(1)}>
            <Text style={styles.textButtonText}>Back to Details</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // --- STEP 3 ---
  if (step === 3 && breakdown) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Ionicons name="receipt-outline" size={40} color="#C8102E" />
            <Text style={styles.title}>PAYE Breakdown</Text>
          </View>

          <View style={styles.card}>
            <Row label="Gross Salary" value={breakdown.gross} />
            <Row label="NSSF" value={breakdown.nssf} />
            <Row label="SHIF" value={breakdown.shif} />
            <Row label="Housing Levy" value={breakdown.housingLevy} />
            <View style={styles.divider} />
            <Row label="Taxable Pay" value={breakdown.taxablePay} />
            <Row label="Tax Before Relief" value={breakdown.taxBeforeRelief} />
            <View style={styles.divider} />
            <Row label="PAYE Due" value={breakdown.paye} isBold={true} />
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.button, { flex: 1, marginRight: 10, backgroundColor: '#888' }]} onPress={() => saveReturn('Draft')}>
              <Text style={styles.buttonText}>{isEditing ? 'Update Draft' : 'Save Draft'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, { flex: 1 }]} onPress={() => saveReturn('Submitted')}>
              <Text style={styles.buttonText}>{isEditing ? 'Update & Submit' : 'Submit Return'}</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.textButton} onPress={() => setStep(2)}>
            <Text style={styles.textButtonText}>Edit Salary</Text>
          </TouchableOpacity>

          <Modal animationType="fade" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalView}>
                <Ionicons name="checkmark-circle" size={60} color="#28a745" />
                <Text style={styles.modalTitle}>Success</Text>
                <Text style={styles.modalText}>{modalMessage}</Text>
                <View style={styles.modalButtonRow}>
                  <TouchableOpacity style={[styles.modalButton, styles.modalButtonSecondary]} onPress={() => handleCloseModal('new')}>
                    <Text style={styles.modalButtonTextSecondary}>New Return</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary]} onPress={() => handleCloseModal('list')}>
                    <Text style={styles.modalButtonTextPrimary}>View List</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </SafeAreaView>
    );
  }
  return null;
}

const Row = ({ label, value, isBold }: { label: string, value: number, isBold?: boolean }) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, isBold && styles.boldText]}>{label}</Text>
    <Text style={[styles.rowValue, isBold && styles.boldText]}>KES {value.toFixed(2)}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { padding: 20, flexGrow: 1, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 24, fontWeight: 'bold', marginTop: 10, color: '#111' },
  label: { fontSize: 16, marginBottom: 5, color: '#333', fontWeight: '600' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 15, fontSize: 16 },
  inputError: { borderColor: '#C8102E' },
  errorText: { color: '#C8102E', fontSize: 12, marginBottom: 10, fontWeight: '500' },
  button: { backgroundColor: '#C8102E', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { backgroundColor: '#E0A0A8' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  outlineButton: { padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: '#C8102E' },
  outlineButtonDisabled: { borderColor: '#E0A0A8' },
  outlineButtonText: { color: '#C8102E', fontSize: 16, fontWeight: 'bold' },
  textButton: { padding: 15, alignItems: 'center', marginTop: 5 },
  textButtonText: { color: '#888', fontSize: 14, fontWeight: '600' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, borderTopWidth: 4, borderTopColor: '#D4AF37' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5 },
  rowLabel: { fontSize: 16, color: '#555' },
  rowValue: { fontSize: 16, color: '#333' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  boldText: { fontWeight: 'bold', color: '#111', fontSize: 18 },
  actionRow: { flexDirection: 'row', marginTop: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalView: { width: '80%', backgroundColor: '#fff', borderRadius: 15, padding: 25, alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#111', marginTop: 15, marginBottom: 10 },
  modalText: { fontSize: 16, color: '#555', textAlign: 'center', marginBottom: 25 },
  modalButtonRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  modalButton: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  modalButtonPrimary: { backgroundColor: '#C8102E' },
  modalButtonSecondary: { backgroundColor: '#eee' },
  modalButtonTextPrimary: { color: '#fff', fontWeight: 'bold' },
  modalButtonTextSecondary: { color: '#333', fontWeight: 'bold' }
});