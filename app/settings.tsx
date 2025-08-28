import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Bluetooth, Wifi, Shield, Save } from 'lucide-react-native';
import { useBluetooth } from '@/providers/bluetooth-provider';

export default function SettingsScreen() {
  const { deviceName, setDeviceName, password, setPassword, autoConnect, setAutoConnect, saveSettings } = useBluetooth();
  const [localDeviceName, setLocalDeviceName] = useState(deviceName);
  const [localPassword, setLocalPassword] = useState(password);
  const [localAutoConnect, setLocalAutoConnect] = useState(autoConnect);

  const handleSave = async () => {
    setDeviceName(localDeviceName);
    setPassword(localPassword);
    setAutoConnect(localAutoConnect);
    await saveSettings();
    Alert.alert('Settings Saved', 'Your preferences have been saved successfully.');
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setLocalDeviceName('HC-05');
            setLocalPassword('1234');
            setLocalAutoConnect(false);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Bluetooth color="white" size={24} />
            <Text style={styles.sectionTitle}>Bluetooth Settings</Text>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Device Name</Text>
            <TextInput
              style={styles.input}
              value={localDeviceName}
              onChangeText={setLocalDeviceName}
              placeholder="Enter device name"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
            />
            <Text style={styles.hint}>Default: HC-05</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Pairing Password</Text>
            <TextInput
              style={styles.input}
              value={localPassword}
              onChangeText={setLocalPassword}
              placeholder="Enter pairing password"
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              secureTextEntry
            />
            <Text style={styles.hint}>Default: 1234</Text>
          </View>

          <View style={styles.switchContainer}>
            <View style={styles.switchLabel}>
              <Wifi color="white" size={20} />
              <Text style={styles.label}>Auto Connect</Text>
            </View>
            <Switch
              value={localAutoConnect}
              onValueChange={setLocalAutoConnect}
              trackColor={{ false: 'rgba(255, 255, 255, 0.3)', true: '#4CAF50' }}
              thumbColor={localAutoConnect ? 'white' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield color="white" size={24} />
            <Text style={styles.sectionTitle}>Security</Text>
          </View>
          
          <Text style={styles.securityText}>
            Your Bluetooth connection is secured with the pairing password. 
            Make sure to use a strong password for better security.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.aboutText}>
            Mero Bot V1 Control App{'\n'}
            Version 1.0.0{'\n'}
            Developed by @innoquest lab
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Save color="white" size={20} />
            <Text style={styles.saveButtonText}>Save Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetButtonText}>Reset to Default</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B56FD',
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: 'white',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  hint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 4,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  securityText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
  },
  aboutText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
    textAlign: 'center',
  },
  buttonContainer: {
    marginVertical: 30,
    gap: 16,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});