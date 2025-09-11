import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api/cafes'; 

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
        console.log(`Found ${response.data.length} cafes near your location.`);
        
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

  return (
    <SafeAreaView style={styles.container}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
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
  }
});