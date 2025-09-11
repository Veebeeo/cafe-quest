import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SearchScreen from './screens/SearchScreen.js';
import ResultsScreen from './screens/ResultsScreen.js';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Search" 
          component={SearchScreen} 
          options={{ title: 'Café Quest' }} 
        />
        <Stack.Screen 
          name="Results" 
          component={ResultsScreen} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}