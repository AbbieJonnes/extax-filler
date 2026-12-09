import { Platform } from 'react-native';

// If we are on Web, use localhost. 
// If we are on a physical phone, use your laptop's IP.
// If we are on an Android Emulator, use 10.0.2.2.

export const API_URL = Platform.OS === 'web' 
  ? 'http://localhost:3000' 
  : 'http://192.168.100.9:3000'; 