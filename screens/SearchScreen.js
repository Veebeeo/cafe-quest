import React, { useState , useEffect} from 'react';

import { Text, View, TextInput, SafeAreaView, TouchableOpacity } from 'react-native';
import { styles } from '../styles'; 
import * as Location from 'expo-location';


const PREFERENCES = [
  { key: 'wifi', label: 'Good Wi-Fi ' },
  { key: 'power', label: 'Power Outlets ' },
  { key: 'seating', label: 'Outdoor Seating ' },
  { key: 'quiet', label: 'Quiet Atmosphere ' },
];

export default function SearchScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [selectedPreferences, setSelectedPreferences] = useState([]);

  const [location, setLocation] = useState(null);
  const [locationErrorMsg, setLocationErrorMsg] = useState(null);
   useEffect(() => {
  const requestLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationErrorMsg('Permission to access location was denied');
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      // This will catch any errors from the location request
      console.error("Error getting location:", error);
      setLocationErrorMsg('Could not fetch location. Please try again.');
    }
  };

  requestLocation();
}, []);
  const handlePreferenceToggle = (preferenceKey) => {
    if (selectedPreferences.includes(preferenceKey)) {
      setSelectedPreferences(selectedPreferences.filter((key) => key !== preferenceKey));
    } else {
      setSelectedPreferences([...selectedPreferences, preferenceKey]);
    }
  };

  const handleSearch = () => {
  navigation.navigate('Results', { 
    searchText: searchText,
    preferences: selectedPreferences,
    userLocation: location 
  });
};

   let locationText = 'Waiting for location...';
  if (locationErrorMsg) {
    locationText = locationErrorMsg;
  } else if (location) {
    locationText = `Lat: ${location.coords.latitude.toFixed(2)}, Lon: ${location.coords.longitude.toFixed(2)}`;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Café Quest ☕</Text>
      </View>
       
      
      <View style={styles.content}>
        <Text style={styles.locationText}>{locationText}</Text>
        <TextInput
          style={styles.input}
          placeholder="Search by cafe name..."
          value={searchText}
          onChangeText={setSearchText} 
        />
        <Text style={styles.label}>What are you looking for?</Text>
        <View style={styles.preferencesContainer}>
          {PREFERENCES.map((pref) => { // This line needs the PREFERENCES array
            const isSelected = selectedPreferences.includes(pref.key);
            return (
              <TouchableOpacity
                key={pref.key}
                style={[
                  styles.preferenceButton,
                  isSelected && styles.preferenceButtonSelected,
                ]}
                onPress={() => handlePreferenceToggle(pref.key)}
              >
                <Text
                  style={[
                    styles.preferenceText,
                    isSelected && styles.preferenceTextSelected,
                  ]}
                >
                  {pref.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Find Cafes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}