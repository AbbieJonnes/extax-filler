import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, FlatList, 
  TouchableOpacity, ActivityIndicator, Alert, SafeAreaView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../api';
import { useRouter } from 'expo-router';

export default function ReturnsList() {
  const router = useRouter();
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All'); 

  const fetchReturns = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/api/returns?`;
      if (filter !== 'All') url += `status=${filter}&`;
      if (search) url += `search=${search}`;

      const response = await fetch(url);
      const data = await response.json();
      setReturns(data);
    } catch (error) {
      Alert.alert("Error", "Could not fetch returns. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [search, filter]);

  const renderItem = ({ item }: { item: any }) => {
    const isDraft = item.status === 'Draft';

    const handlePress = () => {
      if (!isDraft) return; // Do nothing if Submitted
      
      // Navigate to create screen and pass the item data as URL parameters
      router.push({
        pathname: '/create',
        params: { 
          id: item.id.toString(), 
          fullName: item.fullName, 
          kraPin: item.kraPin, 
          month: item.month, 
          grossSalary: item.grossSalary.toString() 
        }
      });
    };

    return (
      <TouchableOpacity 
        style={[styles.card, !isDraft && { opacity: 0.7 }]} 
        onPress={handlePress}
        disabled={!isDraft} 
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.name}>{item.fullName}</Text>
          <View style={[styles.badge, item.status === 'Submitted' ? styles.badgeSubmitted : styles.badgeDraft]}>
            <Text style={styles.badgeText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.detail}>Month: {item.month}</Text>
        <Text style={styles.detail}>PIN: {item.kraPin}</Text>
        <Text style={styles.paye}>PAYE: KES {item.paye.toFixed(2)}</Text>
        
        {isDraft && (
          <View style={styles.editHint}>
            <Ionicons name="pencil" size={14} color="#C8102E" />
            <Text style={styles.editHintText}>Tap to edit draft</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Returns</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search by Name or PIN..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filterRow}>
        {['All', 'Draft', 'Submitted'].map((f) => (
          <TouchableOpacity 
            key={f} 
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#C8102E" style={{ marginTop: 50 }} />
      ) : returns.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={60} color="#ccc" />
          <Text style={styles.emptyText}>No returns found.</Text>
        </View>
      ) : (
        <FlatList
          data={returns}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', padding: 20 },
  header: { marginVertical: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#111' },
  searchContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 8, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#ddd', marginBottom: 15 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16 },
  filterRow: { flexDirection: 'row', marginBottom: 20 },
  filterBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#eee', marginRight: 10 },
  filterBtnActive: { backgroundColor: '#C8102E' },
  filterText: { color: '#555', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#D4AF37', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#111' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeDraft: { backgroundColor: '#FFF3CD' },
  badgeSubmitted: { backgroundColor: '#D4EDDA' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  detail: { color: '#555', marginBottom: 4 },
  paye: { fontSize: 16, fontWeight: 'bold', color: '#C8102E', marginTop: 10 },
  editHint: { flexDirection: 'row', alignItems: 'center', marginTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  editHintText: { color: '#C8102E', fontSize: 12, marginLeft: 5, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#888', fontSize: 16, marginTop: 10 }
});