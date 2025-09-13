import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ActivityIndicator, StyleSheet, FlatList } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/cafes'; // Using localhost because of adb reverse

export default function ResultsScreen({ route }) {
  const { preferences, userLocation } = route.params;

  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCafes = async () => {
      try {
        const preferencesString = preferences.join(',');
        const lat = userLocation.coords.latitude;
        const lon = userLocation.coords.longitude;
        const response = await axios.get(`${API_URL}?preferences=${preferencesString}&lat=${lat}&lon=${lon}`);
        setCafes(response.data);
      } catch (err) {
        setError('Failed to fetch cafes. Please try again.');
        console.error("API Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (userLocation) {
      fetchCafes();
    } else {
      setLoading(false);
    }
  }, [preferences, userLocation]);

 
  if (loading) {
    return <ActivityIndicator size="large" style={styles.loader} />;
  }
  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }
  if (!userLocation) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>User location not available.</Text>
      </View>
    );
  }

 
  const renderCafeItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardName}>{item.name}</Text>
      {item.rating && ( // Only show rating if it exists
        <Text style={styles.cardRating}>⭐ {item.rating} / 5.0</Text>
      )}
      <Text style={styles.cardDescription}>{item.description}</Text>
      <Text style={styles.cardLocation}>{item.location}</Text>
    </View>
  );

  
  return (
    <SafeAreaView style={styles.container}>
      {/* Map View (Top 40% of screen) */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: userLocation.coords.latitude,
            longitude: userLocation.coords.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          <Marker
            coordinate={{
              latitude: userLocation.coords.latitude,
              longitude: userLocation.coords.longitude,
            }}
            title="Your Location"
            pinColor="blue"
          />
          {cafes.filter(cafe => cafe.coordinates).map(cafe => (
            <Marker
              key={cafe.id}
              coordinate={{
                latitude: cafe.coordinates.latitude,
                longitude: cafe.coordinates.longitude,
              }}
              title={cafe.name}
              description={cafe.location}
            />
          ))}
        </MapView>
      </View>

      {/* List View (Bottom 60% of screen) */}
      <View style={styles.listContainer}>
        <Text style={styles.listHeader}>Showing {cafes.length} Nearby Cafes</Text>
        <FlatList
          data={cafes}
          renderItem={renderCafeItem}
          keyExtractor={item => item.id}
        />
      </View>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mapContainer: {
    flex: 4, // Takes 40% of the space
  },
  listContainer: {
    flex: 6, // Takes 60% of the space
    paddingHorizontal: 10,
  },
  map: {
    ...StyleSheet.absoluteFillObject, // Fills its container
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'red',
  },
  listHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingVertical: 15,
    paddingHorizontal: 5,
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardRating: {
    fontSize: 14,
    color: '#333',
    marginVertical: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cardLocation: {
    fontSize: 12,
    color: '#888',
  },
});