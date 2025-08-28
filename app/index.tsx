import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';

import { router } from 'expo-router';
import { Settings, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Square, Bell, Bluetooth, Search, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useBluetooth } from '@/providers/bluetooth-provider';

export default function ControlScreen() {
  const { 
    isConnected, 
    deviceName, 
    sendCommand, 
    disconnect, 
    scanDevices, 
    availableDevices, 
    isScanning,
    connectToDevice 
  } = useBluetooth();
  const [isHornActive, setIsHornActive] = useState(false);
  const [showDeviceModal, setShowDeviceModal] = useState(false);

  const handleButtonPress = async (command: string, isHorn = false) => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (!isConnected) {
      Alert.alert('Not Connected', 'Please connect to your bot first.');
      return;
    }

    if (isHorn) {
      setIsHornActive(!isHornActive);
      sendCommand(isHornActive ? 'S' : 'H');
    } else {
      sendCommand(command);
    }
  };

  const handleButtonRelease = (command: string, isHorn = false) => {
    if (!isHorn && isConnected) {
      sendCommand('S'); // Send stop command on release
    }
  };

  const handleConnect = () => {
    if (isConnected) {
      disconnect();
    } else {
      setShowDeviceModal(true);
      scanDevices();
    }
  };

  const handleDeviceSelect = (device: string) => {
    setShowDeviceModal(false);
    connectToDevice(device);
  };

  const renderDeviceItem = ({ item }: { item: { name: string; id: string; rssi?: number } }) => (
    <TouchableOpacity
      style={styles.deviceItem}
      onPress={() => handleDeviceSelect(item.name)}
    >
      <Bluetooth color="#1B56FD" size={20} />
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={styles.deviceDetails}>
          {item.id} • {item.rssi}dBm
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Mero Bot V1</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => router.push('/settings')}
        >
          <Settings color="white" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.statusContainer}>
        <View style={[styles.statusIndicator, { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }]} />
        <Text style={styles.statusText}>
          {isConnected ? `Connected to ${deviceName}` : 'Disconnected'}
        </Text>
        <TouchableOpacity style={styles.connectButton} onPress={handleConnect}>
          <Text style={styles.connectButtonText}>
            {isConnected ? 'Disconnect' : 'Connect'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controlsContainer}>
        <View style={styles.leftControls}>
          <TouchableOpacity
            style={[styles.directionButton, styles.forwardButton]}
            onPressIn={() => handleButtonPress('F')}
            onPressOut={() => handleButtonRelease('F')}
            testID="forward-button"
          >
            <ChevronUp color="white" size={32} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.directionButton, styles.backwardButton]}
            onPressIn={() => handleButtonPress('B')}
            onPressOut={() => handleButtonRelease('B')}
            testID="backward-button"
          >
            <ChevronDown color="white" size={32} />
          </TouchableOpacity>
        </View>

        <View style={styles.centerControls}>
          <TouchableOpacity
            style={[styles.circularButton, styles.stopButton]}
            onPress={() => handleButtonPress('S')}
            testID="stop-button"
          >
            <Square color="white" size={28} fill="white" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.circularButton, styles.hornButton, isHornActive && styles.hornActive]}
            onPress={() => handleButtonPress('H', true)}
            testID="horn-button"
          >
            <Bell color="white" size={28} />
          </TouchableOpacity>
        </View>

        <View style={styles.rightControls}>
          <TouchableOpacity
            style={[styles.directionButton, styles.leftButton]}
            onPressIn={() => handleButtonPress('L')}
            onPressOut={() => handleButtonRelease('L')}
            testID="left-button"
          >
            <ChevronLeft color="#1B56FD" size={32} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.directionButton, styles.rightButton]}
            onPressIn={() => handleButtonPress('R')}
            onPressOut={() => handleButtonRelease('R')}
            testID="right-button"
          >
            <ChevronRight color="#1B56FD" size={32} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.watermark}>@innoquest lab</Text>
      </View>

      <Modal
        visible={showDeviceModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDeviceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Bluetooth Device</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowDeviceModal(false)}
              >
                <X color="#666" size={24} />
              </TouchableOpacity>
            </View>

            <View style={styles.scanSection}>
              <TouchableOpacity
                style={[styles.scanButton, isScanning && styles.scanButtonDisabled]}
                onPress={scanDevices}
                disabled={isScanning}
              >
                {isScanning ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Search color="white" size={20} />
                )}
                <Text style={styles.scanButtonText}>
                  {isScanning ? 'Scanning...' : 'Scan for Devices'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.deviceList}>
              {availableDevices.length === 0 ? (
                <View style={styles.noDevicesContainer}>
                  <Bluetooth color="#ccc" size={48} />
                  <Text style={styles.noDevicesText}>
                    {isScanning ? 'Searching for devices...' : 'No devices found'}
                  </Text>
                  <Text style={styles.noDevicesSubtext}>
                    Make sure your HC-05 module is in pairing mode
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={availableDevices}
                  renderItem={renderDeviceItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  settingsButton: {
    padding: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  connectButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  connectButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  controlsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingVertical: 20,
  },
  leftControls: {
    alignItems: 'center',
    gap: 30,
  },
  centerControls: {
    alignItems: 'center',
    gap: 30,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
  },
  directionButton: {
    width: 80,
    height: 80,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  circularButton: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  forwardButton: {
    backgroundColor: '#4CAF50',
  },
  backwardButton: {
    backgroundColor: '#FF9800',
  },
  leftButton: {
    backgroundColor: 'white',
  },
  rightButton: {
    backgroundColor: 'white',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  hornButton: {
    backgroundColor: '#FFC107',
  },
  hornActive: {
    backgroundColor: '#FFD54F',
    transform: [{ scale: 1.1 }],
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  watermark: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '90%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  scanSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  scanButton: {
    backgroundColor: '#1B56FD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  scanButtonDisabled: {
    backgroundColor: '#ccc',
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  deviceList: {
    flex: 1,
    padding: 20,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  deviceDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  noDevicesContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noDevicesText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  noDevicesSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
});