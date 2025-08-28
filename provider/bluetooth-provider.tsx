import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform } from 'react-native';

interface BluetoothDevice {
  name: string;
  id: string;
  rssi?: number;
}

interface BluetoothContextType {
  isConnected: boolean;
  deviceName: string;
  password: string;
  autoConnect: boolean;
  availableDevices: BluetoothDevice[];
  isScanning: boolean;
  connect: () => void;
  disconnect: () => void;
  sendCommand: (command: string) => void;
  scanDevices: () => void;
  connectToDevice: (deviceName: string) => void;
  setDeviceName: (name: string) => void;
  setPassword: (password: string) => void;
  setAutoConnect: (autoConnect: boolean) => void;
  saveSettings: () => Promise<void>;
}

const BluetoothContext = createContext<BluetoothContextType | undefined>(undefined);

export function BluetoothProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState('HC-05');
  const [password, setPassword] = useState('1234');
  const [autoConnect, setAutoConnect] = useState(false);
  const [availableDevices, setAvailableDevices] = useState<BluetoothDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('bluetooth_settings');
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        setDeviceName(settings.deviceName || 'HC-05');
        setPassword(settings.password || '1234');
        setAutoConnect(settings.autoConnect || false);
      }
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      const settings = {
        deviceName,
        password,
        autoConnect,
      };
      await AsyncStorage.setItem('bluetooth_settings', JSON.stringify(settings));
    } catch (error) {
      console.log('Error saving settings:', error);
    }
  };

  const connect = () => {
    // Mock connection for demo purposes
    // In a real app, this would use react-native-bluetooth-serial or similar
    if (Platform.OS === 'web') {
      Alert.alert(
        'Bluetooth Not Available',
        'Bluetooth functionality is not available on web. This is a demo interface.'
      );
      return;
    }

    Alert.alert(
      'Connect to Device',
      `Attempting to connect to ${deviceName}...`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Connect',
          onPress: () => {
            // Simulate connection
            setTimeout(() => {
              setIsConnected(true);
              Alert.alert('Connected', `Successfully connected to ${deviceName}`);
            }, 1000);
          },
        },
      ]
    );
  };

  const disconnect = () => {
    setIsConnected(false);
    Alert.alert('Disconnected', 'Device has been disconnected');
  };

  const sendCommand = (command: string) => {
    if (!isConnected) {
      console.log('Not connected - cannot send command:', command);
      return;
    }

    // Mock command sending
    console.log(`Sending command to ${deviceName}:`, command);
    
    // In a real app, this would send the command via Bluetooth
    // BluetoothSerial.write(command);
  };

  const scanDevices = () => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Bluetooth Not Available',
        'Bluetooth scanning is not available on web.'
      );
      return;
    }

    console.log('Starting Bluetooth device scan...');
    setIsScanning(true);
    setAvailableDevices([]); // Clear previous results
    
    // Mock device scanning with more realistic data
    setTimeout(() => {
      const mockDevices: BluetoothDevice[] = [
        { name: 'HC-05', id: '00:21:13:01:23:45', rssi: -45 },
        { name: 'HC-06', id: '00:21:13:01:23:46', rssi: -52 },
        { name: 'Arduino Bot', id: '00:21:13:01:23:47', rssi: -38 },
        { name: 'ESP32-BT', id: '00:21:13:01:23:48', rssi: -60 },
        { name: 'Mero Bot V1', id: '00:21:13:01:23:49', rssi: -35 },
      ];
      
      // Simulate finding devices gradually
      setAvailableDevices(mockDevices);
      setIsScanning(false);
      console.log('Bluetooth scan completed. Found', mockDevices.length, 'devices');
    }, 3000);
  };

  const connectToDevice = (selectedDeviceName: string) => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Bluetooth Not Available',
        'Bluetooth functionality is not available on web. This is a demo interface.'
      );
      return;
    }

    const device = availableDevices.find((d: BluetoothDevice) => d.name === selectedDeviceName);
    if (!device) {
      Alert.alert('Device Not Found', 'The selected device is no longer available.');
      return;
    }

    console.log(`Attempting to connect to ${device.name} (${device.id})...`);
    
    Alert.alert(
      'Connecting...',
      `Connecting to ${device.name}\nMAC: ${device.id}\nSignal: ${device.rssi}dBm`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Connect',
          onPress: () => {
            // Simulate connection process
            setTimeout(() => {
              setIsConnected(true);
              setDeviceName(device.name);
              Alert.alert(
                'Connected Successfully!', 
                `Connected to ${device.name}\n\nYou can now control your bot.`
              );
              console.log(`Successfully connected to ${device.name}`);
            }, 2000);
          },
        },
      ]
    );
  };

  const value: BluetoothContextType = {
    isConnected,
    deviceName,
    password,
    autoConnect,
    availableDevices,
    isScanning,
    connect,
    disconnect,
    sendCommand,
    scanDevices,
    connectToDevice,
    setDeviceName,
    setPassword,
    setAutoConnect,
    saveSettings,
  };

  return (
    <BluetoothContext.Provider value={value}>
      {children}
    </BluetoothContext.Provider>
  );
}

export function useBluetooth() {
  const context = useContext(BluetoothContext);
  if (context === undefined) {
    throw new Error('useBluetooth must be used within a BluetoothProvider');
  }
  return context;
}